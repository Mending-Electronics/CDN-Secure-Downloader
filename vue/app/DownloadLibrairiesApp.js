// DownloadLibrairiesApp.js - Download and Security Analysis Logic
(function () {
  window.DownloadLibrairiesApp = {
    name: "DownloadLibrairiesApp",

    // Extract package name and version from CDN URL
    extractPackageInfo: function(cdnUrl) {
      var patterns = [
        // jsDelivr pattern: https://cdn.jsdelivr.net/npm/package@version/path
        /cdn\.jsdelivr\.net\/npm\/([^@]+)@([^\/]+)/,
        // cdnjs pattern: https://cdnjs.cloudflare.com/ajax/libs/package/version/path
        /cdnjs\.cloudflare\.com\/ajax\/libs\/([^\/]+)\/([^\/]+)/,
        // unpkg pattern: https://unpkg.com/package@version/path
        /unpkg\.com\/([^@]+)@([^\/]+)/
      ];

      for (var i = 0; i < patterns.length; i++) {
        var match = cdnUrl.match(patterns[i]);
        if (match) {
          return {
            packageName: match[1],
            version: match[2],
            source: cdnUrl
          };
        }
      }

      return null;
    },

    // Query OSV API for vulnerabilities
    queryOSV: function(packageName, version) {
      return fetch('https://api.osv.dev/v1/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          package: {
            name: packageName,
            ecosystem: 'npm'
          },
          version: version
        })
      })
      .then(function(response) {
        if (!response.ok) {
          throw new Error('Erreur OSV API: ' + response.status);
        }
        return response.json();
      })
      .then(function(data) {
        var vulns = data.vulns || [];
        return {
          packageName: packageName,
          version: version,
          vulnerabilities: vulns,
          vulnCount: vulns.length,
          hasVulnerabilities: vulns.length > 0
        };
      })
      .catch(function(error) {
        console.error('OSV query error for ' + packageName + '@' + version + ':', error);
        return {
          packageName: packageName,
          version: version,
          vulnerabilities: [],
          vulnCount: 0,
          hasVulnerabilities: false,
          error: error.message
        };
      });
    },

    // Download a library with SRI verification
    downloadLibrary: function(library) {
      var self = this;
      var result = {
        library: library,
        success: false,
        sriValid: false,
        hashMatch: false,
        content: null,
        fileName: '',
        downloadDate: new Date(),
        securityAnalysis: null,
        osvResult: null,
        error: null
      };

      return fetch(library.cdnUrl)
        .then(function(response) {
          if (!response.ok) {
            throw new Error('Erreur HTTP: ' + response.status);
          }
          return response.text();
        })
        .then(function(content) {
          result.content = content;
          result.fileName = self.extractFileName(library.cdnUrl);

          // Extract package info for OSV query
          var packageInfo = self.extractPackageInfo(library.cdnUrl);
          if (packageInfo) {
            return self.queryOSV(packageInfo.packageName, packageInfo.version)
              .then(function(osvResult) {
                result.osvResult = osvResult;

                // SRI verification
                if (library.integrity) {
                  return self.verifySRI(content, library.integrity)
                    .then(function(isValid) {
                      result.sriValid = isValid;
                      // Security analysis
                      result.securityAnalysis = self.analyzeSecurity(content, library.type);
                      result.success = true;
                      return result;
                    });
                } else {
                  result.sriValid = null; // No integrity provided
                  // Security analysis
                  result.securityAnalysis = self.analyzeSecurity(content, library.type);
                  result.success = true;
                  return result;
                }
              });
          } else {
            result.osvResult = {
              packageName: 'Unknown',
              version: 'Unknown',
              vulnerabilities: [],
              vulnCount: 0,
              hasVulnerabilities: false,
              error: 'Impossible d\'extraire les informations package/version depuis l\'URL CDN'
            };

            // SRI verification
            if (library.integrity) {
              return self.verifySRI(content, library.integrity)
                .then(function(isValid) {
                  result.sriValid = isValid;
                  // Security analysis
                  result.securityAnalysis = self.analyzeSecurity(content, library.type);
                  result.success = true;
                  return result;
                });
            } else {
              result.sriValid = null; // No integrity provided
              // Security analysis
              result.securityAnalysis = self.analyzeSecurity(content, library.type);
              result.success = true;
              return result;
            }
          }
        })
        .catch(function(error) {
          result.error = error.message;
          return result;
        });
    },

    // Extract filename from URL
    extractFileName: function(url) {
      var parts = url.split('/');
      return parts[parts.length - 1] || 'library';
    },

    // Verify SRI (Subresource Integrity)
    verifySRI: function(content, integrity) {
      try {
        var parts = integrity.split('-');
        if (parts.length < 2) return false;
        
        var algorithm = parts[0];
        var expectedHash = parts[1];
        
        // Use Web Crypto API for hash verification
        var encoder = new TextEncoder();
        var data = encoder.encode(content);
        
        var algo = 'SHA-' + algorithm.replace('sha', '');
        
        return crypto.subtle.digest(algo, data)
          .then(function(hashBuffer) {
            var hashArray = Array.from(new Uint8Array(hashBuffer));
            var hashBase64 = btoa(String.fromCharCode.apply(null, hashArray));
            return hashBase64 === expectedHash;
          });
      } catch (error) {
        console.error('SRI verification error:', error);
        return false;
      }
    },

    // Analyze security of the content
    analyzeSecurity: function(content, type) {
      var analysis = {
        imports: [],
        exports: [],
        modules: [],
        evalUsage: false,
        innerHTMLUsage: false,
        documentWriteUsage: false,
        riskLevel: 'faible',
        vulnerabilities: []
      };

      if (type === 'js') {
        // Detect imports
        var importRegex = /import\s+(?:(?:\{[^}]*\})|(?:\*)|(?:\w+))\s+from\s+['"`]([^'"`]+)['"`]/g;
        var match;
        while ((match = importRegex.exec(content)) !== null) {
          analysis.imports.push(match[1]);
        }

        // Detect require() calls
        var requireRegex = /require\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g;
        while ((match = requireRegex.exec(content)) !== null) {
          analysis.imports.push(match[1]);
        }

        // Detect exports
        var exportRegex = /export\s+(?:(?:default\s+)|(?:const|let|var|function|class)\s+(\w+))/g;
        while ((match = exportRegex.exec(content)) !== null) {
          if (match[1]) {
            analysis.exports.push(match[1]);
          } else {
            analysis.exports.push('default');
          }
        }

        // Detect module.exports
        if (content.includes('module.exports')) {
          analysis.modules.push('CommonJS (module.exports)');
        }

        // Detect eval()
        if (content.includes('eval(')) {
          analysis.evalUsage = true;
          analysis.vulnerabilities.push({
            type: 'danger',
            message: 'Utilisation de eval() détectée - risque élevé d\'exécution de code arbitraire'
          });
        }

        // Detect innerHTML
        if (content.includes('innerHTML')) {
          analysis.innerHTMLUsage = true;
          analysis.vulnerabilities.push({
            type: 'warning',
            message: 'Utilisation de innerHTML détectée - risque XSS possible'
          });
        }

        // Detect document.write
        if (content.includes('document.write')) {
          analysis.documentWriteUsage = true;
          analysis.vulnerabilities.push({
            type: 'warning',
            message: 'Utilisation de document.write() détectée - pratique obsolète et potentiellement dangereuse'
          });
        }

        // Detect dangerous patterns
        if (content.includes('Function(') || content.includes('new Function')) {
          analysis.vulnerabilities.push({
            type: 'danger',
            message: 'Création dynamique de fonction détectée - risque élevé'
          });
        }

        if (content.includes('setTimeout(') || content.includes('setInterval(')) {
          analysis.vulnerabilities.push({
            type: 'info',
            message: 'Utilisation de setTimeout/setInterval détectée'
          });
        }

        // Calculate risk level
        var dangerCount = analysis.vulnerabilities.filter(function(v) { return v.type === 'danger'; }).length;
        var warningCount = analysis.vulnerabilities.filter(function(v) { return v.type === 'warning'; }).length;

        if (dangerCount > 0) {
          analysis.riskLevel = 'danger';
        } else if (warningCount > 1) {
          analysis.riskLevel = 'modéré';
        } else if (warningCount === 1) {
          analysis.riskLevel = 'faible';
        }

      } else if (type === 'css') {
        // CSS-specific analysis
        if (content.includes('expression(')) {
          analysis.vulnerabilities.push({
            type: 'danger',
            message: 'Utilisation de CSS expression() détectée - vulnérabilité IE uniquement mais dangereuse'
          });
          analysis.riskLevel = 'danger';
        }

        if (content.includes('@import')) {
          var importMatches = content.match(/@import\s+[^;]+/g) || [];
          analysis.imports = importMatches;
          analysis.vulnerabilities.push({
            type: 'info',
            message: '@import CSS détecté - ' + importMatches.length + ' import(s)'
          });
        }
      }

      return analysis;
    },

    // Inject metadata comments at the top of the file
    injectMetadata: function(content, library, securityAnalysis, downloadDate, sriValid, integrity, osvResult) {
      var fileName = this.extractFileName(library.cdnUrl);
      var dateStr = this.formatDate(downloadDate);

      var summary = this.getSecuritySummary(securityAnalysis);

      var metadata = '/*\n';
      metadata += ' * Nom du fichier: ' + fileName + '\n';
      metadata += ' * Source: ' + library.cdnUrl + '\n';
      metadata += ' * Version: ' + library.version + '\n';
      metadata += ' * Date de téléchargement: ' + dateStr + '\n';
      metadata += ' * HASH/SRI: ' + (integrity || 'Non fourni') + '\n';
      if (integrity) {
        metadata += ' * Contrôle HASH/SRI: ' + (sriValid === true ? 'OK' : sriValid === false ? 'KO' : 'Non vérifié') + '\n';
      } else {
        metadata += ' * Contrôle HASH/SRI: Non applicable\n';
      }
      metadata += ' * Résultat du scan cyber:\n';
      metadata += ' *   - Imports: ' + securityAnalysis.imports.length + '\n';
      metadata += ' *   - Exports: ' + securityAnalysis.exports.length + '\n';
      metadata += ' *   - Modules: ' + securityAnalysis.modules.length + '\n';
      metadata += ' *   - Vulnérabilités détectées: ' + securityAnalysis.vulnerabilities.length + '\n';
      metadata += ' * Classe de risque: ' + securityAnalysis.riskLevel.toUpperCase() + '\n';
      metadata += ' * Résultat OSV (Open Source Vulnerabilities):\n';
      if (osvResult) {
        metadata += ' *   - Package: ' + osvResult.packageName + '\n';
        metadata += ' *   - Version: ' + osvResult.version + '\n';
        metadata += ' *   - Vulnérabilités connues: ' + osvResult.vulnCount + '\n';
        if (osvResult.error) {
          metadata += ' *   - Erreur: ' + osvResult.error + '\n';
        }
        if (osvResult.vulnCount > 0) {
          metadata += ' *   - IDs vulnérabilités: ' + osvResult.vulnerabilities.map(function(v) { return v.id || 'N/A'; }).join(', ') + '\n';
        }
      } else {
        metadata += ' *   - Non disponible\n';
      }
      metadata += ' */\n\n';

      return metadata + content;
    },

    // Format date for metadata
    formatDate: function(date) {
      var year = date.getFullYear();
      var month = String(date.getMonth() + 1).padStart(2, '0');
      var day = String(date.getDate()).padStart(2, '0');
      var hours = String(date.getHours()).padStart(2, '0');
      var minutes = String(date.getMinutes()).padStart(2, '0');
      var seconds = String(date.getSeconds()).padStart(2, '0');
      return year + month + day + ' ' + hours + minutes + seconds;
    },

    // Get security summary string
    getSecuritySummary: function(analysis) {
      return analysis.imports.length + ' imports, ' + 
             analysis.exports.length + ' exports, ' +
             analysis.vulnerabilities.length + ' vulnérabilités';
    },

    // Download file with injected metadata
    downloadFile: function(content, fileName) {
      var blob = new Blob([content], { type: 'text/plain' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    },

    // Process multiple libraries from config
    processLibraries: function(libraries, onProgress, onComplete) {
      var results = [];
      var index = 0;

      function processNext() {
        if (index >= libraries.length) {
          onComplete(results);
          return;
        }

        var library = libraries[index];
        onProgress(index, libraries.length, library);

        window.DownloadLibrairiesApp.downloadLibrary(library)
          .then(function(result) {
            // Inject metadata if download successful
            if (result.success && result.content) {
              result.content = window.DownloadLibrairiesApp.injectMetadata(
                result.content,
                library,
                result.securityAnalysis,
                result.downloadDate,
                result.sriValid,
                library.integrity,
                result.osvResult
              );
            }
            results.push(result);
            index++;
            processNext();
          });
      }

      processNext();
    }
  };
})();

// SearchSafeVersionApp.js - OSV query and safe version discovery logic
(function () {
  window.SearchSafeVersionApp = {
    name: 'SearchSafeVersionApp',

    queryOSV: function(packageName, version, ecosystem) {
      var body = {
        package: {
          name: packageName,
          ecosystem: ecosystem || 'npm'
        },
        version: version
      };
      return fetch('https://api.osv.dev/v1/query', {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      })
      .then(function(response) {
        if (!response.ok) {
          return response.text().then(function(text) {
            throw new Error('OSV API erreur ' + response.status + ' : ' + text);
          });
        }
        return response.json();
      })
      .then(function(data) {
        var vulns = Array.isArray(data.vulns) ? data.vulns : [];
        return {
          packageName: packageName,
          ecosystem: ecosystem || 'npm',
          version: version,
          vulnerabilities: vulns,
          vulnCount: vulns.length,
          hasVulnerabilities: vulns.length > 0,
          error: null
        };
      })
      .catch(function(error) {
        return {
          packageName: packageName,
          ecosystem: ecosystem || 'npm',
          version: version,
          vulnerabilities: [],
          vulnCount: 0,
          hasVulnerabilities: false,
          error: error.message || String(error)
        };
      });
    },

    fetchPackageVersions: function(packageName, ecosystem) {
      ecosystem = (ecosystem || 'npm').toLowerCase();

      if (!packageName) {
        return Promise.resolve({ versions: [], error: 'Nom de package manquant.' });
      }

      if (ecosystem === 'npm') {
        var registryUrl = 'https://registry.npmjs.org/' + encodeURIComponent(packageName);
        return fetch(registryUrl, { mode: 'cors' })
          .then(function(response) {
            if (!response.ok) {
              return response.text().then(function(text) {
                throw new Error('NPM registry erreur ' + response.status + ' : ' + text);
              });
            }
            return response.json();
          })
          .then(function(data) {
            var versions = data && data.versions ? Object.keys(data.versions) : [];
            return {
              versions: Array.isArray(versions) ? versions : [],
              error: null
            };
          })
          .catch(function(error) {
            return {
              versions: [],
              error: error.message || String(error)
            };
          });
      }

      var body = {
        package: {
          name: packageName,
          ecosystem: ecosystem
        }
      };
      return fetch('https://api.osv.dev/v1/versions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      })
      .then(function(response) {
        if (!response.ok) {
          return response.text().then(function(text) {
            throw new Error('OSV versions erreur ' + response.status + ' : ' + text);
          });
        }
        return response.json();
      })
      .then(function(data) {
        return {
          versions: Array.isArray(data.versions) ? data.versions : [],
          error: null
        };
      })
      .catch(function(error) {
        return {
          versions: [],
          error: error.message || String(error)
        };
      });
    },

    extractPackageInfoFromCdnUrl: function(cdnUrl) {
      if (window.DownloadLibrairiesApp && typeof window.DownloadLibrairiesApp.extractPackageInfo === 'function') {
        return window.DownloadLibrairiesApp.extractPackageInfo(cdnUrl);
      }
      return null;
    },

    normalizeEntry: function(entry) {
      var packageName = '';
      var ecosystem = 'npm';
      var versions = [];
      var currentVersion = null;

      if (typeof entry === 'string') {
        packageName = entry.trim();
      } else if (entry && typeof entry === 'object') {
        packageName = (entry.name || entry.package || entry.packageName || '').toString().trim();
        ecosystem = entry.ecosystem || entry.ecosystemName || 'npm';

        if (Array.isArray(entry.versions)) {
          versions = entry.versions.map(function(v) { return v.toString().trim(); });
        } else if (typeof entry.versions === 'string') {
          versions = entry.versions.split(/[;,\s]+/).map(function(v) { return v.trim(); });
        }

        if (entry.version && typeof entry.version === 'string') {
          currentVersion = entry.version.trim();
        }

        if (!packageName && entry.cdnUrl) {
          var pkgInfo = this.extractPackageInfoFromCdnUrl(entry.cdnUrl);
          if (pkgInfo) {
            packageName = pkgInfo.packageName || packageName;
            currentVersion = currentVersion || pkgInfo.version || currentVersion;
          }
        }
      }

      if (ecosystem && typeof ecosystem === 'string') {
        ecosystem = ecosystem.toLowerCase();
      }

      if (ecosystem === 'npm' && packageName) {
        packageName = packageName.trim();
        if (packageName !== packageName.toLowerCase()) {
          packageName = packageName.toLowerCase();
        }
      }

      versions = versions.filter(function(value, index, self) {
        return value && self.indexOf(value) === index;
      });

      return {
        label: packageName + (versions.length ? ' (' + versions.join(', ') + ')' : (currentVersion ? ' @ ' + currentVersion : '')),
        packageName: packageName,
        ecosystem: ecosystem || 'npm',
        versions: versions,
        currentVersion: currentVersion
      };
    },

    semverCompare: function(a, b) {
      var normalize = function(version) {
        return version.toString().split(/[.+-]/).map(function(piece) {
          var num = parseInt(piece, 10);
          return isNaN(num) ? piece.toLowerCase() : num;
        });
      };

      var segmentsA = normalize(a);
      var segmentsB = normalize(b);
      var maxLength = Math.max(segmentsA.length, segmentsB.length);

      for (var i = 0; i < maxLength; i++) {
        var partA = segmentsA[i] === undefined ? 0 : segmentsA[i];
        var partB = segmentsB[i] === undefined ? 0 : segmentsB[i];

        if (typeof partA === 'number' && typeof partB === 'number') {
          if (partA !== partB) {
            return partA - partB;
          }
        } else {
          var aText = partA.toString();
          var bText = partB.toString();
          if (aText !== bText) {
            return aText < bText ? -1 : 1;
          }
        }
      }
      return 0;
    },

    sortVersionsDesc: function(versions) {
      var sorted = versions.slice();
      var self = this;
      sorted.sort(function(itemA, itemB) {
        return self.semverCompare(itemB, itemA);
      });
      return sorted;
    },

    checkVersionSafety: function(packageName, version, ecosystem) {
      return this.queryOSV(packageName, version, ecosystem)
        .then(function(osvResult) {
          return {
            version: version,
            safe: !osvResult.hasVulnerabilities && !osvResult.error,
            vulnCount: osvResult.vulnCount,
            vulnerabilities: osvResult.vulnerabilities,
            error: osvResult.error || null
          };
        });
    },

    findLatestSafeVersionFromList: function(packageName, versions, ecosystem, maxChecks) {
      var self = this;
      var ordered = this.sortVersionsDesc(versions || []);
      var limit = Math.min(ordered.length, maxChecks || 50);
      var checkedVersions = [];

      function checkNext(index) {
        if (index >= limit) {
          return Promise.resolve({
            safeVersion: null,
            checkedVersions: checkedVersions,
            message: 'Aucune version sûre trouvée parmi les ' + limit + ' dernières versions analysées.',
            error: null
          });
        }

        var version = ordered[index];
        return self.checkVersionSafety(packageName, version, ecosystem)
          .then(function(checked) {
            checkedVersions.push(checked);
            if (checked.safe) {
              return {
                safeVersion: version,
                checkedVersions: checkedVersions,
                message: 'Version sûre trouvée : ' + version,
                error: null
              };
            }
            return checkNext(index + 1);
          });
      }

      return checkNext(0);
    },

    findLatestSafeVersion: function(packageName, ecosystem) {
      var self = this;
      return this.fetchPackageVersions(packageName, ecosystem)
        .then(function(result) {
          if (result.error) {
            return {
              safeVersion: null,
              checkedVersions: [],
              message: 'Impossible de récupérer les versions depuis OSV.',
              error: result.error
            };
          }

          if (!result.versions.length) {
            return {
              safeVersion: null,
              checkedVersions: [],
              message: 'Aucune version trouvée pour ce package.',
              error: null
            };
          }

          return self.findLatestSafeVersionFromList(packageName, result.versions, ecosystem, 50);
        });
    },

    processLibraryEntry: function(entry) {
      var normalized = this.normalizeEntry(entry);
      if (!normalized.packageName) {
        return Promise.resolve({
          packageName: null,
          ecosystem: 'npm',
          status: 'error',
          statusLabel: 'Erreur',
          label: 'Entrée invalide',
          currentVersion: null,
          latestSafeVersion: null,
          checkedVersions: [],
          message: 'Nom de package invalide.',
          error: 'Aucun package identifiable.'
        });
      }

      if (normalized.versions.length > 1) {
        return this.findLatestSafeVersionFromList(normalized.packageName, normalized.versions, normalized.ecosystem, 50)
          .then(function(result) {
            return {
              packageName: normalized.packageName,
              ecosystem: normalized.ecosystem,
              status: result.safeVersion ? 'safe' : 'vulnerable',
              statusLabel: result.safeVersion ? 'Sûre' : 'Non sûre',
              label: normalized.label,
              currentVersion: normalized.currentVersion || normalized.versions[0] || null,
              latestSafeVersion: result.safeVersion,
              checkedVersions: result.checkedVersions,
              message: result.message,
              error: result.error
            };
          });
      }

      if (normalized.currentVersion) {
        return this.checkVersionSafety(normalized.packageName, normalized.currentVersion, normalized.ecosystem)
          .then(function(currentCheck) {
            if (currentCheck.safe) {
              return {
                packageName: normalized.packageName,
                ecosystem: normalized.ecosystem,
                status: 'safe',
                statusLabel: 'Sûre',
                label: normalized.label,
                currentVersion: normalized.currentVersion,
                latestSafeVersion: normalized.currentVersion,
                checkedVersions: [currentCheck],
                message: 'La version actuelle est sûre.',
                error: null
              };
            }
            return this.findLatestSafeVersion(normalized.packageName, normalized.ecosystem)
              .then(function(result) {
                var status = result.safeVersion ? 'safe' : 'vulnerable';
                return {
                  packageName: normalized.packageName,
                  ecosystem: normalized.ecosystem,
                  status: status,
                  statusLabel: result.safeVersion ? 'Sûre' : 'Non sûre',
                  label: normalized.label,
                  currentVersion: normalized.currentVersion,
                  latestSafeVersion: result.safeVersion,
                  checkedVersions: [currentCheck].concat(result.checkedVersions || []),
                  message: result.message || 'Aucune version sûre trouvée.',
                  error: result.error
                };
              });
          }.bind(this));
      }

      return this.findLatestSafeVersion(normalized.packageName, normalized.ecosystem)
        .then(function(result) {
          return {
            packageName: normalized.packageName,
            ecosystem: normalized.ecosystem,
            status: result.safeVersion ? 'safe' : 'vulnerable',
            statusLabel: result.safeVersion ? 'Sûre' : 'Non sûre',
            label: normalized.label,
            currentVersion: null,
            latestSafeVersion: result.safeVersion,
            checkedVersions: result.checkedVersions,
            message: result.message,
            error: result.error
          };
        });
    },

    processLibraries: function(libraries, onProgress, onComplete) {
      var results = [];
      var index = 0;
      var self = this;

      function processNext() {
        if (index >= libraries.length) {
          onComplete(results);
          return;
        }

        var entry = libraries[index];
        onProgress(index, libraries.length, entry);

        self.processLibraryEntry(entry)
          .then(function(result) {
            results.push(result);
            index++;
            processNext();
          })
          .catch(function(error) {
            results.push({
              packageName: entry.packageName || null,
              ecosystem: entry.ecosystem || 'npm',
              status: 'error',
              statusLabel: 'Erreur',
              label: entry.label || (entry.packageName || 'Entrée invalide'),
              currentVersion: null,
              latestSafeVersion: null,
              checkedVersions: [],
              message: 'Erreur interne lors du traitement.',
              error: error.message || String(error)
            });
            index++;
            processNext();
          });
      }

      processNext();
    }
  };
})();

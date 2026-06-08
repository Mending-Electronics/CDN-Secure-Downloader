window.AuditApp = {
  libraries: [],
  auditResults: [],
  isAuditing: false,
  auditProgress: 0,
  totalLibraries: 0,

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

  // Audit all libraries
  auditLibraries: function(libraries, onProgress, onComplete) {
    var self = this;
    self.libraries = libraries;
    self.auditResults = [];
    self.isAuditing = true;
    self.auditProgress = 0;
    self.totalLibraries = libraries.length;

    var processed = 0;
    var promises = [];

    libraries.forEach(function(library) {
      var packageInfo = self.extractPackageInfo(library.cdnUrl);

      if (packageInfo) {
        var promise = self.queryOSV(packageInfo.packageName, packageInfo.version)
          .then(function(result) {
            processed++;
            self.auditProgress = Math.round((processed / self.totalLibraries) * 100);

            var auditResult = {
              library: library,
              packageInfo: packageInfo,
              audit: result
            };

            self.auditResults.push(auditResult);

            if (onProgress) {
              onProgress(processed, self.totalLibraries, auditResult);
            }

            return auditResult;
          });

        promises.push(promise);
      } else {
        // Could not extract package info
        processed++;
        self.auditProgress = Math.round((processed / self.totalLibraries) * 100);

        var auditResult = {
          library: library,
          packageInfo: null,
          audit: {
            packageName: 'Unknown',
            version: 'Unknown',
            vulnerabilities: [],
            vulnCount: 0,
            hasVulnerabilities: false,
            error: 'Impossible d\'extraire les informations package/version depuis l\'URL CDN'
          }
        };

        self.auditResults.push(auditResult);

        if (onProgress) {
          onProgress(processed, self.totalLibraries, auditResult);
        }
      }
    });

    Promise.all(promises).then(function() {
      self.isAuditing = false;
      if (onComplete) {
        onComplete(self.auditResults);
      }
    });
  },

  // Get summary statistics
  getAuditSummary: function() {
    var total = this.auditResults.length;
    var withVulns = this.auditResults.filter(function(r) {
      return r.audit.hasVulnerabilities;
    }).length;
    var withoutVulns = this.auditResults.filter(function(r) {
      return !r.audit.hasVulnerabilities && !r.audit.error;
    }).length;
    var errors = this.auditResults.filter(function(r) {
      return r.audit.error;
    }).length;
    var totalVulns = this.auditResults.reduce(function(sum, r) {
      return sum + r.audit.vulnCount;
    }, 0);

    return {
      total: total,
      withVulnerabilities: withVulns,
      withoutVulnerabilities: withoutVulns,
      errors: errors,
      totalVulnerabilities: totalVulns
    };
  }
};

window.AuditView = {
  template: `

    <NavbarComp></NavbarComp>
    <section class="container my-5 py-5">
      <div class="row">
        <div class="col-12">
          <h1 class="mb-4">
            <i class="bi bi-shield-check"></i> Audit de Vulnérabilités
          </h1>
          <p class="lead mb-4">
            Analysez vos dépendances JavaScript pour détecter les vulnérabilités connues via l'API OSV (Open Source Vulnerabilities).
          </p>
        </div>
      </div>

      <!-- Upload Configuration -->
      <div class="card mb-4" v-if="auditResults.length === 0">
        <div class="card-header">
          <h5 class="mb-0"><i class="bi bi-file-earmark-arrow-up"></i> Importer la Configuration</h5>
        </div>
        <div class="card-body">
          <drop-zone-comp
            :accepted-extensions="['.json']"
            icon="bi-file-earmark-arrow-up"
            message="Déposez votre fichier de configuration JSON ici"
            valid-feedback="Fichier JSON valide"
            invalid-feedback="Veuillez déposer un fichier JSON"
            size="lg"
            :show-file-name="true"
            @file-selected="onFileSelected"
          ></drop-zone-comp>
          
          <div class="mt-3">
            <button 
              class="btn btn-primary btn-lg w-100" 
              @click="startAudit"
              :disabled="!configFile || isAuditing"
            >
              <i class="bi bi-shield-check me-2"></i>
              <span v-if="isAuditing">
                <span class="spinner-border spinner-border-sm me-2"></span>
                Audit en cours... [[auditProgress]]%
              </span>
              <span v-else>
                Lancer l'Audit
              </span>
            </button>
          </div>
        </div>
      </div>

      <!-- Audit Results -->
      <div v-if="auditResults.length > 0">
        <!-- Summary -->
        <div class="row mb-4">
          <div class="col-md-3">
            <div class="card text-center">
              <div class="card-body">
                <h3 class="card-title">[[summary.total]]</h3>
                <p class="card-text text-muted">Total Bibliothèques</p>
              </div>
            </div>
          </div>
          <div class="col-md-3">
            <div class="card text-center border-danger">
              <div class="card-body">
                <h3 class="card-title text-danger">[[summary.withVulnerabilities]]</h3>
                <p class="card-text text-muted">Avec Vulnérabilités</p>
              </div>
            </div>
          </div>
          <div class="col-md-3">
            <div class="card text-center border-success">
              <div class="card-body">
                <h3 class="card-title text-success">[[summary.withoutVulnerabilities]]</h3>
                <p class="card-text text-muted">Sans Vulnérabilités</p>
              </div>
            </div>
          </div>
          <div class="col-md-3">
            <div class="card text-center border-warning">
              <div class="card-body">
                <h3 class="card-title text-warning">[[summary.totalVulnerabilities]]</h3>
                <p class="card-text text-muted">Total Vulnérabilités</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Export PDF Button -->
        <div class="mb-4">
          <button 
            class="btn btn-success btn-lg" 
            @click="exportPDF"
            :disabled="isGeneratingPDF"
          >
            <i class="bi bi-file-earmark-pdf me-2"></i>
            <span v-if="isGeneratingPDF">
              <span class="spinner-border spinner-border-sm me-2"></span>
              Génération PDF...
            </span>
            <span v-else>
              Télécharger le Rapport PDF
            </span>
          </button>
          <button 
            class="btn btn-secondary btn-lg ms-2" 
            @click="resetAudit"
          >
            <i class="bi bi-arrow-clockwise me-2"></i>
            Nouvel Audit
          </button>
        </div>

        <!-- Detailed Results -->
        <div class="accordion" id="auditAccordion">
          <div 
            class="accordion-item" 
            v-for="(result, index) in auditResults" 
            :key="index"
          >
            <h2 class="accordion-header" :id="'heading-' + index">
              <button 
                class="accordion-button" 
                :class="{ 'collapsed': result.audit.hasVulnerabilities || result.audit.error, 'bg-danger text-white': result.audit.hasVulnerabilities, 'bg-warning text-dark': result.audit.error }"
                type="button" 
                data-bs-toggle="collapse" 
                :data-bs-target="'#collapse-' + index"
                :aria-expanded="result.audit.hasVulnerabilities || result.audit.error ? 'true' : 'false'"
                :aria-controls="'collapse-' + index"
              >
                <i class="bi me-2" :class="result.audit.hasVulnerabilities ? 'bi-exclamation-triangle' : (result.audit.error ? 'bi-question-circle' : 'bi-check-circle')"></i>
                [[result.library.name]] @ [[result.library.version]]
                <span class="badge ms-auto" :class="result.audit.hasVulnerabilities ? 'bg-white text-danger' : (result.audit.error ? 'bg-white text-dark' : 'bg-success text-white')">
                  [[result.audit.vulnCount]] vulnérabilité(s)
                </span>
              </button>
            </h2>
            <div 
              :id="'collapse-' + index" 
              class="accordion-collapse collapse" 
              :class="{ 'show': result.audit.hasVulnerabilities || result.audit.error }"
              :data-bs-parent="'#auditAccordion'"
              :aria-labelledby="'heading-' + index"
            >
              <div class="accordion-body">
                <!-- Package Info -->
                <div class="mb-3">
                  <h6>Informations Package</h6>
                  <table class="table table-sm">
                    <tbody>
                      <tr>
                        <td><strong>Nom :</strong></td>
                        <td>[[result.packageInfo ? result.packageInfo.packageName : 'Unknown']]</td>
                      </tr>
                      <tr>
                        <td><strong>Version :</strong></td>
                        <td>[[result.packageInfo ? result.packageInfo.version : 'Unknown']]</td>
                      </tr>
                      <tr>
                        <td><strong>Source CDN :</strong></td>
                        <td><a :href="result.library.cdnUrl" target="_blank" class="text-truncate d-block" style="max-width: 500px;">[[result.library.cdnUrl]]</a></td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <!-- Error Message -->
                <div v-if="result.audit.error" class="alert alert-warning">
                  <i class="bi bi-exclamation-triangle me-2"></i>
                  [[result.audit.error]]
                </div>

                <!-- Vulnerabilities -->
                <div v-if="result.audit.vulnerabilities.length > 0">
                  <h6>Vulnérabilités Détectées ([[result.audit.vulnerabilities.length]])</h6>
                  <div class="accordion" :id="'vulnAccordion-' + index">
                    <div 
                      class="accordion-item" 
                      v-for="(vuln, vulnIndex) in result.audit.vulnerabilities" 
                      :key="vulnIndex"
                    >
                      <h2 class="accordion-header" :id="'vulnHeading-' + index + '-' + vulnIndex">
                        <button 
                          class="accordion-button collapsed" 
                          type="button" 
                          data-bs-toggle="collapse" 
                          :data-bs-target="'#vulnCollapse-' + index + '-' + vulnIndex"
                        >
                          <span class="badge bg-danger me-2">[[vuln.id || 'N/A']]</span>
                          [[vuln.summary || 'Sans titre']]
                        </button>
                      </h2>
                      <div 
                        :id="'vulnCollapse-' + index + '-' + vulnIndex" 
                        class="accordion-collapse collapse" 
                        :data-bs-parent="'#vulnAccordion-' + index"
                      >
                        <div class="accordion-body">
                          <p><strong>ID :</strong> [[vuln.id || 'N/A']]</p>
                          <p><strong>Summary :</strong> [[vuln.summary || 'N/A']]</p>
                          <p><strong>Details :</strong> [[vuln.details || 'N/A']]</p>
                          
                          <div v-if="vuln.aliases && vuln.aliases.length > 0">
                            <p><strong>Aliases :</strong></p>
                            <ul>
                              <li v-for="alias in vuln.aliases" :key="alias">[[alias]]</li>
                            </ul>
                          </div>
                          
                          <div v-if="vuln.severity && vuln.severity.length > 0">
                            <p><strong>Sévérité :</strong></p>
                            <span 
                              v-for="sev in vuln.severity" 
                              :key="sev.type"
                              class="badge me-1"
                              :class="sev.type === 'HIGH' ? 'bg-danger' : (sev.type === 'MEDIUM' ? 'bg-warning text-dark' : 'bg-info')"
                            >
                              [[sev.type]]: [[sev.score]]
                            </span>
                          </div>

                          <div v-if="vuln.affected && vuln.affected.length > 0">
                            <p><strong>Versions affectées :</strong></p>
                            <ul>
                              <li v-for="affected in vuln.affected" :key="affected.package.name">
                                [[affected.package.name]]: [[affected.ranges && affected.ranges[0] ? affected.ranges[0].events[0].introduced : 'N/A']] - [[affected.ranges && affected.ranges[0] && affected.ranges[0].events[1] ? affected.ranges[0].events[1].last_affected : 'N/A']]
                              </li>
                            </ul>
                          </div>

                          <div v-if="vuln.references && vuln.references.length > 0">
                            <p><strong>Références :</strong></p>
                            <ul>
                              <li v-for="ref in vuln.references" :key="ref.url">
                                <a :href="ref.url" target="_blank">[[ref.url]]</a>
                              </li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- No Vulnerabilities -->
                <div v-else-if="!result.audit.error" class="alert alert-success">
                  <i class="bi bi-check-circle me-2"></i>
                  Aucune vulnérabilité connue détectée pour cette version.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <FooterComp></FooterComp>
  `,
  data: function() {
    return {
      configFile: null,
      libraries: [],
      auditResults: [],
      isAuditing: false,
      auditProgress: 0,
      isGeneratingPDF: false
    };
  },
  computed: {
    summary: function() {
      var total = this.auditResults.length;
      var withVulns = this.auditResults.filter(function(r) { 
        return r.audit.hasVulnerabilities; 
      }).length;
      var withoutVulns = this.auditResults.filter(function(r) { 
        return !r.audit.hasVulnerabilities && !r.audit.error; 
      }).length;
      var totalVulns = this.auditResults.reduce(function(sum, r) { 
        return sum + r.audit.vulnCount; 
      }, 0);

      return {
        total: total,
        withVulnerabilities: withVulns,
        withoutVulnerabilities: withoutVulns,
        totalVulnerabilities: totalVulns
      };
    }
  },
  methods: {
    onFileSelected: function(event) {
      var file = event.file;
      if (file && event.valid) {
        this.configFile = file;
        var reader = new FileReader();
        var self = this;
        
        reader.onload = function(e) {
          try {
            var config = JSON.parse(e.target.result);
            if (config.libraries && Array.isArray(config.libraries)) {
              self.libraries = config.libraries;
              window.showToast(
                'Configuration importée avec succès. ' + self.libraries.length + ' bibliothèque(s) trouvée(s).',
                'success',
                'Import réussi',
                3000
              );
            } else {
              window.showToast(
                'Format de configuration invalide. Le fichier doit contenir un tableau "libraries".',
                'danger',
                'Erreur',
                5000
              );
              self.configFile = null;
              self.libraries = [];
            }
          } catch (error) {
            window.showToast(
              'Erreur lors de la lecture du fichier JSON: ' + error.message,
              'danger',
              'Erreur',
              5000
            );
            self.configFile = null;
            self.libraries = [];
          }
        };
        
        reader.readAsText(file);
      }
    },

    startAudit: function() {
      var self = this;
      if (!this.libraries || this.libraries.length === 0) {
        window.showToast(
          'Veuillez d\'abord importer un fichier de configuration.',
          'warning',
          'Attention',
          3000
        );
        return;
      }

      this.isAuditing = true;
      this.auditProgress = 0;
      this.auditResults = [];

      window.AuditApp.auditLibraries(
        this.libraries,
        function(processed, total, result) {
          self.auditProgress = Math.round((processed / total) * 100);
        },
        function(results) {
          self.isAuditing = false;
          self.auditResults = results;
          
          var vulnCount = results.reduce(function(sum, r) { 
            return sum + r.audit.vulnCount; 
          }, 0);
          
          window.showToast(
            'Audit terminé. ' + vulnCount + ' vulnérabilité(s) détectée(s).',
            vulnCount > 0 ? 'warning' : 'success',
            'Audit terminé',
            5000
          );
        }
      );
    },

    resetAudit: function() {
      this.configFile = null;
      this.libraries = [];
      this.auditResults = [];
      this.auditProgress = 0;
    },

    exportPDF: function() {
      var self = this;
      this.isGeneratingPDF = true;

      // Use jsPDF
      var { jsPDF } = window.jspdf;
      var doc = new jsPDF();

      // Title
      doc.setFontSize(20);
      doc.setTextColor(40, 40, 40);
      doc.text('Rapport d\'Audit de Vulnérabilités', 20, 20);

      // Date
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text('Généré le: ' + new Date().toLocaleString('fr-FR'), 20, 30);

      // Summary
      doc.setFontSize(14);
      doc.setTextColor(40, 40, 40);
      doc.text('Résumé', 20, 45);

      doc.setFontSize(11);
      doc.text('Total bibliothèques: ' + this.summary.total, 25, 55);
      doc.text('Avec vulnérabilités: ' + this.summary.withVulnerabilities, 25, 63);
      doc.text('Sans vulnérabilités: ' + this.summary.withoutVulnerabilities, 25, 71);
      doc.text('Total vulnérabilités: ' + this.summary.totalVulnerabilities, 25, 79);

      // Detailed Results
      var yPos = 95;
      
      this.auditResults.forEach(function(result, index) {
        // Check if we need a new page
        if (yPos > 250) {
          doc.addPage();
          yPos = 20;
        }

        // Library header
        doc.setFontSize(12);
        doc.setTextColor(result.audit.hasVulnerabilities ? 200 : 40, result.audit.hasVulnerabilities ? 40 : 40, result.audit.hasVulnerabilities ? 40 : 40);
        doc.text((index + 1) + '. ' + result.library.name + ' @ ' + result.library.version, 20, yPos);
        yPos += 10;

        // Package info
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('Package: ' + (result.packageInfo ? result.packageInfo.packageName : 'Unknown'), 25, yPos);
        yPos += 7;
        doc.text('Version: ' + (result.packageInfo ? result.packageInfo.version : 'Unknown'), 25, yPos);
        yPos += 7;
        doc.text('Vulnérabilités: ' + result.audit.vulnCount, 25, yPos);
        yPos += 10;

        // Vulnerabilities
        if (result.audit.vulnerabilities.length > 0) {
          result.audit.vulnerabilities.forEach(function(vuln) {
            if (yPos > 240) {
              doc.addPage();
              yPos = 20;
            }

            doc.setFontSize(9);
            doc.setTextColor(200, 40, 40);
            doc.text('ID: ' + (vuln.id || 'N/A'), 30, yPos);
            yPos += 6;

            doc.setTextColor(40, 40, 40);
            var summary = vuln.summary || 'Sans titre';
            var lines = doc.splitTextToSize(summary, 150);
            doc.text(lines, 30, yPos);
            yPos += (lines.length * 5) + 3;

            if (vuln.severity && vuln.severity.length > 0) {
              doc.setTextColor(100, 100, 100);
              var severityText = vuln.severity.map(function(s) { return s.type + ': ' + s.score; }).join(', ');
              doc.text('Sévérité: ' + severityText, 30, yPos);
              yPos += 6;
            }

            yPos += 3;
          });
        } else if (result.audit.error) {
          doc.setFontSize(9);
          doc.setTextColor(200, 150, 40);
          doc.text('Erreur: ' + result.audit.error, 30, yPos);
          yPos += 10;
        } else {
          doc.setFontSize(9);
          doc.setTextColor(40, 150, 40);
          doc.text('Aucune vulnérabilité détectée', 30, yPos);
          yPos += 10;
        }

        yPos += 5;
      });

      // Save PDF
      var fileName = 'audit_vulnerabilites_' + this.formatDate(new Date()) + '.pdf';
      doc.save(fileName);

      this.isGeneratingPDF = false;
      window.showToast(
        'Rapport PDF généré avec succès.',
        'success',
        'Succès',
        3000
      );
    },

    formatDate: function(date) {
      var d = new Date(date);
      var year = d.getFullYear();
      var month = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      var hours = String(d.getHours()).padStart(2, '0');
      var minutes = String(d.getMinutes()).padStart(2, '0');
      var seconds = String(d.getSeconds()).padStart(2, '0');
      return year + month + day + '_' + hours + minutes + seconds;
    }
  }
};

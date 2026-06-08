// DownloaderView.js - Download Interface and Reporting
(function () {
  window.DownloaderView = {
    name: "DownloaderView",
    data: function() {
      return {
        mode: 'single', // 'single' or 'bulk'
        singleForm: {
          name: '',
          version: '',
          cdnUrl: '',
          integrity: '',
          type: 'js'
        },
        configLibraries: [],
        results: [],
        isProcessing: false,
        currentProgress: 0,
        totalLibraries: 0,
        isGeneratingPDF: false
      };
    },
    methods: {
      setMode: function(mode) {
        this.mode = mode;
        this.results = [];
      },
      parseCdnTag: function() {
        var tag = this.singleForm.cdnUrl.trim();
        var integrityMatch = tag.match(/integrity="([^"]+)"/);
        var hrefMatch = tag.match(/(?:href|src)="([^"]+)"/);
        
        if (hrefMatch) {
          this.singleForm.cdnUrl = hrefMatch[1];
        }
        
        if (integrityMatch) {
          this.singleForm.integrity = integrityMatch[1];
        }
        
        if (tag.includes('<link')) {
          this.singleForm.type = 'css';
        } else if (tag.includes('<script')) {
          this.singleForm.type = 'js';
        }
      },
      downloadSingle: function() {
        if (!this.singleForm.name || !this.singleForm.version || !this.singleForm.cdnUrl) {
          window.showToast('Veuillez remplir tous les champs obligatoires', 'danger', 'Erreur');
          return;
        }

        this.isProcessing = true;
        this.results = [];

        var library = {
          name: this.singleForm.name,
          version: this.singleForm.version,
          cdnUrl: this.singleForm.cdnUrl,
          integrity: this.singleForm.integrity,
          type: this.singleForm.type
        };

        window.DownloadLibrairiesApp.downloadLibrary(library)
          .then(function(result) {
            // Inject metadata if successful
            if (result.success && result.content) {
              result.content = window.DownloadLibrairiesApp.injectMetadata(
                result.content,
                library,
                result.securityAnalysis,
                result.downloadDate
              );
            }
            this.results.push(result);
            this.isProcessing = false;
            
            if (result.success) {
              window.showToast('Téléchargement terminé', 'success', 'Succès');
            } else {
              window.showToast('Erreur lors du téléchargement', 'danger', 'Erreur');
            }
          }.bind(this))
          .catch(function(error) {
            this.isProcessing = false;
            window.showToast('Erreur: ' + error.message, 'danger', 'Erreur');
          }.bind(this));
      },
      importConfig: function(event) {
        var file = null;
        if (event && event.target && event.target.files) {
          file = event.target.files[0];
        } else if (event && event.file) {
          file = event.file;
        }
        if (!file) return;
        if (event && event.valid === false) {
          window.showToast('Le fichier doit être un JSON valide.', 'danger', 'Erreur');
          return;
        }

        var reader = new FileReader();
        reader.onload = function(e) {
          try {
            var config = JSON.parse(e.target.result);
            if (config.libraries && Array.isArray(config.libraries)) {
              this.configLibraries = config.libraries;
              window.showToast('Configuration importée: ' + config.libraries.length + ' bibliothèque(s)', 'success', 'Succès');
            } else {
              window.showToast('Format de configuration invalide', 'danger', 'Erreur');
            }
          } catch (error) {
            window.showToast('Erreur lors de la lecture du fichier', 'danger', 'Erreur');
          }
        }.bind(this);
        reader.readAsText(file);
      },
      downloadBulk: function() {
        if (this.configLibraries.length === 0) {
          window.showToast('Aucune bibliothèque à télécharger', 'warning', 'Attention');
          return;
        }

        this.isProcessing = true;
        this.results = [];
        this.currentProgress = 0;
        this.totalLibraries = this.configLibraries.length;

        window.DownloadLibrairiesApp.processLibraries(
          this.configLibraries,
          function(index, total, library) {
            this.currentProgress = index + 1;
            this.totalLibraries = total;
          }.bind(this),
          function(results) {
            this.results = results;
            this.isProcessing = false;

            var successCount = results.filter(function(r) { return r.success; }).length;
            window.showToast('Téléchargement terminé: ' + successCount + '/' + this.totalLibraries + ' réussi(s)', 'success', 'Succès');
          }.bind(this)
        );
      },
      downloadFile: function(result) {
        if (result.content) {
          window.DownloadLibrairiesApp.downloadFile(result.content, result.fileName);
        }
      },
      downloadAllFiles: function() {
        var self = this;
        var successfulResults = this.results.filter(function(r) { return r.success && r.content; });

        if (successfulResults.length === 0) {
          window.showToast('Aucun fichier à télécharger', 'warning', 'Attention');
          return;
        }

        // Create a new zip file
        var zip = new JSZip();

        // Add all library files to the zip
        successfulResults.forEach(function(result) {
          zip.file(result.fileName, result.content);
        });

        // Generate PDF and add it to the zip
        self.generatePDFAsBlob().then(function(pdfBlob) {
          var pdfFileName = 'rapport_telechargement_' + self.formatDate(new Date()) + '.pdf';
          zip.file(pdfFileName, pdfBlob);

          // Generate the zip file
          zip.generateAsync({type: 'blob'}).then(function(content) {
            var zipFileName = 'bibliotheques_' + self.formatDate(new Date()) + '.zip';
            
            // Download the zip file
            var link = document.createElement('a');
            link.href = URL.createObjectURL(content);
            link.download = zipFileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);

            window.showToast('Archive ZIP téléchargée avec succès', 'success', 'Succès');
          }).catch(function(error) {
            window.showToast('Erreur lors de la création du ZIP: ' + error.message, 'danger', 'Erreur');
          });
        }).catch(function(error) {
          window.showToast('Erreur lors de la génération du PDF: ' + error.message, 'danger', 'Erreur');
        });
      },
      getRiskBadgeClass: function(riskLevel) {
        switch(riskLevel) {
          case 'danger': return 'bg-danger';
          case 'modéré': return 'bg-warning text-dark';
          case 'faible': return 'bg-success';
          default: return 'bg-secondary';
        }
      },
      getSriBadgeClass: function(sriValid) {
        if (sriValid === null) return 'bg-secondary';
        if (sriValid === true) return 'bg-success';
        return 'bg-danger';
      },
      getSriText: function(sriValid) {
        if (sriValid === null) return 'Non vérifié';
        if (sriValid === true) return 'Valide';
        return 'Invalide';
      },
      getAccordionId: function(index) {
        return 'accordion-' + index;
      },
      getAccordionParentId: function(index) {
        return '#accordion-' + index;
      },
      getVulnId: function(index) {
        return '#vuln-' + index;
      },
      getImportsId: function(index) {
        return '#imports-' + index;
      },
      getExportsId: function(index) {
        return '#exports-' + index;
      },
      getModulesId: function(index) {
        return '#modules-' + index;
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
        doc.text('Rapport de Téléchargement et Analyse', 20, 20);

        // Date
        doc.setFontSize(10);
        doc.setTextColor(100, 100, 100);
        doc.text('Généré le: ' + new Date().toLocaleString('fr-FR'), 20, 30);

        // Summary
        doc.setFontSize(14);
        doc.setTextColor(40, 40, 40);
        doc.text('Résumé', 20, 45);

        var total = this.results.length;
        var successCount = this.results.filter(function(r) { return r.success; }).length;
        var failCount = this.results.filter(function(r) { return !r.success; }).length;
        var totalOsvVulns = this.results.reduce(function(sum, r) {
          return sum + (r.osvResult ? r.osvResult.vulnCount : 0);
        }, 0);

        doc.setFontSize(11);
        doc.text('Total bibliothèques: ' + total, 25, 55);
        doc.text('Téléchargements réussis: ' + successCount, 25, 63);
        doc.text('Téléchargements échoués: ' + failCount, 25, 71);
        doc.text('Total vulnérabilités OSV: ' + totalOsvVulns, 25, 79);

        // Detailed Results
        var yPos = 95;

        this.results.forEach(function(result, index) {
          // Check if we need a new page
          if (yPos > 240) {
            doc.addPage();
            yPos = 20;
          }

          // Library header
          doc.setFontSize(12);
          doc.setTextColor(result.success ? 40 : 200, result.success ? 150 : 40, 40);
          doc.text((index + 1) + '. ' + result.library.name + ' @ ' + result.library.version, 20, yPos);
          yPos += 10;

          // Library info
          doc.setFontSize(10);
          doc.setTextColor(100, 100, 100);
          doc.text('Fichier: ' + (result.fileName || 'N/A'), 25, yPos);
          yPos += 7;
          doc.text('URL: ' + result.library.cdnUrl, 25, yPos);
          yPos += 7;
          doc.text('Type: ' + result.library.type.toUpperCase(), 25, yPos);
          yPos += 7;
          doc.text('SRI: ' + (result.sriValid === true ? 'OK' : result.sriValid === false ? 'KO' : 'Non vérifié'), 25, yPos);
          yPos += 7;
          doc.text('Risque cyber: ' + (result.securityAnalysis ? result.securityAnalysis.riskLevel.toUpperCase() : 'N/A'), 25, yPos);
          yPos += 10;

          // OSV result
          if (result.osvResult) {
            doc.setTextColor(result.osvResult.hasVulnerabilities ? 200 : 40, result.osvResult.hasVulnerabilities ? 40 : 150, 40);
            doc.text('OSV: ' + result.osvResult.packageName + ' @ ' + result.osvResult.version + ' - ' + result.osvResult.vulnCount + ' vulnérabilité(s)', 25, yPos);
            yPos += 7;

            if (result.osvResult.vulnCount > 0) {
              var vulnIds = result.osvResult.vulnerabilities.map(function(v) { return v.id || 'N/A'; }).join(', ');
              doc.setTextColor(100, 100, 100);
              var lines = doc.splitTextToSize('IDs: ' + vulnIds, 150);
              doc.text(lines, 30, yPos);
              yPos += (lines.length * 5) + 3;
            }
          }

          yPos += 5;
        });

        // Save PDF
        var fileName = 'rapport_telechargement_' + this.formatDate(new Date()) + '.pdf';
        doc.save(fileName);

        this.isGeneratingPDF = false;
        window.showToast(
          'Rapport PDF généré avec succès.',
          'success',
          'Succès',
          3000
        );
      },
      generatePDFAsBlob: function() {
        return new Promise(function(resolve, reject) {
          try {
            // Use jsPDF
            var { jsPDF } = window.jspdf;
            var doc = new jsPDF();

            // Title
            doc.setFontSize(20);
            doc.setTextColor(40, 40, 40);
            doc.text('Rapport de Téléchargement et Analyse', 20, 20);

            // Date
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            doc.text('Généré le: ' + new Date().toLocaleString('fr-FR'), 20, 30);

            // Summary
            doc.setFontSize(14);
            doc.setTextColor(40, 40, 40);
            doc.text('Résumé', 20, 45);

            var total = this.results.length;
            var successCount = this.results.filter(function(r) { return r.success; }).length;
            var failCount = this.results.filter(function(r) { return !r.success; }).length;
            var totalOsvVulns = this.results.reduce(function(sum, r) {
              return sum + (r.osvResult ? r.osvResult.vulnCount : 0);
            }, 0);

            doc.setFontSize(11);
            doc.text('Total bibliothèques: ' + total, 25, 55);
            doc.text('Téléchargements réussis: ' + successCount, 25, 63);
            doc.text('Téléchargements échoués: ' + failCount, 25, 71);
            doc.text('Total vulnérabilités OSV: ' + totalOsvVulns, 25, 79);

            // Detailed Results
            var yPos = 95;

            this.results.forEach(function(result, index) {
              // Check if we need a new page
              if (yPos > 240) {
                doc.addPage();
                yPos = 20;
              }

              // Library header
              doc.setFontSize(12);
              doc.setTextColor(result.success ? 40 : 200, result.success ? 150 : 40, 40);
              doc.text((index + 1) + '. ' + result.library.name + ' @ ' + result.library.version, 20, yPos);
              yPos += 10;

              // Library info
              doc.setFontSize(10);
              doc.setTextColor(100, 100, 100);
              doc.text('Fichier: ' + (result.fileName || 'N/A'), 25, yPos);
              yPos += 7;
              doc.text('URL: ' + result.library.cdnUrl, 25, yPos);
              yPos += 7;
              doc.text('Type: ' + result.library.type.toUpperCase(), 25, yPos);
              yPos += 7;
              doc.text('SRI: ' + (result.sriValid === true ? 'OK' : result.sriValid === false ? 'KO' : 'Non vérifié'), 25, yPos);
              yPos += 7;
              doc.text('Risque cyber: ' + (result.securityAnalysis ? result.securityAnalysis.riskLevel.toUpperCase() : 'N/A'), 25, yPos);
              yPos += 10;

              // OSV result
              if (result.osvResult) {
                doc.setTextColor(result.osvResult.hasVulnerabilities ? 200 : 40, result.osvResult.hasVulnerabilities ? 40 : 150, 40);
                doc.text('OSV: ' + result.osvResult.packageName + ' @ ' + result.osvResult.version + ' - ' + result.osvResult.vulnCount + ' vulnérabilité(s)', 25, yPos);
                yPos += 7;

                if (result.osvResult.vulnCount > 0) {
                  var vulnIds = result.osvResult.vulnerabilities.map(function(v) { return v.id || 'N/A'; }).join(', ');
                  doc.setTextColor(100, 100, 100);
                  var lines = doc.splitTextToSize('IDs: ' + vulnIds, 150);
                  doc.text(lines, 30, yPos);
                  yPos += (lines.length * 5) + 3;
                }
              }

              yPos += 5;
            }.bind(this));

            // Generate PDF as blob
            var blob = doc.output('blob');
            resolve(blob);
          } catch (error) {
            reject(error);
          }
        }.bind(this));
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
    },
    template: `

      <NavbarComp></NavbarComp>
      <section class="container my-5 py-5">
        <div class="row">
          <div class="col-12">
            <h2 class="mb-4"><i class="bi bi-download"></i> Téléchargeur de Bibliothèques</h2>

            <!-- Mode Selection -->
            <div class="btn-group mb-4" role="group">
              <button 
                class="btn" 
                :class="mode === 'single' ? 'btn-primary' : 'btn-outline-primary'"
                @click="setMode('single')"
              >
                <i class="bi bi-file-earmark"></i> Téléchargement unique
              </button>
              <button 
                class="btn" 
                :class="mode === 'bulk' ? 'btn-primary' : 'btn-outline-primary'"
                @click="setMode('bulk')"
              >
                <i class="bi bi-files"></i> Téléchargement groupé
              </button>
            </div>

            <!-- Single Download Form -->
            <div v-if="mode === 'single'" class="card mb-4">
              <div class="card-header">
                <h5 class="mb-0"><i class="bi bi-file-earmark"></i> Télécharger une bibliothèque</h5>
              </div>
              <div class="card-body">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label">Nom de la bibliothèque *</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="singleForm.name" 
                      placeholder="Ex: Bootstrap"
                    >
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">Version *</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="singleForm.version" 
                      placeholder="Ex: 5.3.8"
                    >
                  </div>
                  <div class="col-12">
                    <label class="form-label">URL CDN ou balise complète *</label>
                    <textarea 
                      class="form-control" 
                      v-model="singleForm.cdnUrl" 
                      rows="2"
                      placeholder="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.8/js/bootstrap.min.js ou collez la balise script/link complète"
                    ></textarea>
                    <button 
                      class="btn btn-sm btn-outline-info mt-2" 
                      @click="parseCdnTag"
                      v-if="singleForm.cdnUrl.includes('<')"
                    >
                      <i class="bi bi-magic"></i> Extraire URL et intégrité
                    </button>
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">Attribut d'intégrité (SRI)</label>
                    <input 
                      type="text" 
                      class="form-control" 
                      v-model="singleForm.integrity" 
                      placeholder="sha512-..."
                    >
                  </div>
                  <div class="col-md-6">
                    <label class="form-label">Type</label>
                    <select class="form-select" v-model="singleForm.type">
                      <option value="js">JavaScript (.js)</option>
                      <option value="css">CSS (.css)</option>
                    </select>
                  </div>
                  <div class="col-12">
                    <button 
                      class="btn btn-success" 
                      @click="downloadSingle"
                      :disabled="isProcessing"
                    >
                      <i class="bi bi-download"></i> 
                      [[ isProcessing ? 'Téléchargement...' : 'Télécharger et analyser' ]]
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Bulk Download Form -->
            <div v-if="mode === 'bulk'" class="card mb-4">
              <div class="card-header">
                <h5 class="mb-0"><i class="bi bi-files"></i> Télécharger depuis une configuration</h5>
              </div>
              <div class="card-body">
                <div class="row g-3">
                      <div class="col-12">
                    <label class="form-label">Fichier de configuration JSON</label>
                    <drop-zone-comp
                      :accepted-extensions="['.json']"
                      icon="bi-file-earmark-arrow-up"
                      message="Déposez votre fichier JSON ou cliquez pour le charger"
                      valid-feedback="Fichier JSON valide"
                      invalid-feedback="Veuillez déposer un fichier JSON valide"
                      size="lg"
                      :show-file-name="true"
                      @file-selected="importConfig"
                    ></drop-zone-comp>
                  </div>
                  <div class="col-12" v-if="configLibraries.length > 0">
                    <div class="alert alert-info">
                      <i class="bi bi-info-circle"></i> 
                      [[ configLibraries.length ]] bibliothèque(s) chargée(s) depuis la configuration
                    </div>
                    <div class="table-responsive">
                      <table class="table table-sm">
                        <thead>
                          <tr>
                            <th>Nom</th>
                            <th>Version</th>
                            <th>Type</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr v-for="(lib, index) in configLibraries" :key="index">
                            <td>[[ lib.name ]]</td>
                            <td>[[ lib.version ]]</td>
                            <td class="text-center">
                              <span class="badge" :class="lib.type === 'js' || lib.type === 'css' ? 'bg-primary' : 'bg-warning'">
                                [[ lib.type.toUpperCase() ]]
                              </span>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div class="col-12">
                    <button 
                      class="btn btn-success" 
                      @click="downloadBulk"
                      :disabled="isProcessing || configLibraries.length === 0"
                    >
                      <i class="bi bi-download"></i> 
                      [[ isProcessing ? 'Téléchargement en cours (' + currentProgress + '/' + totalLibraries + ')...' : 'Télécharger toutes les bibliothèques' ]]
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Progress Bar -->
            <div v-if="isProcessing" class="card mb-4">
              <div class="card-body">
                <div class="progress" style="height: 25px;">
                  <div 
                    class="progress-bar progress-bar-striped progress-bar-animated" 
                    role="progressbar"
                    :style="{ width: (currentProgress / totalLibraries * 100) + '%' }"
                  >
                    [[ currentProgress ]] / [[ totalLibraries ]]
                  </div>
                </div>
              </div>
            </div>

            <!-- Results -->
            <div v-if="results.length > 0" class="card mb-4">
              <div class="card-header d-flex justify-content-between align-items-center">
                <h5 class="mb-0"><i class="bi bi-list-check"></i> Résultats de l'analyse</h5>
                <div>
                  <button 
                    class="btn btn-sm btn-info me-2" 
                    @click="exportPDF"
                    :disabled="isGeneratingPDF"
                  >
                    <i class="bi bi-file-earmark-pdf"></i> 
                    <span v-if="isGeneratingPDF">
                      <span class="spinner-border spinner-border-sm me-1"></span>
                      Génération PDF...
                    </span>
                    <span v-else>
                      Rapport PDF
                    </span>
                  </button>
                  <button
                    class="btn btn-sm btn-success"
                    @click="downloadAllFiles"
                    v-if="results.some(function(r) { return r.success; })"
                  >
                    <i class="bi bi-download"></i> Télécharger l'archive ZIP
                  </button>
                </div>
              </div>
              <div class="card-body">
                <div v-for="(result, index) in results" :key="index" class="mb-4">
                  <!-- Result Header -->
                  <div class="card" :class="result.success ? 'border-success' : 'border-danger'">
                    <div class="card-header d-flex justify-content-between align-items-center">
                      <div>
                        <h6 class="mb-0">
                          <i :class="result.library.type === 'js' ? 'bi bi-filetype-js' : 'bi bi-filetype-css'"></i>
                          [[ result.library.name ]] <span class="badge bg-secondary">[[ result.library.version ]]</span>
                        </h6>
                      </div>
                      <div>
                        <span class="badge me-2" :class="getSriBadgeClass(result.sriValid)">
                          <i class="bi bi-shield-check"></i> SRI: [[ getSriText(result.sriValid) ]]
                        </span>
                        <span class="badge" :class="getRiskBadgeClass(result.securityAnalysis.riskLevel)">
                          <i class="bi bi-exclamation-triangle"></i> Risque: [[ result.securityAnalysis.riskLevel.toUpperCase() ]]
                        </span>
                      </div>
                    </div>
                    <div class="card-body">
                      <div v-if="!result.success" class="alert alert-danger">
                        <i class="bi bi-x-circle"></i> Erreur: [[ result.error ]]
                      </div>

                      <div v-if="result.success">
                        <div class="row mb-3">
                          <div class="col-md-3">
                            <strong>Fichier:</strong> [[ result.fileName ]]
                          </div>
                          <div class="col-md-3">
                            <strong>Taille:</strong> [[ result.content.length ]] caractères
                          </div>
                          <div class="col-md-3">
                            <strong>Imports:</strong> [[ result.securityAnalysis.imports.length ]]
                          </div>
                          <div class="col-md-3">
                            <strong>Exports:</strong> [[ result.securityAnalysis.exports.length ]]
                          </div>
                        </div>

                        <!-- OSV Result -->
                        <div v-if="result.osvResult" class="mb-3">
                          <div class="alert" :class="result.osvResult.hasVulnerabilities ? 'alert-danger' : 'alert-success'">
                            <i :class="result.osvResult.hasVulnerabilities ? 'bi bi-exclamation-triangle' : 'bi bi-shield-check'"></i>
                            <strong>OSV (Open Source Vulnerabilities):</strong>
                            <span class="badge ms-2" :class="result.osvResult.hasVulnerabilities ? 'bg-danger' : 'bg-success'">
                              [[ result.osvResult.vulnCount ]] vulnérabilité(s) connue(s)
                            </span>
                            <div v-if="result.osvResult.error" class="mt-2">
                              <small>Erreur: [[ result.osvResult.error ]]</small>
                            </div>
                          </div>
                        </div>

                        <!-- Security Analysis Accordion -->
                        <div class="accordion" :id="getAccordionId(index)">
                          <!-- Vulnerabilities -->
                          <div class="accordion-item" v-if="result.securityAnalysis.vulnerabilities.length > 0">
                            <h2 class="accordion-header">
                              <button 
                                class="accordion-button" 
                                type="button" 
                                data-bs-toggle="collapse" 
                                :data-bs-target="getVulnId(index)"
                              >
                                <i class="bi bi-exclamation-triangle-fill me-2"></i> 
                                Vulnérabilités détectées ([[ result.securityAnalysis.vulnerabilities.length ]])
                              </button>
                            </h2>
                            <div :id="'vuln-' + index" class="accordion-collapse collapse show" :data-bs-parent="getAccordionParentId(index)">
                              <div class="accordion-body">
                                <ul class="list-unstyled mb-0">
                                  <li v-for="(vuln, vIndex) in result.securityAnalysis.vulnerabilities" :key="vIndex" class="mb-2">
                                    <span class="badge me-2" :class="vuln.type === 'danger' ? 'bg-danger text-white' : vuln.type === 'warning' ? 'bg-warning text-white' : 'bg-info text-white'">
                                      [[ vuln.type.toUpperCase() ]]
                                    </span>
                                    [[ vuln.message ]]
                                  </li>
                                </ul>
                              </div>
                            </div>
                          </div>

                          <!-- Imports -->
                          <div class="accordion-item" v-if="result.securityAnalysis.imports.length > 0">
                            <h2 class="accordion-header">
                              <button 
                                class="accordion-button collapsed" 
                                type="button" 
                                data-bs-toggle="collapse" 
                                :data-bs-target="getImportsId(index)"
                              >
                                <i class="bi bi-box-arrow-in-right me-2"></i> 
                                Imports ([[ result.securityAnalysis.imports.length ]])
                              </button>
                            </h2>
                            <div :id="'imports-' + index" class="accordion-collapse collapse" :data-bs-parent="getAccordionParentId(index)">
                              <div class="accordion-body">
                                <ul class="list-unstyled mb-0">
                                  <li v-for="(imp, iIndex) in result.securityAnalysis.imports" :key="iIndex">
                                    <code>[[ imp ]]</code>
                                  </li>
                                </ul>
                              </div>
                            </div>
                          </div>

                          <!-- Exports -->
                          <div class="accordion-item" v-if="result.securityAnalysis.exports.length > 0">
                            <h2 class="accordion-header">
                              <button 
                                class="accordion-button collapsed" 
                                type="button" 
                                data-bs-toggle="collapse" 
                                :data-bs-target="getExportsId(index)"
                              >
                                <i class="bi bi-box-arrow-out-right me-2"></i> 
                                Exports ([[ result.securityAnalysis.exports.length ]])
                              </button>
                            </h2>
                            <div :id="'exports-' + index" class="accordion-collapse collapse" :data-bs-parent="getAccordionParentId(index)">
                              <div class="accordion-body">
                                <ul class="list-unstyled mb-0">
                                  <li v-for="(exp, eIndex) in result.securityAnalysis.exports" :key="eIndex">
                                    <code>[[ exp ]]</code>
                                  </li>
                                </ul>
                              </div>
                            </div>
                          </div>

                          <!-- Modules -->
                          <div class="accordion-item" v-if="result.securityAnalysis.modules.length > 0">
                            <h2 class="accordion-header">
                              <button
                                class="accordion-button collapsed"
                                type="button"
                                data-bs-toggle="collapse"
                                :data-bs-target="getModulesId(index)"
                              >
                                <i class="bi bi-layers me-2"></i>
                                Modules ([[ result.securityAnalysis.modules.length ]])
                              </button>
                            </h2>
                            <div :id="'modules-' + index" class="accordion-collapse collapse" :data-bs-parent="getAccordionParentId(index)">
                              <div class="accordion-body">
                                <ul class="list-unstyled mb-0">
                                  <li v-for="(mod, mIndex) in result.securityAnalysis.modules" :key="mIndex">
                                    [[ mod ]]
                                  </li>
                                </ul>
                              </div>
                            </div>
                          </div>

                          <!-- OSV Vulnerabilities -->
                          <div class="accordion-item" v-if="result.osvResult && result.osvResult.vulnCount > 0">
                            <h2 class="accordion-header">
                              <button
                                class="accordion-button collapsed"
                                type="button"
                                data-bs-toggle="collapse"
                                :data-bs-target="'osv-' + index"
                              >
                                <i class="bi bi-shield-exclamation me-2"></i>
                                Vulnérabilités OSV ([[ result.osvResult.vulnCount ]])
                              </button>
                            </h2>
                            <div :id="'osv-' + index" class="accordion-collapse collapse" :data-bs-parent="getAccordionParentId(index)">
                              <div class="accordion-body">
                                <div class="alert alert-danger mb-3">
                                  <strong>Package:</strong> [[ result.osvResult.packageName ]] @ [[ result.osvResult.version ]]
                                </div>
                                <div class="accordion" :id="'osv-vuln-' + index">
                                  <div
                                    class="accordion-item"
                                    v-for="(vuln, vulnIndex) in result.osvResult.vulnerabilities"
                                    :key="vulnIndex"
                                  >
                                    <h2 class="accordion-header">
                                      <button
                                        class="accordion-button collapsed"
                                        type="button"
                                        data-bs-toggle="collapse"
                                        :data-bs-target="'osv-vuln-' + index + '-' + vulnIndex"
                                      >
                                        <span class="badge bg-danger me-2">[[ vuln.id || 'N/A' ]]</span>
                                        [[ vuln.summary || 'Sans titre' ]]
                                      </button>
                                    </h2>
                                    <div
                                      :id="'osv-vuln-' + index + '-' + vulnIndex"
                                      class="accordion-collapse collapse"
                                      :data-bs-parent="'#osv-vuln-' + index"
                                    >
                                      <div class="accordion-body">
                                        <p><strong>ID:</strong> [[ vuln.id || 'N/A' ]]</p>
                                        <p><strong>Summary:</strong> [[ vuln.summary || 'N/A' ]]</p>
                                        <p><strong>Details:</strong> [[ vuln.details || 'N/A' ]]</p>

                                        <div v-if="vuln.aliases && vuln.aliases.length > 0">
                                          <p><strong>Aliases:</strong></p>
                                          <ul>
                                            <li v-for="alias in vuln.aliases" :key="alias">[[ alias ]]</li>
                                          </ul>
                                        </div>

                                        <div v-if="vuln.severity && vuln.severity.length > 0">
                                          <p><strong>Sévérité:</strong></p>
                                          <span
                                            v-for="sev in vuln.severity"
                                            :key="sev.type"
                                            class="badge me-1"
                                            :class="sev.type === 'HIGH' ? 'bg-danger' : (sev.type === 'MEDIUM' ? 'bg-warning text-dark' : 'bg-info')"
                                          >
                                            [[ sev.type ]]: [[ sev.score ]]
                                          </span>
                                        </div>

                                        <div v-if="vuln.references && vuln.references.length > 0">
                                          <p><strong>Références:</strong></p>
                                          <ul>
                                            <li v-for="ref in vuln.references" :key="ref.url">
                                              <a :href="ref.url" target="_blank">[[ ref.url ]]</a>
                                            </li>
                                          </ul>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <!-- Download Button -->
                        <button 
                          class="btn btn-primary mt-3" 
                          @click="downloadFile(result)"
                        >
                          <i class="bi bi-download"></i> Télécharger [[ result.fileName ]]
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <FooterComp></FooterComp>
    `
  };
})();

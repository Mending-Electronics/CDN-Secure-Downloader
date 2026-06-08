// SearchSafeVersionView.js - OSV-based safe version search interface
(function () {
  window.SearchSafeVersionView = {
    name: 'SearchSafeVersionView',
    template: `
      <NavbarComp></NavbarComp>
      <section class="container my-5 py-5">
        <div class="row mb-4">
          <div class="col-12">
            <h1 class="mb-3"><i class="bi bi-shield-lock"></i> Recherche de Versions Sûres OSV</h1>
            <p class="lead text-muted">
              Recherchez une version sûre pour une bibliothèque unique ou analysez un fichier JSON de dépendances pour identifier les dernières versions sûres.
            </p>
          </div>
        </div>

        <div class="row mb-4">
          <div class="col-12">
            <div class="btn-group" role="group" aria-label="Mode selection">
              <button type="button" class="btn btn-outline-primary" :class="{ active: mode === 'single' }" @click="setMode('single')">Recherche unique</button>
              <button type="button" class="btn btn-outline-primary" :class="{ active: mode === 'bulk' }" @click="setMode('bulk')">Liste JSON</button>
            </div>
          </div>
        </div>

        <div v-if="mode === 'single'" class="card mb-4">
          <div class="card-header">
            <h5 class="mb-0">Recherche de vulnérabilités OSV pour une bibliothèque</h5>
          </div>
          <div class="card-body">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label">Nom du package</label>
                <input type="text" class="form-control" v-model="singleForm.packageName" placeholder="ex. react" />
              </div>
              <div class="col-md-3">
                <label class="form-label">Version (optionnel)</label>
                <input type="text" class="form-control" v-model="singleForm.version" placeholder="ex. 18.2.0" />
              </div>
              <div class="col-md-3">
                <label class="form-label">Ecosystème</label>
                <select class="form-select" v-model="singleForm.ecosystem">
                  <option value="npm">npm</option>
                  <option value="pypi">pypi</option>
                  <option value="Go">Go</option>
                </select>
              </div>
            </div>

            <div class="row g-3 mt-4">
              <div class="col-md-6">
                <button class="btn btn-primary w-100" @click="searchSingleLibrary" :disabled="isProcessing || !singleForm.packageName || !singleForm.version">
                  <i class="bi bi-search me-2"></i> Rechercher vulnérabilités
                </button>
              </div>
              <div class="col-md-6">
                <button class="btn btn-info w-100" @click="searchLatestSafeVersionSingle" :disabled="isProcessing || !singleForm.packageName">
                  <i class="bi bi-arrow-up-right-circle me-2"></i> Trouver la dernière version sûre
                </button>
              </div>
            </div>
          </div>
        </div>

        <div v-if="mode === 'bulk'" class="card mb-4">
          <div class="card-header">
            <h5 class="mb-0">Analyse de liste JSON de bibliothèques</h5>
          </div>
          <div class="card-body">
            <drop-zone-comp
              :accepted-extensions="['.json']"
              icon="bi-file-earmark-arrow-up"
              message="Déposez votre fichier JSON contenant la liste des bibliothèques"
              valid-feedback="Fichier JSON valide"
              invalid-feedback="Veuillez déposer un fichier JSON valide"
              size="lg"
              :show-file-name="true"
              @file-selected="onFileSelected"
            ></drop-zone-comp>

            <div class="mt-3">
              <p class="mb-1"><strong>Fichier chargé :</strong> [[ configFileName || 'Aucun fichier' ]]</p>
              <p class="text-muted">Format attendu : { "libraries": [{ "name": "react", "versions": ["18.2.0", "18.1.0"] }, { "name": "vue", "versions": ["3.2.47"] }] }</p>
            </div>

            <div class="row g-3 mt-3">
              <div class="col-md-12">
                <button class="btn btn-primary w-100" @click="analyzeBulkLibraries" :disabled="isProcessing || libraryList.length === 0">
                  <i class="bi bi-list-check me-2"></i> Lancer l'analyse OSV
                </button>
              </div>
            </div>

            <div v-if="isProcessing && totalLibraries > 0" class="mt-4">
              <div class="d-flex align-items-center justify-content-between mb-2">
                <div>
                  <strong>Analyse en cours :</strong> [[ currentProgress ]] / [[ totalLibraries ]]
                </div>
                <div class="small text-muted">[[ progressPercent ]]%</div>
              </div>
              <div class="progress" style="height: 1.25rem;">
                <div class="progress-bar progress-bar-striped progress-bar-animated bg-primary" role="progressbar" :style="{ width: progressPercent + '%' }" :aria-valuenow="progressPercent" aria-valuemin="0" aria-valuemax="100">
                  [[ progressPercent ]]%
                </div>
              </div>
            </div>

            <div v-if="libraryList.length > 0" class="mt-4">
              <div class="alert alert-secondary mb-0">
                <strong>Bibliothèques chargées :</strong> [[ libraryList.length ]] élément(s)
              </div>
            </div>
          </div>
        </div>

        <div v-if="results.length > 0" class="card">
          <div class="card-header">
            <h5 class="mb-0">Résultats de l'analyse</h5>
          </div>
          <div class="card-body">
            <div class="row text-center mb-4">
              <div class="col-md-3">
                <div class="border rounded p-3">
                  <h3 class="mb-0">[[summary.total]]</h3>
                  <small class="text-muted">Bibliothèques analysées</small>
                </div>
              </div>
              <div class="col-md-3">
                <div class="border rounded p-3 bg-success text-white">
                  <h3 class="mb-0">[[summary.safe]]</h3>
                  <small>Versions sûres</small>
                </div>
              </div>
              <div class="col-md-3">
                <div class="border rounded p-3 bg-danger text-white">
                  <h3 class="mb-0">[[summary.vulnerable]]</h3>
                  <small>Versions vulnérables</small>
                </div>
              </div>
              <div class="col-md-3">
                <div class="border rounded p-3 bg-danger text-white">
                  <h3 class="mb-0">[[summary.errors]]</h3>
                  <small>Erreurs</small>
                </div>
              </div>
            </div>

            <div class="accordion" id="osvSearchAccordion">
              <div class="accordion-item" v-for="(result, index) in results" :key="index">
                <h2 class="accordion-header" :id="'heading-' + index">
                  <button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" :data-bs-target="'#collapse-' + index" aria-expanded="false" :aria-controls="'collapse-' + index">
                    <span class="me-3 badge" :class="getBadgeClass(result.status)">[[ result.statusLabel ]]</span>
                    [[ result.label ]]
                  </button>
                </h2>
                <div :id="'collapse-' + index" class="accordion-collapse collapse" :data-bs-parent="'#osvSearchAccordion'">
                  <div class="accordion-body">
                    <p><strong>Package :</strong> [[ result.packageName ]]</p>
                    <p><strong>Ecosystème :</strong> [[ result.ecosystem ]]</p>
                    <p v-if="result.currentVersion"><strong>Version recherchée :</strong> [[ result.currentVersion ]]</p>
                    <p v-if="result.latestSafeVersion">
                      <span class="badge bg-success text-white">Dernière version sûre : [[ result.latestSafeVersion ]]</span>
                    </p>
                    <p v-if="result.message" class="mb-2"><strong>Note :</strong> [[ result.message ]]</p>
                    <div v-if="result.error" class="alert alert-danger">
                      <i class="bi bi-exclamation-octagon me-2"></i> [[ result.error ]]
                    </div>

                    <div v-if="result.checkedVersions && result.checkedVersions.length > 0" class="mb-3">
                      <h6>Versions vérifiées ([[ result.checkedVersions.length ]])</h6>
                      <ul class="list-group">
                        <li class="list-group-item d-flex justify-content-between align-items-center" v-for="checked in result.checkedVersions" :key="checked.version">
                          <span>[[ checked.version ]]</span>
                          <span class="badge" :class="getBadgeClass(checked.safe ? 'safe' : (checked.error ? 'error' : 'vulnerable'))">
                            [[ checked.safe ? 'Sûre' : checked.error ? 'Erreur' : 'Vulnérable' ]]
                          </span>
                        </li>
                      </ul>
                    </div>

                    <div v-if="result.osvResult && result.osvResult.vulnerabilities && result.osvResult.vulnerabilities.length > 0">
                      <h6>Vulnérabilités détectées ([[ result.osvResult.vulnCount ]])</h6>
                      <div class="list-group">
                        <div class="list-group-item" v-for="(vuln, vulnIndex) in result.osvResult.vulnerabilities" :key="vulnIndex">
                          <p class="mb-1"><strong>ID :</strong> [[ vuln.id || 'N/A' ]]</p>
                          <p class="mb-1"><strong>Résumé :</strong> [[ vuln.summary || 'N/A' ]]</p>
                          <p class="mb-0"><strong>Details :</strong> [[ vuln.details || 'N/A' ]]</p>
                        </div>
                      </div>
                    </div>

                    <div v-else-if="!result.error && result.currentVersion">
                      <div class="alert alert-success mb-0">
                        <i class="bi bi-check-circle me-2"></i> Aucune vulnérabilité connue détectée pour cette version.
                      </div>
                    </div>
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
        mode: 'single',
        singleForm: {
          packageName: '',
          version: '',
          ecosystem: 'npm'
        },
        libraryList: [],
        configFileName: '',
        results: [],
        isProcessing: false,
        currentProgress: 0,
        totalLibraries: 0
      };
    },
    computed: {
      summary: function() {
        var total = this.results.length;
        var safe = this.results.filter(function(item) { return item.status === 'safe'; }).length;
        var vulnerable = this.results.filter(function(item) { return item.status === 'vulnerable'; }).length;
        var errors = this.results.filter(function(item) { return item.status === 'error'; }).length;
        return {
          total: total,
          safe: safe,
          vulnerable: vulnerable,
          errors: errors
        };
      },
      progressPercent: function() {
        if (!this.totalLibraries) return 0;
        var percent = Math.round((this.currentProgress / this.totalLibraries) * 100);
        return percent > 100 ? 100 : percent;
      }
    },
    methods: {
      setMode: function(mode) {
        this.mode = mode;
        this.results = [];
        this.libraryList = [];
        this.configFileName = '';
      },
      onFileSelected: function(payload) {
        if (!payload.valid) {
          window.showToast('Le fichier doit être un JSON valide.', 'danger', 'Erreur');
          return;
        }
        this.configFileName = payload.file.name;
        this.loadLibraryList(payload.file);
      },
      loadLibraryList: function(file) {
        var reader = new FileReader();
        reader.onload = function(event) {
          try {
            var json = JSON.parse(event.target.result);
            var libraries = this.parseLibraryEntries(json);
            if (!libraries.length) {
              window.showToast('Aucune bibliothèque valide trouvée dans le fichier.', 'warning', 'Avertissement');
              return;
            }
            this.libraryList = libraries;
            window.showToast('Configuration chargée: ' + libraries.length + ' bibliothèque(s)', 'success', 'Succès');
          } catch (error) {
            window.showToast('Impossible de lire le fichier JSON.', 'danger', 'Erreur');
          }
        }.bind(this);
        reader.readAsText(file);
      },
      parseLibraryEntries: function(rawData) {
        var self = this;
        var entries = [];

        var inputList = [];
        if (Array.isArray(rawData)) {
          inputList = rawData;
        } else if (Array.isArray(rawData.libraries)) {
          inputList = rawData.libraries;
        }

        inputList.forEach(function(item) {
          var normalized = self.normalizeLibraryEntry(item);
          if (normalized.packageName) {
            entries.push(normalized);
          }
        });

        return entries;
      },
      normalizeLibraryEntry: function(item) {
        var packageName = '';
        var ecosystem = 'npm';
        var versions = [];

        if (typeof item === 'string') {
          packageName = item.trim();
        } else if (item && typeof item === 'object') {
          packageName = (item.name || item.package || item.packageName || '').toString().trim();
          ecosystem = item.ecosystem || item.ecosystemName || item.ecosystem || 'npm';

          if (Array.isArray(item.versions)) {
            versions = item.versions.map(function(v) { return v.toString().trim(); }).filter(function(v) { return v; });
          } else if (typeof item.versions === 'string') {
            versions = item.versions.split(/[;,\s]+/).map(function(v) { return v.trim(); }).filter(function(v) { return v; });
          }

          if (item.version && typeof item.version === 'string') {
            versions.push(item.version.trim());
          }
        }

        versions = versions.filter(function(value, index, self) {
          return value && self.indexOf(value) === index;
        });

        return {
          label: packageName + (versions.length ? ' (' + versions.join(', ') + ')' : ''),
          packageName: packageName,
          ecosystem: ecosystem || 'npm',
          versions: versions
        };
      },
      searchSingleLibrary: function() {
        var packageName = this.singleForm.packageName.trim();
        var version = this.singleForm.version.trim();
        var ecosystem = this.singleForm.ecosystem;

        if (!packageName || !version) {
          window.showToast('Veuillez saisir le nom du package et la version.', 'warning', 'Attention');
          return;
        }

        this.isProcessing = true;
        this.results = [];

        window.SearchSafeVersionApp.queryOSV(packageName, version, ecosystem)
          .then(function(osvResult) {
            var status = osvResult.error ? 'error' : (osvResult.hasVulnerabilities ? 'vulnerable' : 'safe');
            this.results = [{
              label: packageName + '@' + version,
              packageName: packageName,
              ecosystem: ecosystem,
              currentVersion: version,
              status: status,
              statusLabel: status === 'safe' ? 'Sûre' : status === 'vulnerable' ? 'Vulnérable' : 'Erreur',
              osvResult: osvResult,
              latestSafeVersion: null,
              checkedVersions: [{
                version: version,
                safe: !osvResult.hasVulnerabilities && !osvResult.error,
                error: osvResult.error || null
              }],
              message: osvResult.error ? 'Erreur lors de la requête OSV.' : (osvResult.hasVulnerabilities ? 'Cette version contient des vulnérabilités connues.' : 'Aucune vulnérabilité connue détectée.'),
              error: osvResult.error || null
            }];
          }.bind(this))
          .catch(function(error) {
            this.results = [{
              label: packageName + '@' + version,
              packageName: packageName,
              ecosystem: ecosystem,
              currentVersion: version,
              status: 'error',
              statusLabel: 'Erreur',
              osvResult: null,
              latestSafeVersion: null,
              checkedVersions: [],
              message: 'Erreur interne lors de la recherche.',
              error: error.message || String(error)
            }];
          }.bind(this))
          .finally(function() {
            this.isProcessing = false;
          }.bind(this));
      },
      searchLatestSafeVersionSingle: function() {
        var packageName = this.singleForm.packageName.trim();
        var ecosystem = this.singleForm.ecosystem;

        if (!packageName) {
          window.showToast('Veuillez saisir le nom du package.', 'warning', 'Attention');
          return;
        }

        this.isProcessing = true;
        this.results = [];

        window.SearchSafeVersionApp.findLatestSafeVersion(packageName, ecosystem)
          .then(function(result) {
            var status = result.safeVersion ? 'safe' : 'vulnerable';
            this.results = [{
              label: packageName,
              packageName: packageName,
              ecosystem: ecosystem,
              currentVersion: this.singleForm.version.trim() || null,
              latestSafeVersion: result.safeVersion,
              status: status,
              statusLabel: result.safeVersion ? 'Sûre' : 'Non sûre',
              osvResult: null,
              checkedVersions: result.checkedVersions || [],
              message: result.message || 'Aucune version sûre trouvée.',
              error: result.error || null
            }];
          }.bind(this))
          .catch(function(error) {
            this.results = [{
              label: packageName,
              packageName: packageName,
              ecosystem: ecosystem,
              latestSafeVersion: null,
              status: 'error',
              statusLabel: 'Erreur',
              osvResult: null,
              checkedVersions: [],
              message: 'Erreur interne lors de la recherche de la version sûre.',
              error: error.message || String(error)
            }];
          }.bind(this))
          .finally(function() {
            this.isProcessing = false;
          }.bind(this));
      },
      analyzeBulkLibraries: function() {
        if (!this.libraryList.length) {
          window.showToast('Aucune bibliothèque importée à analyser.', 'warning', 'Attention');
          return;
        }

        this.isProcessing = true;
        this.results = [];
        this.currentProgress = 0;
        this.totalLibraries = this.libraryList.length;

        window.SearchSafeVersionApp.processLibraries(
          this.libraryList,
          function(index, total) {
            this.currentProgress = index + 1;
            this.totalLibraries = total;
          }.bind(this),
          function(results) {
            this.results = results;
            this.isProcessing = false;
            var safeCount = results.filter(function(r) { return r.status === 'safe'; }).length;
            window.showToast('Analyse terminée : ' + safeCount + '/' + results.length + ' bibliothèques sûres.', 'success', 'Succès');
          }.bind(this)
        );
      },
      getBadgeClass: function(status) {
        switch (status) {
          case 'safe': return 'bg-success text-white';
          case 'vulnerable': return 'bg-danger text-white';
          case 'error': return 'bg-secondary text-white';
          default: return 'bg-secondary text-white';
        }
      }
    }
  };
})();

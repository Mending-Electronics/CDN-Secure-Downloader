// DefineLibrariesView.js - Library Configuration Management
(function () {
  window.DefineLibrariesView = {
    name: "DefineLibrariesView",
    data: function() {
      return {
        libraries: [],
        editingIndex: null,
        formData: {
          name: '',
          version: '',
          cdnUrl: '',
          integrity: '',
          type: 'js'
        },
        showForm: false
      };
    },
    methods: {
      openAddForm: function() {
        this.editingIndex = null;
        this.formData = {
          name: '',
          version: '',
          cdnUrl: '',
          integrity: '',
          type: 'js'
        };
        this.showForm = true;
      },
      openEditForm: function(index) {
        this.editingIndex = index;
        this.formData = JSON.parse(JSON.stringify(this.libraries[index]));
        this.showForm = true;
      },
      closeForm: function() {
        this.showForm = false;
        this.editingIndex = null;
        this.formData = {
          name: '',
          version: '',
          cdnUrl: '',
          integrity: '',
          type: 'js'
        };
      },
      saveLibrary: function() {
        if (!this.formData.name || !this.formData.version || !this.formData.cdnUrl) {
          window.showToast('Veuillez remplir tous les champs obligatoires', 'danger', 'Erreur');
          return;
        }

        if (this.editingIndex !== null) {
          this.libraries[this.editingIndex] = JSON.parse(JSON.stringify(this.formData));
          window.showToast('Bibliothèque mise à jour avec succès', 'success', 'Succès');
        } else {
          this.libraries.push(JSON.parse(JSON.stringify(this.formData)));
          window.showToast('Bibliothèque ajoutée avec succès', 'success', 'Succès');
        }

        this.closeForm();
      },
      deleteLibrary: function(index) {
        window.showModal(
          'Confirmer la suppression',
          'Voulez-vous vraiment supprimer cette bibliothèque ?',
          function() {
            this.libraries.splice(index, 1);
            window.showToast('Bibliothèque supprimée', 'success', 'Succès');
          }.bind(this)
        );
      },
      downloadConfig: function() {
        if (this.libraries.length === 0) {
          window.showToast('Aucune bibliothèque à exporter', 'warning', 'Attention');
          return;
        }

        var config = {
          version: '1.0',
          createdAt: new Date().toISOString(),
          libraries: this.libraries
        };

        var now = new Date();
        var year = now.getFullYear();
        var month = String(now.getMonth() + 1).padStart(2, '0');
        var day = String(now.getDate()).padStart(2, '0');
        var hours = String(now.getHours()).padStart(2, '0');
        var minutes = String(now.getMinutes()).padStart(2, '0');
        var seconds = String(now.getSeconds()).padStart(2, '0');
        var timestamp = '_' + year + month + day + '_' + hours + minutes + seconds;

        var blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'cdn-libraries-config' + timestamp + '.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        window.showToast('Configuration téléchargée', 'success', 'Succès');
      },
      importConfig: function(event) {
        var file = event.target.files[0];
        if (!file) return;

        var reader = new FileReader();
        reader.onload = function(e) {
          try {
            var config = JSON.parse(e.target.result);
            if (config.libraries && Array.isArray(config.libraries)) {
              this.libraries = config.libraries;
              window.showToast('Configuration importée avec succès', 'success', 'Succès');
            } else {
              window.showToast('Format de configuration invalide', 'danger', 'Erreur');
            }
          } catch (error) {
            window.showToast('Erreur lors de la lecture du fichier', 'danger', 'Erreur');
          }
        }.bind(this);
        reader.readAsText(file);
        
        event.target.value = '';
      },
      parseCdnTag: function() {
        var tag = this.formData.cdnUrl.trim();
        var integrityMatch = tag.match(/integrity="([^"]+)"/);
        var hrefMatch = tag.match(/(?:href|src)="([^"]+)"/);
        
        if (hrefMatch) {
          this.formData.cdnUrl = hrefMatch[1];
        }
        
        if (integrityMatch) {
          this.formData.integrity = integrityMatch[1];
        }
        
        if (tag.includes('<link')) {
          this.formData.type = 'css';
        } else if (tag.includes('<script')) {
          this.formData.type = 'js';
        }
      }
    },
    template: `

      <NavbarComp></NavbarComp>
      <section class="container my-5 py-5">
        <div class="">
          <div class="row">
            <div class="col-12">
              <div class="d-flex justify-content-between align-items-center mb-4">
                <h2><i class="bi bi-list-check"></i> Définir les Bibliothèques</h2>
                <div>
                  <input 
                    type="file" 
                    ref="fileInput" 
                    @change="importConfig" 
                    accept=".json" 
                    style="display: none"
                  >
                  <button 
                    class="btn btn-outline-secondary me-2" 
                    @click="$refs.fileInput.click()"
                  >
                    <i class="bi bi-upload"></i> Importer JSON
                  </button>
                  <button 
                    class="btn btn-primary" 
                    @click="downloadConfig"
                    :disabled="libraries.length === 0"
                  >
                    <i class="bi bi-download"></i> Exporter JSON
                  </button>
                </div>
              </div>

              <div class="card mb-4">
                <div class="card-header">
                  <button 
                    class="btn btn-success w-100" 
                    @click="openAddForm"
                  >
                    <i class="bi bi-plus-circle"></i> Ajouter une bibliothèque
                  </button>
                </div>
              </div>

              <div v-if="showForm" class="card mb-4 border-primary">
                <div class="card-header bg-primary text-white d-flex justify-content-between align-items-center">
                  <h5 class="mb-0">
                    <i class="bi bi-pencil"></i> 
                    [[ editingIndex !== null ? 'Modifier' : 'Ajouter' ]] une bibliothèque
                  </h5>
                  <button class="btn btn-sm btn-light" @click="closeForm">
                    <i class="bi bi-x"></i>
                  </button>
                </div>
                <div class="card-body">
                  <div class="row g-3">
                    <div class="col-md-6">
                      <label class="form-label">Nom de la bibliothèque *</label>
                      <input 
                        type="text" 
                        class="form-control" 
                        v-model="formData.name" 
                        placeholder="Ex: Bootstrap"
                      >
                    </div>
                    <div class="col-md-6">
                      <label class="form-label">Version *</label>
                      <input 
                        type="text" 
                        class="form-control" 
                        v-model="formData.version" 
                        placeholder="Ex: 5.3.8"
                      >
                    </div>
                    <div class="col-12">
                      <label class="form-label">URL CDN ou balise complète *</label>
                      <textarea 
                        class="form-control" 
                        v-model="formData.cdnUrl" 
                        rows="2"
                        placeholder="https://cdnjs.cloudflare.com/ajax/libs/bootstrap/5.3.8/js/bootstrap.min.js ou collez la balise script/link complète"
                      ></textarea>
                      <button 
                        class="btn btn-sm btn-outline-info mt-2" 
                        @click="parseCdnTag"
                        v-if="formData.cdnUrl.includes('<')"
                      >
                        <i class="bi bi-magic"></i> Extraire URL et intégrité
                      </button>
                    </div>
                    <div class="col-md-6">
                      <label class="form-label">Attribut d'intégrité (SRI)</label>
                      <input 
                        type="text" 
                        class="form-control" 
                        v-model="formData.integrity" 
                        placeholder="sha512-..."
                      >
                    </div>
                    <div class="col-md-6">
                      <label class="form-label">Type</label>
                      <select class="form-select" v-model="formData.type">
                        <option value="js">JavaScript (.js)</option>
                        <option value="css">CSS (.css)</option>
                      </select>
                    </div>
                    <div class="col-12">
                      <button class="btn btn-primary me-2" @click="saveLibrary">
                        <i class="bi bi-check"></i> Enregistrer
                      </button>
                      <button class="btn btn-secondary" @click="closeForm">
                        Annuler
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div v-if="libraries.length === 0" class="alert alert-info">
                <i class="bi bi-info-circle"></i> Aucune bibliothèque définie. Cliquez sur "Ajouter une bibliothèque" pour commencer.
              </div>

              <div v-for="(lib, index) in libraries" :key="index" class="card mb-3">
                <div class="card-body">
                  <div class="row align-items-center">
                    <div class="col-md-8">
                      <h5 class="card-title mb-1">
                        <i :class="lib.type === 'js' ? 'bi bi-filetype-js' : 'bi bi-filetype-css'"></i>
                        [[ lib.name ]] <span class="badge bg-secondary">[[ lib.version ]]</span>
                      </h5>
                      <p class="card-text mb-1 small text-muted">
                        <i class="bi bi-link"></i> [[ lib.cdnUrl ]]
                      </p>
                      <p v-if="lib.integrity" class="card-text mb-0 small">
                        <i class="bi bi-shield-check me-1"></i> 
                        <span class="text-success">Intégrité: [[ lib.integrity.substring(0, 30) ]]...</span>
                      </p>
                    </div>
                    <div class="col-md-4 text-end">
                      <button 
                        class="btn btn-sm btn-outline-primary me-2" 
                        @click="openEditForm(index)"
                      >
                        <i class="bi bi-pencil"></i> Modifier
                      </button>
                      <button 
                        class="btn btn-sm btn-outline-danger" 
                        @click="deleteLibrary(index)"
                      >
                        <i class="bi bi-trash"></i> Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <FooterComp></FooterComp>
    `
  };
})();

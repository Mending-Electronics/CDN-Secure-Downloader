// HomeView.js - CDN Secure Downloader
(function () {
  window.HomeView = {
    name: "HomeView",
    template: `
    
      <NavbarComp></NavbarComp> 
      <section class="container my-5 py-5">
        <div class="">
          <div class="row justify-content-center">
            <div class="col-lg-12">
              <div class="text-center mb-5">
                <h1 class="display-4 fw-bold text-primary mb-3">
                  <i class="bi bi-shield-lock"></i> CDN Secure Downloader
                </h1>
                <p class="lead text-muted">
                  Téléchargez et analysez vos bibliothèques JavaScript/CSS depuis des CDN avec vérification d'intégrité SRI et analyse de sécurité
                </p>
              </div>

              <div class="row g-4 mb-5">
                <div class="col-md-4">
                  <div class="card h-100 border-0 shadow-sm">
                    <div class="card-body text-center p-4">
                      <div class="mb-3">
                        <i class="bi bi-list-check fs-1 text-primary"></i>
                      </div>
                      <h5 class="card-title">Définir les Bibliothèques</h5>
                      <p class="card-text text-muted">
                        Créez une configuration JSON listant toutes vos bibliothèques avec leurs versions et URLs CDN
                      </p>
                      <router-link to="/define-libraries" class="btn btn-primary">
                        <i class="bi bi-arrow-right"></i> Commencer
                      </router-link>
                    </div>
                  </div>
                </div>

                <div class="col-md-4">
                  <div class="card h-100 border-0 shadow-sm">
                    <div class="card-body text-center p-4">
                      <div class="mb-3">
                        <i class="bi bi-download fs-1 text-success"></i>
                      </div>
                      <h5 class="card-title">Télécharger & Analyser</h5>
                      <p class="card-text text-muted">
                        Téléchargez les bibliothèques avec vérification SRI et analysez leur contenu pour détecter les vulnérabilités
                      </p>
                      <router-link to="/downloader" class="btn btn-success">
                        <i class="bi bi-arrow-right"></i> Télécharger
                      </router-link>
                    </div>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="card h-100 border-0 shadow-sm">
                    <div class="card-body text-center p-4">
                      <div class="mb-3">
                        <i class="bi bi-shield-exclamation fs-1 text-info"></i>
                      </div>
                      <h5 class="card-title">Rechercher Versions Sûres</h5>
                      <p class="card-text text-muted">
                        Utilisez OSV pour analyser une bibliothèque ou une liste de dépendances et trouver la version la plus sûre à utiliser.
                      </p>
                      <router-link to="/osv-search" class="btn btn-info">
                        <i class="bi bi-arrow-right"></i> Lancer OSV
                      </router-link>
                    </div>
                  </div>
                </div>

                <div class="col-md-6 card-body d-flex justify-content-center mt-5">
                  <ul class="list-unstyled mb-0">
                    <li class="mb-3">
                      <i class="bi bi-check-circle-fill text-success me-2"></i>
                      <strong>Vérification SRI (Subresource Integrity)</strong> - Validation du hash SHA-256/384/512
                    </li>
                    <li class="mb-3">
                      <i class="bi bi-check-circle-fill text-success me-2"></i>
                      <strong>Analyse de sécurité</strong> - Détection des imports, exports, modules et éléments vulnérables
                    </li>
                    <li class="mb-3">
                      <i class="bi bi-check-circle-fill text-success me-2"></i>
                      <strong>Classification de risque</strong> - Faible, Modéré, Danger selon le contenu
                    </li>
                    <li class="mb-3">
                      <i class="bi bi-check-circle-fill text-success me-2"></i>
                      <strong>Tracabilité</strong> - Injection de métadonnées dans les fichiers téléchargés
                    </li>
                    <li class="mb-3">
                      <i class="bi bi-check-circle-fill text-success me-2"></i>
                      <strong>Configuration JSON</strong> - Gestion facile de vos bibliothèques
                    </li>
                    <li>
                      <i class="bi bi-check-circle-fill text-success me-2"></i>
                      <strong>Reporting détaillé</strong> - Accordéons Bootstrap pour les résultats d'analyse
                    </li>
                  </ul>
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

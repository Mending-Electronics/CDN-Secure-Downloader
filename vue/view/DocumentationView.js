// DocumentationView.js
(function () {
  window.DocumentationView = {
    name: "DocumentationView",
    data: function() {
      return {
        activeTab: 'overview'
      };
    },
    methods: {
      setActiveTab: function(tab) {
        this.activeTab = tab;
      }
    },
    template: `

      <NavbarComp></NavbarComp>
      <section class="container my-5 py-5">
        <div class="row">
          <div class="col-12">
            <h1 class="mb-4">
              <i class="bi bi-shield-lock"></i> Sécurité des Dépendances JavaScript
            </h1>
            <p class="lead mb-5">
              Guide comparatif des stratégies de gestion des dépendances JavaScript : Node.js, Deno, CDN et CDN téléchargés de manière sécurisé pour utilisation en local
            </p>

            <!-- Navigation Tabs -->
            <ul class="nav nav-tabs mb-4" role="tablist">
              <li class="nav-item">
                <a class="nav-link" :class="{ active: activeTab === 'overview' }" href="#" @click.prevent="setActiveTab('overview')">
                  <i class="bi bi-eye"></i> Vue d'ensemble
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link" :class="{ active: activeTab === 'comparison' }" href="#" @click.prevent="setActiveTab('comparison')">
                  <i class="bi bi-table"></i> Comparatif
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link" :class="{ active: activeTab === 'nodejs' }" href="#" @click.prevent="setActiveTab('nodejs')">
                  <i class="bi bi-file-code"></i> Node.js / Bundlers
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link" :class="{ active: activeTab === 'deno' }" href="#" @click.prevent="setActiveTab('deno')">
                  <i class="bi bi-box-seam"></i> Deno
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link" :class="{ active: activeTab === 'cdn' }" href="#" @click.prevent="setActiveTab('cdn')">
                  <i class="bi bi-cloud"></i> CDN
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link" :class="{ active: activeTab === 'secure-cdn' }" href="#" @click.prevent="setActiveTab('secure-cdn')">
                  <i class="bi bi-shield-check"></i> CDN Téléchargés pour utilisation en Local
                </a>
              </li>
            </ul>

            <!-- Overview Tab -->
            <div v-if="activeTab === 'overview'" class="tab-content">
              <div class="row g-4">
                <div class="col-md-6">
                  <div class="card h-100 border-primary">
                    <div class="card-header bg-primary text-white">
                      <h5 class="mb-0"><i class="bi bi-exclamation-triangle"></i> Pourquoi cette documentation ?</h5>
                    </div>
                    <div class="card-body">
                      <p>La gestion des dépendances JavaScript est un enjeu critique de sécurité. Chaque approche présente ses avantages et risques :</p>
                      <ul>
                        <li><strong>Attaques Supply Chain :</strong> Compromission de packages npm malveillants</li>
                        <li><strong>Vulnérabilités :</strong> Dépendances avec failles de sécurité connues</li>
                        <li><strong>Intégrité :</strong> Modification non autorisée du code en transit</li>
                        <li><strong>Performance :</strong> Impact sur le temps de chargement</li>
                        <li><strong>Conformité :</strong> Respect des politiques de sécurité</li>
                      </ul>
                    </div>
                  </div>
                </div>
                <div class="col-md-6">
                  <div class="card h-100 border-success">
                    <div class="card-header bg-success text-white">
                      <h5 class="mb-0"><i class="bi bi-lightbulb"></i> Recommandation</h5>
                    </div>
                    <div class="card-body">
                      <p>Pour un maximum de sécurité :</p>
                      <ol>
                        <li>Utiliser <strong>Node.js + npm</strong> pour le développement avec verrouillage des versions</li>
                        <li>Implémenter <strong>Deno</strong> pour les dépendances critiques avec sandboxing</li>
                        <li>Télécharger et vérifier les <strong>CDN localement</strong> avec SRI</li>
                        <li>Auditer régulièrement les dépendances avec des outils comme npm audit</li>
                        <li>Utiliser des registres privés pour les projets sensibles</li>
                      </ol>
                    </div>
                  </div>
                </div>
              </div>

              <div class="card mt-4">
                <div class="card-header">
                  <h5 class="mb-0"><i class="bi bi-info-circle"></i> Concepts Clés</h5>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div class="col-md-4 mb-3">
                      <h6><i class="bi bi-link"></i> Subresource Integrity (SRI)</h6>
                      <p class="small text-muted">Mécanisme permettant aux navigateurs de vérifier que le fichier récupéré correspond au hash attendu, garantissant qu'il n'a pas été modifié.</p>
                    </div>
                    <div class="col-md-4 mb-3">
                      <h6><i class="bi bi-shield"></i> Supply Chain Security</h6>
                      <p class="small text-muted">Ensemble de pratiques pour sécuriser la chaîne d'approvisionnement logicielle, de la publication à l'utilisation des dépendances.</p>
                    </div>
                    <div class="col-md-4 mb-3">
                      <h6><i class="bi bi-box"></i> Sandboxing</h6>
                      <p class="small text-muted">Technique d'isolation qui limite les droits d'accès d'un programme, comme le fait Deno par défaut avec ses dépendances.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Comparison Tab -->
            <div v-if="activeTab === 'comparison'" class="tab-content">
              <div class="card mb-4">
                <div class="card-header">
                  <h5 class="mb-0"><i class="bi bi-table"></i> Matrice de Comparaison</h5>
                </div>
                <div class="card-body table-responsive">
                  <table class="table table-bordered table-hover">
                    <thead class="table-dark">
                      <tr>
                        <th>Critère</th>
                        <th>Node.js / npm</th>
                        <th>Deno</th>
                        <th>CDN Public</th>
                        <th>CDN Sécurisé Local</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td><strong>Taille projet (Mo)</strong></td>
                        <td><span class="badge bg-warning text-white">Élevée</span> (node_modules)</td>
                        <td><span class="badge bg-success text-white">Faible</span> (cache global)</td>
                        <td><span class="badge bg-success text-white">Nulle</span> (pas de téléchargement)</td>
                        <td><span class="badge bg-warning text-white">Moyenne</span> (fichiers locaux)</td>
                      </tr>
                      <tr>
                        <td><strong>Mutualisation dépendances</strong></td>
                        <td><span class="badge bg-danger text-white">Non</span> (node_modules par projet)</td>
                        <td><span class="badge bg-success text-white">Oui</span> (cache global)</td>
                        <td><span class="badge bg-success text-white">Oui</span> (cache navigateur)</td>
                        <td><span class="badge bg-danger text-white">Non</span> (fichiers dupliqués)</td>
                      </tr>
                      <tr>
                        <td><strong>Transpilation TypeScript</strong></td>
                        <td><span class="badge bg-warning text-white">Babel requis</span> (dépendances externes)</td>
                        <td><span class="badge bg-success text-white">Native</span> (intégré au runtime)</td>
                        <td><span class="badge bg-success text-white">N/A</span> (navigateur)</td>
                        <td><span class="badge bg-success text-white">N/A</span> (navigateur)</td>
                      </tr>
                      <tr>
                        <td><strong>Risque chaîne d'approvisionnement</strong></td>
                        <td><span class="badge bg-danger text-white">Élevé</span> (npm registry + transpilers)</td>
                        <td><span class="badge bg-warning text-white">Moyen</span> (URL directes)</td>
                        <td><span class="badge bg-danger text-white">Élevé</span> (CDN tiers)</td>
                        <td><span class="badge bg-success text-white">Faible</span> (vérification SRI)</td>
                      </tr>
                      <tr>
                        <td><strong>Droits lecture/écriture</strong></td>
                        <td><span class="badge bg-warning text-white">Illimités</span> (accès système)</td>
                        <td><span class="badge bg-success text-white">Restreints</span> (permissions explicites)</td>
                        <td><span class="badge bg-success text-white">Aucun</span> (navigateur sandbox)</td>
                        <td><span class="badge bg-success text-white">Aucun</span> (navigateur sandbox)</td>
                      </tr>
                      <tr>
                        <td><strong>VM node-module sécurisé</strong></td>
                        <td><span class="badge bg-danger text-white">Non</span> (accès système)</td>
                        <td><span class="badge bg-success text-white">Oui</span> (sandbox natif)</td>
                        <td><span class="badge bg-success text-white">N/A</span> (pas de VM)</td>
                        <td><span class="badge bg-success text-white">N/A</span> (pas de VM)</td>
                      </tr>
                      <tr>
                        <td><strong>Risque vulnérabilité navigateur</strong></td>
                        <td><span class="badge bg-success text-white">N/A</span> (côté serveur)</td>
                        <td><span class="badge bg-success text-white">N/A</span> (côté serveur)</td>
                        <td><span class="badge bg-danger text-white">Élevé</span> (code exécuté)</td>
                        <td><span class="badge bg-warning text-white">Moyen</span> (code analysé)</td>
                      </tr>
                      <tr>
                        <td><strong>Temps de chargement initial</strong></td>
                        <td><span class="badge bg-warning text-white">Long</span> (installation)</td>
                        <td><span class="badge bg-warning text-white">Long</span> (téléchargement)</td>
                        <td><span class="badge bg-success text-white">Rapide</span> (cache CDN)</td>
                        <td><span class="badge bg-warning text-white">Moyen</span> (téléchargement local)</td>
                      </tr>
                      <tr>
                        <td><strong>Mise à jour dépendances</strong></td>
                        <td><span class="badge bg-success text-white">Facile</span> (npm update)</td>
                        <td><span class="badge bg-success text-white">Facile</span> (cache auto)</td>
                        <td><span class="badge bg-success text-white">Automatique</span> (CDN)</td>
                        <td><span class="badge bg-danger text-white">Manuelle</span> (re-téléchargement)</td>
                      </tr>
                      <tr>
                        <td><strong>Offline capability</strong></td>
                        <td><span class="badge bg-success text-white">Oui</span> (local)</td>
                        <td><span class="badge bg-success text-white">Oui</span> (cache)</td>
                        <td><span class="badge bg-danger text-white">Non</span> (nécessite internet)</td>
                        <td><span class="badge bg-success text-white">Oui</span> (fichiers locaux)</td>
                      </tr>
                      <tr>
                        <td><strong>Vérification intégrité</strong></td>
                        <td><span class="badge bg-warning text-white">Partielle</span> (package-lock)</td>
                        <td><span class="badge bg-success text-white">Oui</span> (hash lock)</td>
                        <td><span class="badge bg-danger text-white">Non</span> (par défaut)</td>
                        <td><span class="badge bg-success text-white">Oui</span> (SRI obligatoire)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div class="row g-4">
                <div class="col-md-4">
                  <div class="card h-100">
                    <div class="card-header bg-dark text-white">
                      <h6 class="mb-0"><i class="bi bi-server"></i> Node.js / npm</h6>
                    </div>
                    <div class="card-body">
                      <p class="small">Standard de l'industrie pour le backend et le bundling frontend.</p>
                      <div class="alert alert-warning small">
                        <strong>Points d'attention :</strong>
                        <ul class="mb-0">
                          <li>node_modules volumineux</li>
                          <li>Attaques supply chain fréquentes</li>
                          <li>Permissions système illimitées</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="card h-100">
                    <div class="card-header bg-info text-white">
                      <h6 class="mb-0"><i class="bi bi-box-seam"></i> Deno</h6>
                    </div>
                    <div class="card-body">
                      <p class="small">Runtime moderne avec sécurité par défaut et sandboxing.</p>
                      <div class="alert alert-info small">
                        <strong>Avantages :</strong>
                        <ul class="mb-0">
                          <li>Permissions explicites</li>
                          <li>Cache global intelligent</li>
                          <li>TypeScript natif</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
                <div class="col-md-4">
                  <div class="card h-100">
                    <div class="card-header bg-primary text-white">
                      <h6 class="mb-0"><i class="bi bi-shield-check"></i> CDN Sécurisé</h6>
                    </div>
                    <div class="card-body">
                      <p class="small">Approche hybride avec téléchargement et vérification locale.</p>
                      <div class="alert alert-success small">
                        <strong>Recommandé pour :</strong>
                        <ul class="mb-0">
                          <li>Applications critiques</li>
                          <li>Environnements offline</li>
                          <li>Audit de sécurité</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Node.js Tab -->
            <div v-if="activeTab === 'nodejs'" class="tab-content">
              <div class="card mb-4">
                <div class="card-header bg-dark text-white">
                  <h5 class="mb-0"><i class="bi bi-file-code"></i> Node.js et Bundlers (Webpack, Vite, etc.)</h5>
                </div>
                <div class="card-body">
                  <p>Node.js avec npm est l'approche traditionnelle pour gérer les dépendances JavaScript. Les bundlers comme Webpack ou Vite regroupent ces dépendances pour le navigateur.</p>

                  <h6 class="mt-4">Architecture</h6>
                  <div class="bg-light p-3 rounded mb-3">
                    <pre class="mb-0"><code>project/
├── package.json
├── package-lock.json
├── node_modules/
│   ├── react/
│   ├── lodash/
│   └── ...
└── src/
    └── index.js</code></pre>
                  </div>

                  <h6 class="mt-4">Avantages</h6>
                  <ul>
                    <li><strong>Écosystème mature :</strong> Plus de 2 millions de packages sur npm</li>
                    <li><strong>Outils robustes :</strong> Webpack, Vite, Rollup, etc.</li>
                    <li><strong>Tree-shaking :</strong> Élimination du code mort</li>
                    <li><strong>Hot Module Replacement :</strong> Développement rapide</li>
                    <li><strong>Version locking :</strong> package-lock.json garantit la reproductibilité</li>
                  </ul>

                  <h6 class="mt-4">Risques de Sécurité</h6>
                  <div class="alert alert-danger">
                    <strong>Supply Chain Attacks</strong>
                    <p class="mb-0">Les packages npm peuvent être compromis. Exemples récents :</p>
                    <ul class="mb-0">
                      <li><code class="badge bg-white text-danger me-2">event-stream</code> (2018) - vol de wallets crypto</li>
                      <li><code class="badge bg-white text-danger me-2">ua-parser-js</code> (2021) - malware crypto-miner</li>
                      <li><code class="badge bg-white text-danger me-2">colors</code> & <code class="badge bg-white text-danger me-2">faker</code> (2022) - sabotage protestataire</li>
                    </ul>
                  </div>

                  <div class="alert alert-warning">
                    <strong>Dépendances en Cascade et Transpilation</strong>
                    <p class="mb-0">Node.js ne prend pas en charge la transpilation TypeScript ou autre langage par défaut. Lors de la création d'un projet avec Webpack, Vite ou autres, cela entraîne :</p>
                    <ul class="mb-0">
                      <li><strong>Transpilers requis :</strong> Babel ou similaires pour TypeScript/JSX</li>
                      <li><strong>Linter nécessaire :</strong> ESLint avec colorisation syntaxique des erreurs</li>
                      <li><strong>Bibliothèques de colorisation :</strong> Import de librairies syntax-highlighting supplémentaires</li>
                      <li><strong>Import en cascade :</strong> Chaque dépendance peut en importer d'autres, difficilement maîtrisable</li>
                      <li><strong>Vision limitée :</strong> Difficile d'avoir une vision omnisciente sur toutes les dépendances</li>
                      <li><strong>Accès total :</strong> Toutes ces dépendances ont un accès illimité en lecture/écriture sur la machine et le réseau</li>
                    </ul>
                  </div>

                  <div class="alert alert-warning">
                    <strong>Non-Mutualisation des Dépendances</strong>
                    <p class="mb-0">Chaque projet embarque son propre <code>node_modules</code> :</p>
                    <ul class="mb-0">
                      <li><strong>Redondance :</strong> La même bibliothèque peut être présente dans plusieurs projets</li>
                      <li><strong>Espace disque :</strong> Consommation importante avec plusieurs projets</li>
                      <li><strong>Non-centralisé :</strong> Pas de gestion centralisée des versions</li>
                      <li><strong>Mises à jour :</strong> Chaque projet doit mettre à jour ses dépendances indépendamment</li>
                    </ul>
                  </div>

                  <h6 class="mt-4">Bonnes Pratiques</h6>
                  <div class="row">
                    <div class="col-md-6">
                      <div class="card border-success">
                        <div class="card-body">
                          <h6 class="card-title"><i class="bi bi-check-circle text-success"></i> À faire</h6>
                          <ul class="small mb-0">
                            <li>Utiliser <code>npm audit</code> régulièrement</li>
                            <li>Verrouiller les versions avec package-lock.json</li>
                            <li>Utiliser des registres privés pour les projets sensibles</li>
                            <li>Activer les dépendances optionnelles (<code>--save-optional</code>)</li>
                            <li>Revue des dépendances directes et indirectes</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                    <div class="col-md-6">
                      <div class="card border-danger">
                        <div class="card-body">
                          <h6 class="card-title"><i class="bi bi-x-circle text-danger"></i> À éviter</h6>
                          <ul class="small mb-0">
                            <li>Installer des packages sans vérification</li>
                            <li>Utiliser des packages avec peu de téléchargements</li>
                            <li>Négliger les vulnérabilités connues</li>
                            <li>Utiliser <code>npm install</code> avec des versions flottantes</li>
                            <li>Ignorer les alertes de sécurité</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Deno Tab -->
            <div v-if="activeTab === 'deno'" class="tab-content">
              <div class="card mb-4">
                <div class="card-header bg-info text-white">
                  <h5 class="mb-0"><i class="bi bi-box-seam"></i> Deno - Runtime Sécurisé par Défaut</h5>
                </div>
                <div class="card-body">
                  <p>Deno est un runtime JavaScript/TypeScript moderne qui apprend des erreurs de Node.js. Il privilégie la sécurité, la performance et la simplicité.</p>

                  <h6 class="mt-4">Architecture</h6>
                  <div class="bg-light p-3 rounded mb-3">
                    <pre class="mb-0"><code>import { serve } from "https://deno.land/std/http/server.ts";

serve({ port: 8000 }, async (req) => {
  await req.respond({ body: "Hello Deno!" });
});</code></pre>
                  </div>

                  <h6 class="mt-4">Principales Différences avec Node.js</h6>
                  <table class="table table-bordered">
                    <thead>
                      <tr>
                        <th>Caractéristique</th>
                        <th>Node.js</th>
                        <th>Deno</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Permissions par défaut</td>
                        <td>Accès système complet</td>
                        <td>Aucun accès (sandbox)</td>
                      </tr>
                      <tr>
                        <td>Gestion des modules</td>
                        <td>npm + node_modules</td>
                        <td>URLs directes + cache global</td>
                      </tr>
                      <tr>
                        <td>TypeScript</td>
                        <td>Requiert compilation</td>
                        <td>Natif (first-class)</td>
                      </tr>
                      <tr>
                        <td>API standard</td>
                        <td>Fragmentée</td>
                        <td>Unifiée (Deno.std)</td>
                      </tr>
                      <tr>
                        <td>ES Modules</td>
                        <td>Partial support</td>
                        <td>Support natif uniquement</td>
                      </tr>
                    </tbody>
                  </table>

                  <h6 class="mt-4">Transpilation TypeScript Native</h6>
                  <div class="alert alert-success">
                    <strong>Avantage majeur par rapport à Node.js</strong>
                    <p class="mb-0">Deno prend directement en charge la transpilation TypeScript :</p>
                    <ul class="mb-0">
                      <li><strong>Pas de Babel requis :</strong> TypeScript est compilé nativement par Deno</li>
                      <li><strong>Pas de dépendances supplémentaires :</strong> Évite les bibliothèques de transpilation externes</li>
                      <li><strong>Réduction de la surface d'attaque :</strong> Moins de dépendances = moins de risques supply chain</li>
                      <li><strong>Performance :</strong> Compilation optimisée intégrée au runtime</li>
                      <li><strong>First-class citizen :</strong> TypeScript est traité comme un langage natif</li>
                    </ul>
                  </div>

                  <h6 class="mt-4">Mutualisation des Dépendances</h6>
                  <div class="alert alert-success">
                    <strong>Cache Global Centralisé</strong>
                    <p class="mb-0">Contrairement à Node.js, Deno regroupe toutes les dépendances dans un cache global mutualisé :</p>
                    <ul class="mb-0">
                      <li><strong>Cache unique :</strong> Toutes les dépendances sont stockées dans <code>~/.deno/cache</code></li>
                      <li><strong>Pas de duplication :</strong> La même bibliothèque n'est téléchargée qu'une seule fois</li>
                      <li><strong>Partage entre projets :</strong> Chaque projet pioche dans le cache commun</li>
                      <li><strong>Espace disque optimisé :</strong> Consommation minimale avec plusieurs projets</li>
                      <li><strong>Gestion centralisée :</strong> Les versions sont gérées globalement via deno.lock</li>
                    </ul>
                  </div>

                  <h6 class="mt-4">Contrôle Granulaire des Permissions</h6>
                  <div class="alert alert-info">
                    <strong>Autorisations Spécifiques par Bibliothèque</strong>
                    <p class="mb-0">Deno permet de définir des droits précis pour chaque dépendance :</p>
                    <ul class="mb-0">
                      <li><strong>Lecture seule :</strong> <code>--allow-read=/path/specific</code> pour accès limité</li>
                      <li><strong>Écriture contrôlée :</strong> <code>--allow-write=/tmp</code> pour écriture restreinte</li>
                      <li><strong>Réseau filtré :</strong> <code>--allow-net=deno.land</code> pour domaines spécifiques</li>
                      <li><strong>Dénégation explicite :</strong> <code>--deny-write</code> pour interdire l'écriture</li>
                      <li><strong>Contrôle total :</strong> Vision claire des autorisations de chaque dépendance</li>
                      <li><strong>Audit trail :</strong> Toutes les permissions sont tracées et auditables</li>
                    </ul>
                  </div>

                  <h6 class="mt-4">Système de Permissions</h6>
                  <div class="alert alert-info">
                    <p class="mb-2"><strong>Exemples de flags de permissions :</strong></p>
                    <code class="d-block mb-2">deno run --allow-net --allow-read script.ts</code>
                    <code class="d-block mb-2">deno run --allow-net=deno.land script.ts</code>
                    <code class="d-block">deno run --deny-write script.ts</code>
                  </div>

                  <h6 class="mt-4">Avantages de Sécurité</h6>
                  <ul>
                    <li><strong>Sandboxing natif :</strong> Aucun accès système sans permission explicite</li>
                    <li><strong>URLs directes :</strong> Pas de registry centralisée vulnérable</li>
                    <li><strong>Lock files :</strong> <code>deno.lock</code> garantit l'intégrité des dépendances</li>
                    <li><strong>Audit trail :</strong> Toutes les permissions sont tracées</li>
                    <li><strong>Isolation :</strong> Chaque script s'exécute dans son propre contexte</li>
                  </ul>

                  <h6 class="mt-4">Cas d'Usage Recommandés</h6>
                  <div class="row">
                    <div class="col-md-6">
                      <div class="card border-success">
                        <div class="card-body">
                          <h6 class="card-title"><i class="bi bi-check-circle text-success"></i> Idéal pour</h6>
                          <ul class="small mb-0">
                            <li>Applications côté serveur critiques</li>
                            <li>Scripts d'automatisation système</li>
                            <li>Microservices avec isolation stricte</li>
                            <li>Projets TypeScript purs</li>
                            <li>Environnements multi-tenant</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                    <div class="col-md-6">
                      <div class="card border-warning">
                        <div class="card-body">
                          <h6 class="card-title"><i class="bi bi-exclamation-triangle text-warning"></i> Limitations</h6>
                          <ul class="small mb-0">
                            <li>Écosystème plus réduit que npm</li>
                            <li>Compatibilité limitée avec packages npm</li>
                            <li>Courbe d'apprentissage différente</li>
                            <li>Outils de débogage moins matures</li>
                            <li>Support d'entreprise limité</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- CDN Tab -->
            <div v-if="activeTab === 'cdn'" class="tab-content">
              <div class="card mb-4">
                <div class="card-header bg-primary text-white">
                  <h5 class="mb-0"><i class="bi bi-cloud"></i> CDN Public (Content Delivery Network)</h5>
                </div>
                <div class="card-body">
                  <p>Les CDN publics comme cdnjs, jsDelivr ou unpkg permettent de charger des bibliothèques directement depuis des serveurs distribués mondialement.</p>

                  <h6 class="mt-4">Exemple d'Utilisation</h6>
                  <div class="bg-light p-3 rounded mb-3">
                    <pre class="mb-0"><code>&lt;!-- Sans SRI (Dangereux) --&gt;
&lt;script src="https://cdnjs.cloudflare.com/ajax/libs/vue/3.0.0/vue.global.js"&gt;&lt;/script&gt;

&lt;!-- Avec SRI (Recommandé) --&gt;
&lt;script src="https://cdnjs.cloudflare.com/ajax/libs/vue/3.0.0/vue.global.js"
        integrity="sha512-..."
        crossorigin="anonymous"&gt;&lt;/script&gt;</code></pre>
                  </div>

                  <h6 class="mt-4">Avantages</h6>
                  <ul>
                    <li><strong>Performance :</strong> Serveurs distribués mondialement</li>
                    <li><strong>Cache navigateur :</strong> Les bibliothèques populaires sont souvent déjà en cache</li>
                    <li><strong>Simplicité :</strong> Pas d'installation ni de bundling nécessaire</li>
                    <li><strong>Mise à jour automatique :</strong> Dernières versions disponibles</li>
                    <li><strong>Bande passante :</strong> Réduite pour votre serveur</li>
                  </ul>

                  <h6 class="mt-4">Risques Majeurs</h6>
                  <div class="alert alert-danger">
                    <strong>1. Attaques Supply Chain CDN</strong>
                    <p class="mb-0">Si le CDN est compromis, tous les sites utilisant ces bibliothèques sont affectés.</p>
                  </div>
                  <div class="alert alert-danger">
                    <strong>2. Absence de Vérification par Défaut</strong>
                    <p class="mb-0">Sans SRI, le navigateur ne peut pas détecter si le fichier a été modifié.</p>
                  </div>
                  <div class="alert alert-danger">
                    <strong>3. Dépendance à Internet</strong>
                    <p class="mb-0">L'application ne fonctionne pas offline si les bibliothèques ne sont pas en cache.</p>
                  </div>
                  <div class="alert alert-danger">
                    <strong>4. Vulnérabilités dans le Navigateur</strong>
                    <p class="mb-0">Le code s'exécute directement dans le contexte du navigateur de l'utilisateur.</p>
                  </div>

                  <h6 class="mt-4">Incidents Réels</h6>
                  <div class="card border-warning mb-3">
                    <div class="card-body">
                      <h6 class="card-title"><i class="bi bi-exclamation-triangle"></i> Great Suspender (2022)</h6>
                      <p class="small mb-0">L'extension Chrome populaire a été compromise via son CDN, affectant des millions d'utilisateurs.</p>
                    </div>
                  </div>

                  <h6 class="mt-4">Bonnes Pratiques CDN</h6>
                  <div class="row">
                    <div class="col-md-6">
                      <div class="card border-success">
                        <div class="card-body">
                          <h6 class="card-title"><i class="bi bi-check-circle text-success"></i> Toujours utiliser SRI</h6>
                          <p class="small mb-0">L'attribut <code>integrity</code> avec le hash SHA-512 garantit que le fichier n'a pas été modifié.</p>
                        </div>
                      </div>
                    </div>
                    <div class="col-md-6">
                      <div class="card border-success">
                        <div class="card-body">
                          <h6 class="card-title"><i class="bi bi-check-circle text-success"></i> Spécifier crossorigin</h6>
                          <p class="small mb-0">L'attribut <code>crossorigin="anonymous"</code> active les vérifications CORS pour SRI.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Secure CDN Tab -->
            <div v-if="activeTab === 'secure-cdn'" class="tab-content">
              <div class="card mb-4">
                <div class="card-header bg-success text-white">
                  <h5 class="mb-0"><i class="bi bi-shield-check"></i> CDN Sécurisé en Local</h5>
                </div>
                <div class="card-body">
                  <p>Cette approche hybride combine les avantages du CDN (simplicité, performance) avec la sécurité du téléchargement local et de la vérification SRI.</p>

                  <h6 class="mt-4">Workflow</h6>
                  <div class="bg-light p-3 rounded mb-3">
                    <pre class="mb-0"><code>1. Définir les bibliothèques dans un fichier de configuration JSON
2. Télécharger les fichiers depuis le CDN avec vérification SRI
3. Analyser le contenu pour détecter les vulnérabilités
4. Injecter des métadonnées de traçabilité dans les fichiers
5. Stocker localement les fichiers vérifiés
6. Utiliser les fichiers locaux dans l'application</code></pre>
                  </div>

                  <h6 class="mt-4">Architecture</h6>
                  <div class="bg-light p-3 rounded mb-3">
                    <pre class="mb-0"><code>project/
├── config/
│   └── libraries.json          # Configuration des bibliothèques
├── lib/                         # Fichiers téléchargés et vérifiés
│   ├── vue.global.js
│   ├── bootstrap.bundle.js
│   └── ...
└── src/
    └── index.html               # Utilise les fichiers locaux</code></pre>
                  </div>

                  <h6 class="mt-4">Avantages</h6>
                  <ul>
                    <li><strong>Vérification SRI :</strong> Chaque fichier est vérifié avant stockage</li>
                    <li><strong>Analyse de sécurité :</strong> Détection de patterns dangereux (eval, innerHTML, etc.)</li>
                    <li><strong>Traçabilité :</strong> Métadonnées injectées (source, version, date, hash)</li>
                    <li><strong>Offline capability :</strong> Fichiers disponibles sans internet</li>
                    <li><strong>Contrôle total :</strong> Vous décidez quand mettre à jour</li>
                    <li><strong>Audit :</strong> Historique des téléchargements et analyses</li>
                  </ul>

                  <h6 class="mt-4">Métadonnées Injectées</h6>
                  <div class="bg-light p-3 rounded mb-3">
                    <pre class="mb-0"><code>/*
 * Nom du fichier: vue.global.js
 * Source: https://cdnjs.cloudflare.com/ajax/libs/vue/3.0.0/vue.global.js
 * Version: 3.0.0
 * Date de téléchargement: 20250604 230000
 * HASH/SRI: sha512-...
 * Contrôle HASH/SRI: OK
 * Résultat du scan cyber:
 *   - Imports: 0
 *   - Exports: 12
 *   - Modules: 0
 *   - Vulnérabilités détectées: 0
 * Classe de risque: FAIBLE
 */</code></pre>
                  </div>

                  <h6 class="mt-4">Détection des Vulnérabilités</h6>
                  <div class="row">
                    <div class="col-md-6">
                      <div class="card border-danger">
                        <div class="card-body">
                          <h6 class="card-title"><i class="bi bi-exclamation-triangle text-danger"></i> Patterns Dangereux</h6>
                          <ul class="small mb-0">
                            <li><code>eval()</code> - Exécution de code arbitraire</li>
                            <li><code>innerHTML</code> - Risque XSS</li>
                            <li><code>document.write()</code> - Pratique obsolète</li>
                            <li><code>Function()</code> - Création dynamique</li>
                            <li><code>expression()</code> (CSS) - Vulnérabilité IE</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                    <div class="col-md-6">
                      <div class="card border-info">
                        <div class="card-body">
                          <h6 class="card-title"><i class="bi bi-info-circle text-info"></i> Classification des Risques</h6>
                          <ul class="small mb-0">
                            <li><strong>DANGER :</strong> eval, Function(), expression()</li>
                            <li><strong>MODÉRÉ :</strong> innerHTML, document.write</li>
                            <li><strong>FAIBLE :</strong> setTimeout, setInterval</li>
                            <li><strong>INFO :</strong> Imports, exports détectés</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>

                  <h6 class="mt-4">Cas d'Usage Recommandés</h6>
                  <div class="row">
                    <div class="col-md-4">
                      <div class="card border-success">
                        <div class="card-body">
                          <h6 class="card-title"><i class="bi bi-building"></i> Entreprises</h6>
                          <p class="small mb-0">Applications internes avec exigences de sécurité strictes.</p>
                        </div>
                      </div>
                    </div>
                    <div class="col-md-4">
                      <div class="card border-success">
                        <div class="card-body">
                          <h6 class="card-title"><i class="bi bi-wifi"></i> Offline</h6>
                          <p class="small mb-0">Applications devant fonctionner sans connexion internet.</p>
                        </div>
                      </div>
                    </div>
                    <div class="col-md-4">
                      <div class="card border-success">
                        <div class="card-body">
                          <h6 class="card-title"><i class="bi bi-shield"></i> Réglementé</h6>
                          <p class="small mb-0">Secteurs avec conformité (banque, santé, gouvernement).</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <h6 class="mt-4">Stratégie Hybride Recommandée</h6>
                  <div class="alert alert-success">
                    <strong>Approche optimale :</strong>
                    <ul class="mb-0">
                      <li>Utiliser <strong>Node.js + npm</strong> pour le développement</li>
                      <li>Implémenter <strong>Deno</strong> pour les services critiques avec sandboxing</li>
                      <li>Télécharger et vérifier les <strong>CDN localement</strong> pour la production</li>
                      <li>Auditer régulièrement avec des outils comme Snyk ou npm audit</li>
                      <li>Maintenir un registre privé pour les packages sensibles</li>
                    </ul>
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
  };})();

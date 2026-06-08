
// app.js (ES5 style) - Application Vue générique
(function () {
  console.log('Initializing generic Vue app...');
  
  var app = Vue.createApp({
    template: `
      <div>
      <!-- <Navbar v-if="showNavbar"></Navbar> // inject globaly this component in all views -->
      <!-- <Navbar v-if="showNavbar"></Navbar> -->
        <div class="container-fluid">
          <router-view></router-view>
        </div>
        <!-- <FooterComp></FooterComp> // inject globaly this component in all views -->
        <!-- <FooterComp></FooterComp> -->

        <ModaleComp v-if="modale.visible"
          :title="modale.title"
          :visible="modale.visible"
          @close="closeModale"
          @confirm="confirmModale">
          <div v-html="modale.content"></div>
        </ModaleComp>

        <OffCanvasComp v-if="offcanvas.visible"
          :title="offcanvas.title"
          :visible="offcanvas.visible"
          @close="closeOffCanvas">
          <div v-html="offcanvas.content"></div>
        </OffCanvasComp>
        
        <div id="toast-container">
          <ToastComp v-for="(toast, index) in toasts"
            :key="toast.id"
            :title="toast.title"
            :message="toast.message"
            :type="toast.type"
            :duration="toast.duration"
            :index="index"
            :stacked="true">
          </ToastComp>
        </div>

      </div>`,
    data: function() {
      return {
        showNavbar: true,
        showFooter: true,
        toasts: [],
        modale: {
          visible: false,
          title: '',
          content: '',
          onConfirm: null
        },
        offcanvas: {
          visible: false,
          title: '',
          content: ''
        }
      };
    },
    mounted: function() {
      // Global toast method
      window.showToast = this.showToast.bind(this);
      
      // Global modal method
      window.showModal = this.showModal.bind(this);
      
      // Global offcanvas method
      window.showOffCanvas = this.showOffCanvas.bind(this);
      
      console.log('Generic app mounted with global methods');
      console.log('showToast method available:', typeof window.showToast);



    // initialise Bootstrap pour tous les toggles rendus par Vue
    var toggles = document.querySelectorAll('[data-bs-toggle="dropdown"]');
    toggles.forEach(function(el) {
      // crée/obtient l'instance Bootstrap
      bootstrap.Dropdown.getOrCreateInstance(el);

      // fallback local : garantit l'ouverture même si un listener global interfère
      el.addEventListener('click', function(ev) {
        ev.preventDefault();
        bootstrap.Dropdown.getOrCreateInstance(ev.currentTarget).toggle();
      }, false);
    });








    },
    methods: {
      showToast: function(message, type, title, duration) {
        console.log('showToast called with:', {message: message, type: type, title: title, duration: duration});
        
        var toast = {
          id: Date.now(),
          message: message || 'Notification',
          type: type || 'info',
          title: title || 'Notification',
          duration: duration || 3000
        };
        
        console.log('Adding toast to array:', toast);
        this.toasts.push(toast);
        console.log('Current toasts array:', this.toasts);
        
        // Auto remove toast après la durée (pour nettoyer le tableau)
        var self = this;
        if (toast.duration > 0) {
          setTimeout(function() {
            self.toasts = self.toasts.filter(function(t) { return t.id !== toast.id; });
            console.log('Toast removed from array, remaining:', self.toasts.length);
          }, toast.duration + 500); // +500ms pour laisser le temps au toast Bootstrap de se cacher
        }
      },
      showModal: function(title, content, onConfirm) {
        this.modale = {
          visible: true,
          title: title || 'Confirmation',
          content: content || '',
          onConfirm: onConfirm || null
        };
      },
      closeModale: function() {
        this.modale.visible = false;
      },
      confirmModale: function() {
        if (this.modale.onConfirm) {
          this.modale.onConfirm();
        }
        this.closeModale();
      },
      showOffCanvas: function(title, content) {
        this.offcanvas = {
          visible: true,
          title: title || 'Menu',
          content: content || ''
        };
      },
      closeOffCanvas: function() {
        this.offcanvas.visible = false;
      }
    }
  });

  // Set delimiters to [[ ]] to avoid PHP {{ }} conflicts
  if (app.config && app.config.compilerOptions) {
    app.config.compilerOptions.delimiters = ['[[', ']]'];
  }

  // Toast stack logic with global properties
  app.config.globalProperties.$toastStack = [];

  app.config.globalProperties.$toast = function({ title, message, type, duration }) {
    var container = document.getElementById("toast-container");

    var index = this.$toastStack.length;
    this.$toastStack.push(index);

    var mountPoint = document.createElement("div");
    container.appendChild(mountPoint);

    var toastApp = Vue.createApp({
      render: function() {
        return Vue.h(window.ToastComp, {
          title: title,
          message: message,
          type: type,
          duration: duration,
          index: index,
          stacked: true
        });
      }
    });

    // Set delimiters for toast app to avoid PHP {{ }} conflicts
    if (toastApp.config && toastApp.config.compilerOptions) {
      toastApp.config.compilerOptions.delimiters = ['[[', ']]'];
    }

    var vm = toastApp.mount(mountPoint);

    setTimeout(function() {
      toastApp.unmount();
      mountPoint.remove();
      this.$toastStack.shift();
    }.bind(this), (duration || 3000) + 500);
  };

  // Register global Application
  if (window.DownloadLibrairiesApp) {
    console.log('Registering DownloadLibrairiesApp component');
    app.component('DownloadLibrairiesApp', window.DownloadLibrairiesApp);
  }
  if (window.SearchSafeVersionApp) {
    console.log('Registering SearchSafeVersionApp component');
    app.component('SearchSafeVersionApp', window.SearchSafeVersionApp);
  }

  // Register global Views
  if (window.HomeView) {
    console.log('Registering HomeView component');
    app.component('HomeView', window.HomeView);
  }
  if (window.DocumentationView) {
    console.log('Registering DocumentationView component');
    app.component('DocumentationView', window.DocumentationView);
  }
  if (window.DefineLibrariesView) {
    console.log('Registering DefineLibrariesView component');
    app.component('DefineLibrariesView', window.DefineLibrariesView);
  }
  if (window.DownloaderView) {
    console.log('Registering DownloaderView component');
    app.component('DownloaderView', window.DownloaderView);
  }
  if (window.AuditView) {
    console.log('Registering AuditView component');
    app.component('AuditView', window.AuditView);
  }
  if (window.SearchSafeVersionView) {
    console.log('Registering SearchSafeVersionView component');
    app.component('SearchSafeVersionView', window.SearchSafeVersionView);
  }
  if (window.DashboardView) {
    console.log('Registering DashboardView component');
    app.component('DashboardView', window.DashboardView);
  }


  // Register global Bootstrap 5 components if defined
  if (window.NavbarComp) {
    console.log('Registering Navbar component');
    app.component('NavbarComp', window.NavbarComp);
  }
  if (window.FooterComp) {
    console.log('Registering FooterComp component');
    app.component('FooterComp', window.FooterComp);
  }
  if (window.ToastComp) {
    console.log('Registering Toast component');
    app.component('ToastComp', window.ToastComp);
  }
  if (window.ModaleComp) {
    console.log('Registering Modale component');
    app.component('ModaleComp', window.ModaleComp);
  }
  if (window.OffCanvasComp) {
    console.log('Registering OffCanvas component');
    app.component('OffCanvasComp', window.OffCanvasComp);
  }
  if (window.AlertComp) {
    console.log('Registering AlertComp component');
    app.component('AlertComp', window.AlertComp);
  }

  // Components Custom
  if (window.DropZoneComp) {
    console.log('Registering DropZone component');
    app.component("DropZoneComp", window.DropZoneComp);
  }
  if (window.CodeMirrorEditorComp) {
    console.log('Registering CodeMirrorEditor component');
    app.component("CodeMirrorEditorComp", window.CodeMirrorEditorComp);
  }
  if (window.PrismEditorComp) {
    console.log('Registering PrismEditor component');
    app.component("PrismEditorComp", window.PrismEditorComp);
  }



  // Register app components

  // if (window.ThreeJsApp) {
  //   console.log('Registering ThreeJsApp component');
  //   app.component('ThreeJsApp', window.ThreeJsApp);
  // }
  // if (window.QrCodeApp) {
  //   console.log('Registering QrCodeApp component');
  //   app.component('QrCodeApp', window.QrCodeApp);
  // }
  // if (window.SheetJsApp) {
  //   console.log('Registering SheetJsApp component');
  //   app.component('SheetJsApp', window.SheetJsApp);
  // }
  // if (window.ChartjsApp) {
  //   console.log('Registering ChartjsApp component');
  //   app.component('ChartjsApp', window.ChartjsApp);
  // }

  // Get BASE_URL from PHP configuration
  var baseUrl = window.__BASE_URL__ || '/';
  console.log('Creating routers with BASE_URL:', baseUrl);

  // Create and use Vue Router
  var router = VueRouter.createRouter({
    history: VueRouter.createWebHashHistory(),
    routes: window.homeRoutes || []
  });

  app.use(router);

  console.log('Mounting generic app...');
  var mountedApp = app.mount('#app');
  console.log('Generic app mounted:', mountedApp);



})();





// toastStack Logic backup - Ok

// app.config.globalProperties.$toastStack = [];

// app.config.globalProperties.$toast = function({ title, message, type, duration }) {
//   const container = document.getElementById("toast-container");

//   const index = this.$toastStack.length;
//   this.$toastStack.push(index);

//   const mountPoint = document.createElement("div");
//   container.appendChild(mountPoint);

//   const toastApp = Vue.createApp({
//     render() {
//       return Vue.h(ToastComp, {
//         title,
//         message,
//         type,
//         duration,
//         index
//       });
//     }
//   });

//   const vm = toastApp.mount(mountPoint);

//   setTimeout(() => {
//     toastApp.unmount();
//     mountPoint.remove();
//     this.$toastStack.shift();
//   }, (duration || 3000) + 500);
// };

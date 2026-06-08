// home-router.js (ES5 style)
(function () {
  // Function to get component with fallback
  function getComponent(componentName) {
    return window[componentName] || { template: '<div>Loading ' + componentName + '...</div>' };
  }

  // Store routes for later router creation
  window.homeRoutes = [
    { path: '/', component: getComponent('HomeView') },
    { path: '/documentation', component: getComponent('DocumentationView') },
    { path: '/define-libraries', component: getComponent('DefineLibrariesView') },
    { path: '/downloader', component: getComponent('DownloaderView') },
    { path: '/osv-search', component: getComponent('SearchSafeVersionView') },
    { path: '/audit', component: getComponent('AuditView') }
  ];

  console.log('Home routes defined:', window.homeRoutes);
})();

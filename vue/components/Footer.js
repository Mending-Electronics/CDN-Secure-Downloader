// Footer.js
(function () {

  const { ref, onMounted, onUnmounted } = Vue

  window.FooterComp = {
    template: `
      <footer
        class="position-absolute bottom-0 start-0 end-0 mt-5 py-3 navbar-dark bg-primary"
        :class="{ 'position-absolute bottom-0': isSticky }"
      >
        <div class="container">
          <div class="row d-flex justify-content-between align-items-center">

            <div class="col-md-4 text-start">
              <div class="d-flex align-items-center">
              <small class="text-white">
                <span class="text-white me-2">Made with</span>
                <i class="bi bi-heart-fill text-success"></i>
                <span class="text-white mx-2">By</span>
                <a href="https://github.com/mending-electronics" target="_blank" rel="noopener" class="text-white text-decoration-none">
                  <i class="bi bi-github"></i> Mending-Electronic
                </a>
              </small>
              </div>
            </div>

            <div class="col-md-4 text-center">
              <small class="text-white">
                <span class="text-white mx-2">Version 1.0.0</span>
              </small>
            </div>

            <div class="col-md-4 text-end">
              <div class="d-flex align-items-center justify-content-end">

                <span class="text-white ms-2">© ${new Date().getFullYear()}</span>
              </div>
            </div>

          </div>
        </div>
      </footer>
    `,

    setup() {
      const isSticky = ref(false)
      const mutationObserver = ref(null)

      const updateSticky = () => {
        const windowHeight = window.innerHeight
        const pageHeight = document.body.scrollHeight
        isSticky.value = pageHeight <= windowHeight
      }

      onMounted(() => {
        updateSticky()
        window.addEventListener('resize', updateSticky)

        // Observe DOM changes to update footer position when content is injected
        const observer = new MutationObserver(() => {
          updateSticky()
        })
        observer.observe(document.body, {
          childList: true,
          subtree: true
        })

        mutationObserver.value = observer
      })

      onUnmounted(() => {
        window.removeEventListener('resize', updateSticky)
        if (mutationObserver.value) {
          mutationObserver.value.disconnect()
        }
      })

      return { isSticky }
    }
  }

})();

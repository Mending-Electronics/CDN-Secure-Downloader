// PrismEditor.js
(function () {
  window.PrismEditorComp = {
  name: "PrismEditorComp",
  props: ["code", "language", "title"],
  mounted() {
    this.highlight();
  },
  watch: {
    code() { this.highlight(); }
  },
  methods: {
    highlight() {
      this.$nextTick(() => {
        var el = this.$refs.code;
        el.textContent = this.code;
        Prism.highlightElement(el);
      });
    },

    copyCode() {
      var self = this;
      navigator.clipboard.writeText(this.code).then(function() {
        self.$toast({
          title: "Succès",
          message: "Code copié dans le presse‑papier",
          type: "success",
          duration: 2500
        });
      });
    }
  },
  template: `
    <div class="card shadow-sm position-relative">

      <div class="card-header d-flex justify-content-between align-items-center">
        <div>
            <span class="badge bg-secondary">[[ language ]]</span>
            <span class="ms-2">[[ title ]]</span>
        </div>

        <button class="btn btn-sm btn-outline-secondary" @click="copyCode">
          <i class="bi bi-clipboard"></i>
          Copier
        </button>
      </div>

      <div class="card-body p-0">
        <pre class="m-0 p-3">
          <code ref="code" :class="'language-' + language"></code>
        </pre>
      </div>
    </div>
  `
  };
})();


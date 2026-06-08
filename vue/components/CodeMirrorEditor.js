// CodeMirrorEditor.js
(function () {
  window.CodeMirrorEditorComp = {
  name: "CodeMirrorEditorComp",
  props: ["modelValue", "language"],
  data() {
    return {
      cm: null,
      internal: this.modelValue
    };
  },
  watch: {
    modelValue(v) {
      if (v !== this.internal && this.cm) {
        this.internal = v;
        this.cm.setValue(v);
      }
    }
  },
  mounted() {
    this.cm = CodeMirror(this.$refs.editor, {
      value: this.internal,
      mode: this.language,
      lineNumbers: true,
      theme: "material",

      /* IMPORTANT : scroll horizontal natif */
      lineWrapping: false
    });

    this.cm.on("change", cm => {
      const v = cm.getValue();
      this.internal = v;
      this.$emit("update:modelValue", v);
    });
  },
  template: `
    <div class="cm-wrapper border rounded">
      <div ref="editor"></div>
    </div>
  `
  };
})();


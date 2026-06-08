// DropZone.js
(function () {
  window.DropZoneComp = {
  name: "DropZoneComp",
  props: {
    acceptedExtensions: Array,
    icon: String,
    message: String,
    validFeedback: String,
    invalidFeedback: String,
    size: {
      type: String,
      default: "md",
      validator: (value) => ["sm", "md", "lg"].includes(value)
    },
    showFeedback: {
      type: Boolean,
      default: true
    },
    showFileName: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      isDragOver: false,
      isValid: null,
      feedbackMessage: "",
      fileName: ""
    };
  },
  methods: {
    clickInput() {
      this.$refs.input.click();
    },
    dragOver(e) {
      e.preventDefault();
      this.isDragOver = true;
    },
    dragLeave(e) {
      e.preventDefault();
      this.isDragOver = false;
    },
    drop(e) {
      e.preventDefault();
      this.isDragOver = false;
      const file = e.dataTransfer.files[0];
      if (file) this.handleFile(file);
    },
    onFileChange(e) {
      const file = e.target.files[0];
      if (file) this.handleFile(file);
      e.target.value = "";
    },
    handleFile(file) {
      const ext = "." + file.name.split(".").pop().toLowerCase();
      const ok = this.acceptedExtensions.includes(ext);

      this.isValid = ok;
      this.feedbackMessage = ok ? this.validFeedback : this.invalidFeedback;
      this.fileName = file.name;

      this.$emit("file-selected", {
        file,
        valid: ok,
        message: this.feedbackMessage
      });
    }
  },
  template: `
    <div>
      <div
        class="dropzone"
        :class="[
          'dropzone-' + size,
          { 'drag-over': isDragOver, 'valid': isValid, 'invalid': isValid === false }
        ]"
        @click="clickInput"
        @dragover="dragOver"
        @dragleave="dragLeave"
        @drop="drop"
      >
        <i :class="'bi ' + icon + ' mb-2 d-block'"></i>
        <p>[[ message ]]</p>
        <small>[[ acceptedExtensions.join(", ") ]]</small>
      </div>

      <div v-if="showFeedback && isValid" class="valid-feedback d-block">[[ feedbackMessage ]]</div>
      <div v-if="showFeedback && isValid === false" class="invalid-feedback d-block">[[ feedbackMessage ]]</div>

      <div v-if="showFileName && fileName" class="mt-2 small">
        <strong>Fichier :</strong> [[ fileName ]]
      </div>

      <input type="file" ref="input" class="d-none" @change="onFileChange">
    </div>
  `
  };
})();


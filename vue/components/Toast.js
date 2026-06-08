// Toast.js
(function () {
  window.ToastComp = {
  name: "ToastComp",
  props: ["title", "message", "type", "duration", "index", "stacked"],
  data() {
    return {
      visible: true,
      fading: false
    };
  },
  mounted() {
    setTimeout(() => {
      this.fading = true;
      setTimeout(() => {
        this.visible = false;
      }, 400);
    }, this.duration || 3000);
  },
  computed: {
    icon() {
      switch (this.type) {
        case "success": return "bi-check-circle-fill";
        case "warning": return "bi-exclamation-triangle-fill";
        case "danger":  return "bi-x-circle-fill";
        default:        return "bi-info-circle-fill";
      }
    },
    bgClass() {
      return "bg-" + (this.type || "info");
    },
    styleObject() {
      if (this.stacked) {
        return {
          marginBottom: "0.5rem",
          opacity: this.fading ? 0 : 1,
          transform: this.fading ? "translateY(-10px)" : "translateY(0)",
          transition: "opacity .4s ease, transform .4s ease"
        };
      }
      return {
        position: "fixed",
        top: `${5 + this.index * 5}em`,
        right: `2em`,
        zIndex: 9999,
        minWidth: "250px",
        opacity: this.fading ? 0 : 1,
        transform: this.fading ? "translateY(-10px)" : "translateY(0)",
        transition: "opacity .4s ease, transform .4s ease"
      };
    }
  },
  template: `
    <div v-if="visible"
         class="toast show text-white border-0"
         :class="bgClass"
         :style="styleObject">

      <div class="d-flex">
        <div class="toast-body">
          <i :class="'bi ' + icon"></i>
          <strong class="ms-2">[[ title ]]</strong>
          <div class="small">[[ message ]]</div>
        </div>

        <button type="button"
                class="btn-close btn-close-white me-2 m-auto"
                @click="fading = true; setTimeout(() => visible = false, 400)">
        </button>
      </div>
    </div>
  `
  };
})();

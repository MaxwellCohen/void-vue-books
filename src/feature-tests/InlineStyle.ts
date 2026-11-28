import { defineComponent, h } from "vue";

// Renders <style>{css}</style> during SSR (Vue templates do not allow <style> tags).
export default defineComponent({
  props: { css: { type: String, required: true }, id: { type: String, default: undefined } },
  setup: (props) => () => h("style", { id: props.id, innerHTML: props.css }),
});

import { defineHead } from "void";

// Manual: Void has no third-party script API; head() adds a deferred <script>, so the
// parser never blocks on it and it runs after the document is parsed.
export const head = defineHead(() => ({
  title: "Third-party scripts",
  script: [{ src: "/feature-tests/fake-third-party.js", defer: "" }],
}));

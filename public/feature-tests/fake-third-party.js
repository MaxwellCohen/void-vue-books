// Stand-in third-party script: records that it ran and the document state at that moment.
window.__ftThirdParty = { ran: true, readyState: document.readyState, at: performance.now() };
document.documentElement.dataset.ftThirdParty = "ran";

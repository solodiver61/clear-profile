/* Only in the private preview build, never on the website: saving files and keeping the draft over a new version. */
window.ClearProfileSaveFile = function (name, text) {
  if (!window.claude || !window.claude.use) return Promise.resolve(false);
  return window.claude.use('downloads').then(function (d) { return d ? d.save({ filename: name, data: text }).then(function () { return true; }) : false; }).catch(function () { return false; });
};
window.ClearProfilePreview = function () {
  var hot = window.claude && window.claude.hot;
  if (!hot) return;
  if (hot.snapshot) hot.snapshot(function () { return window.ClearProfileApp.state(); });
  function start(d) { if (d && d.a) window.ClearProfileApp.restore(d); }
  if (hot.ready) hot.ready(start); else start(hot.data);
};

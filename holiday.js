/*
  Happy holidays greeting. Shows until UNTIL (America/Phoenix date), then removes itself.
*/
(function () {
  "use strict";
  var UNTIL = "2027-01-01";
  var today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Phoenix" });
  var els = document.querySelectorAll("[data-holiday]");
  if (today >= UNTIL) { els.forEach(function (el) { el.remove(); }); return; }
  els.forEach(function (el) { el.hidden = false; });

})();

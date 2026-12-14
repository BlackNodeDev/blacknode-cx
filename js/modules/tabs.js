/* tabs.js — bottom tab bar for phones: Home, Play, Make, Catalog, Profile · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN;
  var TABS = [
    ["Home", "#/home", "home", "<path d='M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'/>"],
    ["Play", "#/play", "play", "<path d='M6 12h4M8 10v4M15 13h.01M18 11h.01M17.3 5H6.7a4.7 4.7 0 0 0-4.6 5.6l1 6A3 3 0 0 0 6 19c.8 0 1.6-.3 2.1-.9L9.4 16h5.2l1.3 2.1c.5.6 1.3.9 2.1.9a3 3 0 0 0 2.9-2.4l1-6A4.7 4.7 0 0 0 17.3 5z'/>"],
    ["Make", "#/make", "make", "<path d='M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.7 2.7-2.3-.7-.7-2.3z'/>"],
    ["Catalog", "#/catalog", "catalog", "<path d='M12 2 3 7l9 5 9-5zM3 12l9 5 9-5M3 17l9 5 9-5'/>"],
    ["Profile", "#/profiles/me", "profiles", "<circle cx='12' cy='8' r='4'/><path d='M4 21a8 8 0 0 1 16 0'/>"]
  ];
  BN.register({ id: "tabs", init: function(){
    var nav = document.getElementById("tabs-root");
    nav.className = "tabs"; nav.setAttribute("aria-label", "Spaces");
    nav.innerHTML = TABS.map(function(t){ return "<a class='tab' href='" + t[1] + "' data-r='" + t[2] + "'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.9' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>" + t[3] + "</svg>" + t[0] + "</a>"; }).join("");
    BN.on(function(type, r){ if (type !== "route") return; var n = r.name === "build" || r.name === "host" ? "make" : r.name; BN.$$(".tab", nav).forEach(function(a){ var on = a.getAttribute("data-r") === n; a.classList.toggle("active", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }); });
  } });
})();

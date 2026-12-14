/* drawer.js — left drawer, identical on every page: Start here (Home, Chat), Play and learn (Docs), Company (About / Contact, Settings), then the Game Vault card · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN;
  var SECTIONS = [
    { label: "Start here", items: [["Home", "#/home", "⌂"], ["Chat", "#/chat", "✦"]] },
    { label: "Play and learn", items: [["Docs", "#/docs", "≡"]] },
    { label: "Company", items: [["About / Contact", "#/about", "i"], ["Settings", "#/settings", "⚙"]] }
  ];
  function open(on){
    var d = document.getElementById("drawer"), s = document.getElementById("scrim");
    d.classList.toggle("open", on); s.classList.toggle("on", on);
    document.getElementById("tbMenu") && document.getElementById("tbMenu").setAttribute("aria-expanded", on ? "true" : "false");
    if (on) d.querySelector("a,button").focus({ preventScroll: true });
  }
  BN.drawer = open;
  function render(){
    var root = document.getElementById("drawer-root");
    var html = "<div class='scrim' id='scrim'></div><aside class='drawer' id='drawer' aria-label='Menu'><div class='dr-head'><span class='tb-logo'><i></i>BLACKNODE</span>" +
      "<button class='tb-btn' id='drClose' type='button' aria-label='Close menu'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M18 6 6 18M6 6l12 12'/></svg></button></div><div class='dr-scroll'>";
    SECTIONS.forEach(function(s){
      html += "<p class='dr-label'>" + s.label + "</p>";
      s.items.forEach(function(i){ html += "<a class='dr-item' href='" + i[1] + "'><span class='ic' aria-hidden='true'>" + i[2] + "</span>" + i[0] + "</a>"; });
    });
    html += "<button class='dr-vault' type='button' id='drVault'><span class='vimg'>GAME VAULT ▶</span><span class='vbody'><b>Orb Run</b><span class='s'>Starter demo · boots like a console, then plays</span></span></button>";
    html += "</div></aside>";
    root.innerHTML = html;
    document.getElementById("scrim").addEventListener("click", function(){ open(false); });
    document.getElementById("drClose").addEventListener("click", function(){ open(false); });
    document.getElementById("drawer").addEventListener("click", function(e){ if (e.target.closest("a")) open(false); });
    document.getElementById("drVault").addEventListener("click", function(){ open(false); BN.launchGame && BN.launchGame("starter"); });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") open(false); });
  }
  function mark(r){ BN.$$(".dr-item").forEach(function(a){ a.classList.toggle("active", a.getAttribute("href") === "#/" + r.name); }); }
  BN.register({ id: "drawer", init: function(){ render(); BN.on(function(t, r){ if (t === "route") mark(r); }); } });
})();

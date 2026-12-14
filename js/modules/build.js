/* build.js — Build space: the Make / Play / Host hub · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN;
  BN.register({ id: "build", route: "build", mount: function(el){
    var m = BN.auth.mode();
    el.innerHTML = "<div class='wrap page'><p class='mono'>Build</p><h1 class='page-h'>Build <span class='l2'>space</span></h1><p class='lede'>Three steps, one place: make a game, play it, then host it for your friends.</p>" +
      "<div class='grid2'>" +
      "<section class='card'><span class='chip pv'>Members</span><h2>1 · Make</h2><p>Start from the Orb Run template. Add entities, give them parts, test, save.</p><div class='row'><a class='btn primary' href='#/make?scene=starter'>Open Make</a></div></section>" +
      "<section class='card'><span class='chip'>Everyone</span><h2>2 · Play</h2><p>Every game boots like a console, then plays full screen in the browser.</p><div class='row'><a class='btn' href='#/play'>Open Play</a></div></section>" +
      "<section class='card'><span class='chip pv'>Members</span><h2>3 · Host</h2><p>Give a saved game a share code and link for your friends.</p><div class='row'><a class='btn' href='#/host'>Open Host</a></div></section>" +
      "<section class='card'><h2>Your status</h2><p>" + (m === "member" ? "Signed in — Make and Host are open." : "You're a " + (m === "guest" ? "guest" : "visitor") + ". Play is open; sign in for Make and Host.") + "</p>" + (m === "member" ? "" : "<div class='row'><a class='btn primary' href='#/signin?next=%23%2Fbuild'>Sign in / Create account</a></div>") + "</section>" +
      "</div></div>";
  }, onAuth: function(){ this.mount(document.getElementById("app")); } });
})();

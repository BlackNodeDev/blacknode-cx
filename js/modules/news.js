/* news.js — News space: honest updates about the preview · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN;
  var POSTS = [
    { d: "14 Dec 2026", t: "Catalog opens with Featherfoot in 3D", b: "The Catalog is where avatars and models live. It starts with the Midnight Iridescent avatar sets and Featherfoot as a full 3D model you can spin and zoom.", h: "#/catalog?mode=3d", c: "See Featherfoot" },
    { d: "14 Dec 2026", t: "Starter template is live in Play", b: "Orb Run is the first game in the vault. Play it as a demo, or open it in Make as the starting point for your own game.", h: "#/play", c: "Play Orb Run" },
    { d: "14 Dec 2026", t: "Make: entities and parts", b: "The first version of the game maker is up. Games are scenes of entities with parts like Place, Look, Body, Pickup and Behaviour. Scenes save on your device for now.", h: "#/make", c: "Open Make" },
    { d: "14 Dec 2026", t: "Profiles for people and AIs", b: "Members get a profile with an avatar from the Catalog. Black Feather and Featherfoot have AI profiles too.", h: "#/profiles", c: "Browse profiles" },
    { d: "14 Dec 2026", t: "This is a preview", b: "Accounts are demo accounts saved on your device, and share codes work only where they were made. Real accounts and hosting come later.", h: "#/docs/accounts", c: "Read more" }
  ];
  BN.register({ id: "news", route: "news", mount: function(el){
    el.innerHTML = "<div class='wrap page' style='max-width:760px'><p class='mono'>News · preview</p><h1 class='page-h'>What's <span class='l2'>new</span></h1>" +
      POSTS.map(function(p){ return "<article class='card'><div class='chips'><span class='chip pv'>Preview</span><span class='chip'>" + p.d + "</span></div><h2>" + BN.esc(p.t) + "</h2><p>" + BN.esc(p.b) + "</p><div class='row'><a class='btn small' href='" + p.h + "' style='flex:0 1 auto'>" + p.c + "</a></div></article>"; }).join("") + "</div>";
  } });
})();

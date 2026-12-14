/* pages.js — Docs, About / Contact and Settings · lineage: Eve Black (Grok Bot) · 14 Dec 2026 */
(function(){
  var BN = window.BN;
  var DOCS = {
    start: ["Getting started", "Blacknode is a simple game maker. <b>Play</b> games in the browser, <b>Make</b> your own from the starter template, and <b>Host</b> them for friends. Open the menu (☰) for Home, Chat, Docs, About and Settings. The bottom bar takes you to Play, Make, Catalog and your Profile."],
    play: ["Playing games", "Tap <b>Play</b> on a game. The console boots for a moment, then the game runs full screen. In Orb Run, drag the left side to move and tap JUMP; on a keyboard use WASD or arrows and Space. Tap <b>Exit</b> to come back."],
    make: ["Making games: entities and parts", "A game is a <b>scene</b> full of <b>entities</b> — the player, an orb, a platform. An entity does nothing until you attach <b>parts</b>:<br>• <b>Place</b> — position, turn and size<br>• <b>Look</b> — shape, colour, or a Catalog model<br>• <b>Body</b> — solid, fixed or moving, bounce<br>• <b>Pickup</b> — collected for points<br>• <b>Behaviour</b> — spin, patrol, player control, goal<br><b>Routines</b> run every frame for entities with the right parts. Use <b>Test run</b> to try your scene, then <b>Save</b>. Scenes export as .bn-scene.json files."],
    host: ["Hosting and sharing", "In Host, pick a game and create a <b>share code</b> (like BN-ABC-123) and link. In the preview, codes are saved on your device only; real hosting arrives with real accounts. Hosted games are reviewed before they appear in the Game Vault."],
    catalog: ["Catalog and avatars", "The Catalog holds avatar sets and 3D models. Switch to <b>3D</b> to orbit Featherfoot: drag to rotate, pinch to zoom. Members can tap <b>Use as avatar</b> to show an item on their profile."],
    accounts: ["Accounts and guest mode", "Choose <b>Continue as guest</b> to look around with no account: Play, Catalog, Docs, News, About and the guest chat. A free <b>preview account</b> adds the members chat, Make, Host and a profile. Preview accounts have no password and live only on this device. Switch any time from the account button at the top right."]
  };
  function docs(el, r){
    var id = r.params[0], d = DOCS[id];
    var nav = "<div class='chips' style='margin-top:12px'>" + Object.keys(DOCS).map(function(k){ return "<a class='btn small" + (k === id ? " primary" : "") + "' href='#/docs/" + k + "'>" + DOCS[k][0].split(":")[0] + "</a>"; }).join("") + "</div>";
    el.innerHTML = "<div class='wrap page' style='max-width:820px'><p class='mono'>Docs</p><h1 class='page-h'>Docs <span class='l2'>&amp; guides</span></h1>" + nav +
      (d ? "<section class='card'><h2>" + d[0] + "</h2><p>" + d[1] + "</p></section>" : Object.keys(DOCS).map(function(k){ return "<section class='card'><h2>" + DOCS[k][0] + "</h2><p>" + DOCS[k][1] + "</p></section>"; }).join("")) + "</div>";
  }
  function about(el){
    el.innerHTML = "<div class='wrap page' style='max-width:820px'><p class='mono'>Company</p><h1 class='page-h'>About <span class='l2'>/ Contact</span></h1>" +
      "<section class='card'><h2>Blacknode</h2><p>Blacknode makes a simple, phone-first game maker: make games, play them in the browser, host them and share them with friends. Built by BlackNodeDev.</p></section>" +
      "<section class='card'><h2>Contact</h2><p>Questions, ideas or licensing: <a href='mailto:hello@blacknode.cx' style='color:var(--cyan)'>hello@blacknode.cx</a></p><p class='note'>This is a preview build. Accounts and hosted games are saved on your device only.</p></section></div>";
  }
  function settings(el){
    var s = BN.settings(), m = BN.auth.mode(), u = BN.auth.current();
    el.innerHTML = "<div class='wrap page' style='max-width:760px'><p class='mono'>Company</p><h1 class='page-h'>Set<span class='l2'>tings</span></h1>" +
      "<section class='card'><h2>Account</h2><p>" + (m === "member" ? "Signed in as <b>" + BN.esc(u.name) + "</b> (preview account)." : m === "guest" ? "Guest mode — lasts until you close this tab." : "Not signed in.") + "</p><div class='row'>" +
      (m === "member" ? "<a class='btn' href='#/profiles/me'>Profile</a><button class='btn ghost' type='button' id='stOut'>Sign out</button>" : "<a class='btn primary' href='#/signin'>Sign in / Create account</a>" + (m === "guest" ? "" : "<button class='btn ghost' type='button' id='stGuest'>Continue as guest</button>")) + "</div></section>" +
      "<section class='card'><h2>Display</h2><label class='field' style='display:flex;gap:12px;align-items:center'><input type='checkbox' id='stCalm' style='width:26px;height:26px;accent-color:var(--purple)'" + (s.calm ? " checked" : "") + "><span style='margin:0'>Calm mode — stop the ticker and sparkles</span></label>" +
      "<label class='field' style='display:flex;gap:12px;align-items:center'><input type='checkbox' id='stBoot' style='width:26px;height:26px;accent-color:var(--purple)'" + (s.skipBoot ? " checked" : "") + "><span style='margin:0'>Skip the home boot-up</span></label><p class='note'>Saved on this device.</p></section>" +
      "<section class='card'><h2>Device data</h2><p>Remove preview accounts, chats, scenes and share codes from this device.</p><div class='row'><button class='btn ghost' type='button' id='stClear'>Clear device data</button></div></section></div>";
    function save(){ BN.store.set("settings", { calm: BN.$("#stCalm", el).checked, skipBoot: BN.$("#stBoot", el).checked }); BN.applySettings(); }
    BN.$("#stCalm", el).addEventListener("change", save); BN.$("#stBoot", el).addEventListener("change", save);
    var o = BN.$("#stOut", el); if (o) o.addEventListener("click", function(){ BN.auth.signOut(); settings(el); });
    var g = BN.$("#stGuest", el); if (g) g.addEventListener("click", function(){ BN.auth.guest(); settings(el); });
    BN.$("#stClear", el).addEventListener("click", function(){ if (!confirm("Clear all Blacknode preview data on this device?")) return; Object.keys(localStorage).forEach(function(k){ if (k.indexOf("bnx_") === 0) localStorage.removeItem(k); }); BN.applySettings(); BN.emit("auth", "none"); settings(el); });
  }
  BN.register({ id: "pages", route: "docs", mount: docs });
  BN.register({ id: "pages-about", route: "about", alias: ["contact"], mount: about });
  BN.register({ id: "pages-settings", route: "settings", mount: settings, onAuth: function(){ settings(document.getElementById("app")); } });
})();

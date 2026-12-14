/* chat.js — Black Feather chat · lineage: Eve Black (Grok Bot) · 14 Dec 2026
   Ported from the bncx-preview build: guests get the simple guest chat (#view-chat), signed-in preview accounts get the members chat
   (drawer, main chat, side chats). Replies come from the free Pollinations text service; if it can't be reached, Black Feather answers
   from a few built-in facts instead. */
(function(){
  var BN = window.BN;
  var BF_SYSTEM = "You are Black Feather, the Blacknode guide: a friendly, concise assistant on blacknode.cx.\n\nUse ONLY the facts below. If something is not covered, say \"I'm not sure\" and point to the Docs or the company inbox at hello@blacknode.cx. Never invent products, prices, release dates, or people. Never mention, guess, or invent any owner's name, location, or personal details.\n\nFacts:\n- Blacknode (blacknode.cx) is a simple game-maker platform: make games, play them in the browser, host them and share them with friends. This site is a preview.\n- Play: the game library. The first game is Orb Run, a small 3D platformer where you collect 8 orbs. Games start with a short console boot screen, then play full screen. Anyone can play, including guests.\n- Make: the game maker. Games are built from entities (things in the game, like a player, an orb or a platform) and parts you attach to them (Place, Look, Body, Pickup, Behaviour). Orb Run is the starter template you can open in Make. Scenes save on your device. Making needs a preview account.\n- Host: share a game you made with a share code and link. In the preview, hosted games and codes are saved on your device only. Hosting needs a preview account.\n- Catalog: avatars and 3D models, starting with the Midnight Iridescent avatar sets and Featherfoot in 3D. You can pick a Catalog item as your profile avatar.\n- Profiles: pages for people and for AIs. The AI profiles are Black Feather (the built-in guide) and Featherfoot.\n- Accounts: in the preview, accounts are demo accounts saved only on this device, with no password. Guests can play, browse the Catalog, read Docs and News and use this chat.\n- Docs are in the menu. Contact: hello@blacknode.cx.\n\nKeep replies short: two to four sentences. Plain text.";
  var LOCAL = [
    [/what is|about blacknode|blacknode\?/i, "Blacknode is a simple game maker: make games, play them in the browser, host them and share them with friends. This site is an early preview."],
    [/play|game/i, "Orb Run is in Play right now. It boots like a console, then you run, jump and grab all 8 orbs. Tap Play on the home page or open the Game Vault in the menu."],
    [/make|build|editor|entity|ecs/i, "Make is where you build games from entities and the parts you attach to them, like Place, Look, Body, Pickup and Behaviour. Open Orb Run as your starter. You'll need a free preview account."],
    [/host|share|friend/i, "Host gives your game a share code and link for friends. In the preview it's saved on your device only."],
    [/catalog|avatar|featherfoot|3d/i, "The Catalog holds avatars and 3D models. It opens with Featherfoot in 3D, and you can pick an item as your profile avatar."],
    [/doc/i, "The Docs are in the menu under Play and learn, or type in the >_ search at the top."],
    [/account|sign|guest|profile/i, "Accounts in this preview are demo accounts saved on this device. Guests can play and browse; members also get Make, Host and the members chat."]
  ];
  function localAnswer(text){ for (var i = 0; i < LOCAL.length; i++) if (LOCAL[i][0].test(text)) return LOCAL[i][1]; return "I'm not sure about that one yet. Have a look in the Docs, or email hello@blacknode.cx."; }
  async function ask(messages){
    var ctrl = new AbortController(), timer = setTimeout(function(){ ctrl.abort(); }, 15000);
    try {
      var res = await fetch("https://text.pollinations.ai/openai/chat/completions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "openai-fast", messages: messages }), signal: ctrl.signal });
      if (!res.ok) throw new Error("status " + res.status);
      var data = await res.json();
      var full = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (typeof full !== "string" || !full.trim()) throw new Error("empty");
      return full.trim();
    } finally { clearTimeout(timer); }
  }
  BN.askBlackFeather = function(history){ return ask([{ role: "system", content: BF_SYSTEM }].concat(history)).catch(function(){ var last = history[history.length - 1]; return localAnswer(last ? last.content : ""); }); };

  var CSS = "" +
    /* guest chat */
    ".gc-shell{max-width:760px;margin:0 auto;padding:14px 12px 18px}" +
    ".gc-card{display:flex;flex-direction:column;height:calc(100dvh - var(--top) - var(--tabs) - 120px);min-height:430px;background:linear-gradient(170deg,rgba(20,20,36,.92),rgba(7,7,12,.96));border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;position:relative}" +
    ".gc-card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;background:var(--grad)}" +
    ".gc-top{display:flex;align-items:center;gap:11px;padding:14px;border-bottom:1px solid var(--line)}" +
    ".bf-ring{flex:none;border-radius:50%;padding:2px;background:var(--grad);display:inline-flex}.bf-ring img{border-radius:50%;background:#05060a;display:block}" +
    ".gc-top b{font-family:Sora,sans-serif;font-size:17px;display:block}.gc-top span.s{font-size:12px;color:var(--muted);display:flex;align-items:center;gap:6px}" +
    ".gc-top .live-dot{width:7px;height:7px;background:#30d158;box-shadow:0 0 8px #30d158}" +
    ".gc-restart{margin-left:auto;width:44px;height:44px;border-radius:50%;border:1px solid var(--line2);background:none;display:inline-flex;align-items:center;justify-content:center;padding:0}.gc-restart svg{width:18px;height:18px}" +
    ".gc-msgs{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px}" +
    ".gc-msg{display:flex;gap:9px;align-items:flex-end}.gc-msg.me{justify-content:flex-end}" +
    ".gc-bub{max-width:84%;padding:10px 14px;border-radius:18px;font-size:15px;line-height:1.55;overflow-wrap:anywhere}.gc-bub p{margin:0 0 8px}.gc-bub p:last-child{margin:0}" +
    ".gc-msg:not(.me) .gc-bub{background:#121222;border:1px solid var(--line);border-bottom-left-radius:6px;color:#e4e4f2}" +
    ".gc-msg.me .gc-bub{background:#fff;color:#000;font-weight:600;border-bottom-right-radius:6px}" +
    ".gc-chips{display:flex;gap:6px;overflow-x:auto;padding:0 12px 8px;scrollbar-width:none;flex-wrap:wrap}" +
    ".gc-chips.away{display:none}.gc-chips button{flex:none;border:1px solid var(--line2);background:#131322;color:#dcdcf0;border-radius:999px;padding:8px 13px;font-weight:700;font-size:13px}" +
    ".gc-form{display:flex;gap:8px;padding:10px 12px 12px;border-top:1px solid var(--line)}" +
    ".gc-form input{flex:1;min-width:0;background:#07070e;border:1px solid var(--line2);border-radius:999px;padding:0 16px;min-height:46px;font-size:16px;outline:none;color:var(--text)}" +
    ".gc-form button{border:0;border-radius:999px;background:var(--grad);color:#06060c;font-weight:800;padding:0 18px}.gc-form button:disabled{opacity:.35}" +
    ".gc-note{font-size:12px;color:var(--muted2);text-align:center;margin:8px 0 0}" +
    ".typing{display:inline-flex;gap:5px}.typing i{width:7px;height:7px;border-radius:50%;background:#8e8e9c;display:block;animation:mcBlink 1.2s infinite}.typing i:nth-child(2){animation-delay:.2s}.typing i:nth-child(3){animation-delay:.4s}" +
    "@keyframes mcBlink{0%,100%{opacity:.25}50%{opacity:1}}" +
    /* members chat */
    ".mc{position:relative;height:calc(100dvh - var(--top) - var(--tabs));min-height:420px;display:flex;flex-direction:column;max-width:880px;margin:0 auto;overflow:hidden}" +
    ".mc-who{flex:none;background:var(--panel);border-bottom:1px solid var(--line);padding:8px 12px;display:flex;align-items:center;gap:11px}" +
    ".mc-id{min-width:0;flex:1}.mc-id b{display:block;font-family:Sora,sans-serif;font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mc-id span{display:block;font-size:11.5px;color:var(--muted2)}" +
    ".mc-badge{flex:none;font-family:'JetBrains Mono',monospace;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:var(--cyan);border:1px solid rgba(0,229,255,.4);border-radius:999px;padding:5px 9px}" +
    ".mc-msgs{flex:1;min-height:0;overflow-y:auto;padding:14px 14px 8px}.mc-thread{display:flex;flex-direction:column;gap:8px}" +
    ".mc-row{display:flex;gap:10px;align-items:flex-end}.mc-row.user{justify-content:flex-end}" +
    ".mc-bub{max-width:84%;padding:11px 15px;font-size:15px;line-height:1.55;overflow-wrap:anywhere;white-space:pre-wrap;margin:0}" +
    ".mc-bub.a{background:#121222;border:1px solid var(--line);border-radius:20px;border-bottom-left-radius:6px;color:#e4e4f2}" +
    ".mc-bub.u{background:#fff;color:#000;border-radius:20px;border-bottom-right-radius:6px;font-weight:600}" +
    ".mc-err{margin:0;padding:6px 16px 0;font-size:13.5px;color:#fda4af}" +
    ".mc-comp{margin:8px 12px 12px;background:#121222;border:1px solid var(--line2);border-radius:999px;display:flex;align-items:flex-end;gap:4px;padding:5px 5px 5px 16px}" +
    ".mc-comp:focus-within{border-color:rgba(0,229,255,.45)}" +
    ".mc-comp textarea{flex:1;border:0;background:none;resize:none;font-size:16px;line-height:22px;padding:9px 4px;max-height:110px;outline:none;min-width:0}" +
    ".mc-send{width:44px;height:44px;flex:0 0 44px;border-radius:50%;border:0;background:var(--grad);color:#000;display:inline-flex;align-items:center;justify-content:center;padding:0}.mc-send svg{width:20px;height:20px}.mc-send:disabled{opacity:.35}" +
    ".mc-scrim{position:absolute;inset:0;background:rgba(0,0,0,.55);opacity:0;pointer-events:none;transition:opacity .22s;z-index:5}.mc-scrim.on{opacity:1;pointer-events:auto}" +
    ".mc-drawer{position:absolute;top:0;bottom:0;left:0;width:min(86%,330px);z-index:6;background:var(--panel);border-right:1px solid var(--line);transform:translateX(-105%);transition:transform .25s;display:flex;flex-direction:column;visibility:hidden}.mc-drawer.open{transform:none;visibility:visible}" +
    ".mc-dscroll{overflow-y:auto;padding:0 12px 16px}" +
    ".mc-item{display:flex;align-items:center;gap:11px;width:100%;text-align:left;padding:10px;border-radius:14px;background:none;border:0;text-decoration:none;min-height:56px}.mc-item:hover,.mc-item.active{background:var(--panel2)}" +
    ".mc-item .av{width:40px;height:40px;border-radius:50%;flex:none;background:var(--panel2);border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font:800 13px Sora,sans-serif;overflow:hidden}.mc-item .av img{width:100%;height:100%;object-fit:cover}" +
    ".mc-item b{font-size:15px;display:block}.mc-item .sub{font-size:12.5px;color:var(--muted2);display:block}" +
    ".mc-new{width:100%;border:1.5px dashed #34345a;border-radius:14px;padding:11px;font-weight:600;color:var(--muted);background:none;margin:2px 0 8px}" +
    ".mc-foot{margin-top:16px;background:var(--panel2);border:1px solid var(--line);border-radius:16px;padding:12px;display:flex;gap:10px;align-items:center;text-decoration:none}.mc-foot b{font-size:14px;display:block}.mc-foot span{font-size:12px;color:var(--muted2)}";
  var BF = "<span class='bf-ring'><img src='img/black-feather.webp' width='30' height='30' alt=''></span>";
  function toHtml(s){ return String(s).replace(/\r/g, "").split(/\n{2,}/).filter(function(p){ return p.trim(); }).map(function(p){ return "<p>" + BN.esc(p.trim()).replace(/\n/g, "<br>") + "</p>"; }).join("") || "<p></p>"; }

  /* ---------- guest chat ---------- */
  var gHist = [], gBusy = false;
  function guest(el){
    el.innerHTML = "<style>" + CSS + "</style><div class='gc-shell'><p class='mono' style='margin:4px 4px 10px'>AI chat · guest</p><div class='gc-card'>" +
      "<div class='gc-top'><span class='bf-ring'><img src='img/black-feather.webp' width='42' height='42' alt='Black Feather'></span><div><b>Black Feather</b><span class='s'><i class='live-dot'></i>Blacknode guide</span></div><button class='gc-restart' type='button' id='gcRestart' aria-label='Restart conversation'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8'><path d='M21 12a9 9 0 1 1-2.64-6.36'/><path d='M21 3v6h-6'/></svg></button></div>" +
      "<div class='gc-msgs' id='gcMsgs' aria-live='polite'></div>" +
      "<div class='gc-chips' id='gcChips'><button type='button' data-q='What is Blacknode?'>What is Blacknode?</button><button type='button' data-q='What games can I play?'>What games can I play?</button><button type='button' data-q='How do I make a game?'>How do I make a game?</button><button type='button' data-q='Where are the docs?'>Where are the docs?</button></div>" +
      "<form class='gc-form' id='gcForm'><input id='gcInput' type='text' placeholder='Ask Black Feather anything…' autocomplete='off' maxlength='300' aria-label='Message Black Feather'><button type='submit' id='gcSend' disabled>Send</button></form></div>" +
      "<p class='gc-note'>Replies are AI-generated and may be wrong. Don't share personal info. <a href='#/signin' style='color:var(--pink)'>Sign in</a> for the members chat.</p></div>";
    var msgs = BN.$("#gcMsgs", el), input = BN.$("#gcInput", el), send = BN.$("#gcSend", el), chips = BN.$("#gcChips", el);
    function add(who, html){ var r = document.createElement("div"); r.className = "gc-msg" + (who === "me" ? " me" : ""); r.innerHTML = (who === "me" ? "" : BF) + "<div class='gc-bub'>" + html + "</div>"; msgs.appendChild(r); msgs.scrollTop = msgs.scrollHeight; return r; }
    function sync(){ send.disabled = !input.value.trim() || gBusy; }
    function start(){
      msgs.innerHTML = ""; gHist = []; chips.classList.remove("away");
      add("bf", "<p>Welcome to Blacknode.cx — I'm <strong>Black Feather</strong>, your guide to everything Blacknode. I can help you find games, point you to the right doc page, or answer questions about making, playing and hosting games.</p><p>What would you like to explore?</p>");
    }
    async function submit(v){
      v = (v || "").trim(); if (!v || gBusy) return;
      chips.classList.add("away");
      var me = add("me", "<p></p>"); me.querySelector("p").textContent = v;
      input.value = ""; gHist.push({ role: "user", content: v }); gBusy = true; sync();
      var t = add("bf", "<span class='typing' aria-label='Black Feather is typing'><i></i><i></i><i></i></span>");
      var reply = await BN.askBlackFeather(gHist.slice(-12));
      gHist.push({ role: "assistant", content: reply });
      t.querySelector(".gc-bub").innerHTML = toHtml(reply); msgs.scrollTop = msgs.scrollHeight;
      gBusy = false; sync();
    }
    BN.$("#gcForm", el).addEventListener("submit", function(e){ e.preventDefault(); submit(input.value); });
    input.addEventListener("input", sync);
    chips.addEventListener("click", function(e){ var b = e.target.closest("[data-q]"); if (b) submit(b.dataset.q); });
    BN.$("#gcRestart", el).addEventListener("click", start);
    start();
  }

  /* ---------- members chat ---------- */
  var mc = { uid: null, data: null, active: "main", busy: false };
  function mcKey(){ return "chats_" + mc.uid; }
  function mcLoad(){
    var u = BN.auth.current(); if (!u) return false;
    if (mc.uid === u.id && mc.data) return true;
    mc.uid = u.id;
    var saved = BN.store.get(mcKey(), null);
    mc.data = saved && saved.order && saved.t && saved.t.main ? saved : { order: ["main", "questions", "ideas"], t: { main: { title: "Black Feather — Blacknode Guide", sub: "Main chat", msgs: [] }, questions: { title: "Questions", sub: "Side chat", msgs: [] }, ideas: { title: "Game ideas", sub: "Side chat", msgs: [] } } };
    mc.active = "main"; return true;
  }
  function mcSave(){ var d = mc.data; d.order.forEach(function(id){ if (d.t[id].msgs.length > 60) d.t[id].msgs = d.t[id].msgs.slice(-60); }); BN.store.set(mcKey(), d); }
  function member(el){
    mcLoad();
    var u = BN.auth.current(), av = BN.avatar(u.avatar);
    el.innerHTML = "<style>" + CSS + "</style><div class='mc' id='mc'><div class='mc-scrim' id='mcScrim'></div>" +
      "<aside class='mc-drawer' id='mcDrawer' aria-label='Chats'><div class='dr-head'><h2 style='font-family:Sora,sans-serif;font-style:italic;text-transform:uppercase;margin:0;font-size:20px'>Chats</h2><button class='tb-btn' id='mcClose' type='button' aria-label='Close chats'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round'><path d='M18 6 6 18M6 6l12 12'/></svg></button></div>" +
      "<div class='mc-dscroll'><p class='dr-label'>Main chat</p><div id='mcMain'></div><p class='dr-label'>In this space</p>" +
      "<a class='mc-item' href='#/make'><span class='av' style='color:#67efff'>M</span><span><b>Make</b><span class='sub'>Build from the starter</span></span></a>" +
      "<a class='mc-item' href='#/play'><span class='av' style='color:#ff7ac0'>V</span><span><b>Game Vault</b><span class='sub'>Play games</span></span></a>" +
      "<p class='dr-label'>Side chats</p><button class='mc-new' type='button' id='mcNew'>+ &nbsp;New side chat</button><div id='mcSide'></div>" +
      "<a class='mc-foot' href='#/profiles/me'><span class='av' style='width:40px;height:40px;border-radius:50%;overflow:hidden;flex:none;border:1px solid var(--line);display:flex;align-items:center;justify-content:center'>" + (av ? "<img src='" + av.src + "' alt='' style='width:100%;height:100%;object-fit:cover'>" : BN.esc(BN.initials(u.name))) + "</span><div><b>" + BN.esc(u.name) + "</b><span>Preview account · Blacknode</span></div></a></div></aside>" +
      "<div class='mc-who'><button class='tb-btn' id='mcMenu' type='button' aria-label='Open chats' aria-controls='mcDrawer'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='M21 11.5a8.4 8.4 0 0 1-9 8.4 9.5 9.5 0 0 1-3.3-.7L3 21l1.8-4.6A8.3 8.3 0 0 1 3.6 11 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z'/></svg></button>" +
      "<span class='bf-ring'><img src='img/black-feather.webp' width='40' height='40' alt=''></span><div class='mc-id'><b>Black Feather</b><span id='mcSub'>Built-in assistant · Members chat</span></div><span class='mc-badge'>Preview</span></div>" +
      "<div class='mc-msgs' id='mcMsgs' aria-live='polite'><div class='mc-thread' id='mcThread'></div></div><p class='mc-err' id='mcErr' role='alert' hidden></p>" +
      "<form class='mc-comp' id='mcForm'><textarea id='mcInput' rows='1' maxlength='600' placeholder='Message' aria-label='Message Black Feather'></textarea><button class='mc-send' id='mcSend' type='submit' disabled aria-label='Send'><svg viewBox='0 0 24 24' fill='currentColor'><path d='M12 19a1 1 0 0 1-1-1V7.8l-3.6 3.6a1 1 0 1 1-1.4-1.4l5.3-5.3a1 1 0 0 1 1.4 0L18 10a1 1 0 1 1-1.4 1.4L13 7.8V18a1 1 0 0 1-1 1Z'/></svg></button></form></div>";
    var thread = BN.$("#mcThread", el), box = BN.$("#mcMsgs", el), input = BN.$("#mcInput", el), send = BN.$("#mcSend", el), drawer = BN.$("#mcDrawer", el), scrim = BN.$("#mcScrim", el);
    function welcome(id){ var first = String(BN.auth.current().name).split(" ")[0]; return id === "main" ? "Hi " + first + " — I'm Black Feather. Ask me anything, or tell me what you want to build." : "New side chat — what's on your mind?"; }
    function row(who, text){ var r = document.createElement("div"); r.className = "mc-row" + (who === "u" ? " user" : ""); if (who === "a") r.innerHTML = BF.replace(/30/g, "28"); var b = document.createElement("p"); b.className = "mc-bub " + who; b.textContent = text; r.appendChild(b); return r; }
    function scroll(){ box.scrollTop = box.scrollHeight; }
    function renderThread(){ var t = mc.data.t[mc.active]; if (!t.msgs.length) { t.msgs.push({ r: "a", t: welcome(mc.active) }); mcSave(); } thread.innerHTML = ""; t.msgs.forEach(function(m){ thread.appendChild(row(m.r, m.t)); }); BN.$("#mcSub", el).textContent = (mc.active === "main" ? "Built-in assistant" : t.title) + " · Members chat"; scroll(); }
    function item(id, ring){ var t = mc.data.t[id]; return "<button type='button' class='mc-item" + (id === mc.active ? " active" : "") + "' data-mc='" + id + "'><span class='av'>" + (ring ? "<img src='img/black-feather.webp' alt=''>" : BN.esc(t.title.charAt(0).toUpperCase())) + "</span><span><b>" + BN.esc(t.title) + "</b><span class='sub'>" + BN.esc(t.sub) + "</span></span></button>"; }
    function renderDrawer(){ BN.$("#mcMain", el).innerHTML = item("main", true); BN.$("#mcSide", el).innerHTML = mc.data.order.filter(function(id){ return id !== "main"; }).map(function(id){ return item(id, false); }).join(""); }
    function open(on){ drawer.classList.toggle("open", on); scrim.classList.toggle("on", on); }
    function sync(){ send.disabled = !input.value.trim() || mc.busy; }
    async function submit(v){
      v = (v || "").trim(); if (!v || mc.busy) return;
      var id = mc.active, t = mc.data.t[id];
      t.msgs.push({ r: "u", t: v }); thread.appendChild(row("u", v));
      input.value = ""; input.style.height = ""; mc.busy = true; sync();
      var typing = document.createElement("div"); typing.className = "mc-row"; typing.innerHTML = BF + "<p class='mc-bub a'><span class='typing' aria-label='Black Feather is typing'><i></i><i></i><i></i></span></p>"; thread.appendChild(typing); scroll();
      var hist = [{ role: "system", content: "The person is a signed-in member with a preview account. Members can use Make and Host." }].concat(t.msgs.slice(-12).map(function(m){ return { role: m.r === "u" ? "user" : "assistant", content: m.t }; }));
      var reply = await BN.askBlackFeather(hist);
      typing.remove(); mc.busy = false;
      t.msgs.push({ r: "a", t: reply }); if (mc.active === id && thread.isConnected) { thread.appendChild(row("a", reply)); scroll(); }
      mcSave(); sync();
    }
    BN.$("#mcForm", el).addEventListener("submit", function(e){ e.preventDefault(); submit(input.value); });
    input.addEventListener("input", function(){ input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 110) + "px"; sync(); });
    input.addEventListener("keydown", function(e){ if (e.key === "Enter" && !e.shiftKey && matchMedia("(pointer: fine)").matches) { e.preventDefault(); submit(input.value); } });
    BN.$("#mcMenu", el).addEventListener("click", function(){ open(true); });
    BN.$("#mcClose", el).addEventListener("click", function(){ open(false); });
    scrim.addEventListener("click", function(){ open(false); });
    drawer.addEventListener("click", function(e){ var b = e.target.closest("[data-mc]"); if (b) { mc.active = b.dataset.mc; renderDrawer(); renderThread(); open(false); } });
    BN.$("#mcNew", el).addEventListener("click", function(){ var n = mc.data.order.length - 2, id = "s" + Date.now(); mc.data.order.push(id); mc.data.t[id] = { title: "Side chat " + n, sub: "Side chat", msgs: [] }; mc.active = id; mcSave(); renderDrawer(); renderThread(); open(false); });
    renderDrawer(); renderThread(); sync();
  }
  BN.register({ id: "chat", route: "chat",
    mount: function(el){ if (BN.auth.current()) member(el); else guest(el); },
    onAuth: function(){ this.mount(document.getElementById("app")); }
  });
})();

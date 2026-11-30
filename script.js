(function () {
  "use strict";

  const pages = [
    { kicker: "A PARKER & PINE STORY", title: "Johnny Builds<br><em>to Mars</em>", text: "At bedtime, Johnny spotted a bright red dot blinking beyond the rooftops. It was Mars. He leaned closer to the window and made a very important decision: tomorrow, he would go there. Tap four stars to light the way.", hint: "Tap the twinkly stars", art: "night", badge: ["NIGHT WATCH", "Find the first clue"] },
    { kicker: "PAGE 2 · THE PLAN", title: "A mission needs<br><em>good supplies.</em>", text: "The next morning, Johnny searched the house for useful things. A helmet, some fuel, and a trusty tool tumbled into his rocket kit. His dog watched every choice with one raised eyebrow. Pack all three supplies.", hint: "Drag three supplies into the kit", art: "supplies", badge: ["SUPPLY RUN", "Build your field kit"] },
    { kicker: "PAGE 3 · GARAGE DAY", title: "Build it. Test it.<br><em>Hold on...</em>", text: "In the garage, Johnny bolted the pieces together. The rocket was lumpy, shiny, and wonderfully his. He held his hand over the engine and waited for the tiny humming sound to become a mighty one. Hold to charge it.", hint: "Hold to charge the rocket engine", art: "garage", badge: ["GARAGE LAB", "Power up the engine"] },
    { kicker: "PAGE 4 · BLAST OFF", title: "Three... two...<br><em>one!</em>", text: "Johnny climbed into the seat and buckled himself in. His dog gave him a look that said this plan needed more snacks and fewer explosions. Johnny grinned, pressed the big red button, and counted down.", hint: "Tap the rocket to launch", art: "launch", badge: ["LAUNCH PAD", "Ready for lift-off"] },
    { kicker: "PAGE 5 · THE LONG WAY UP", title: "Up past the clouds,<br><em>over the moon...</em>", text: "The rocket rose past the chimney smoke and the soft white clouds. Stars zipped by like tiny fireflies. Johnny held the steering wheel very carefully and pointed the nose toward the warm, red glow ahead. Swipe to guide him.", hint: "Swipe across the sky toward Mars", art: "space", badge: ["DEEP SPACE", "Follow the red planet"] },
    { kicker: "PAGE 6 · MARS", title: "A small step for<br><em>Johnny!</em>", text: "Poof! The rocket landed in a puff of cinnamon-colored dust. Johnny stepped onto Mars and looked at the quiet red hills. Then his stomach made a noise loud enough to echo in a crater. Find the missing snacks.", hint: "Tap and find the mystery snacks", art: "mars", badge: ["MARS LANDING", "Search the red soil"] },
    { kicker: "PAGE 7 · THE END", title: "Next time,<br><em>pack snacks.</em>", text: "Johnny had crossed space, landed on another world, and forgotten the most important part of every expedition: snacks. Luckily, his dog had packed extra in the secret pocket of the rocket kit. Johnny took a bite and watched Mars rise. Next time, he would make a list first.", hint: "You made it to Mars", art: "ending", badge: ["MISSION COMPLETE", "A very important lesson"] }
  ];

  let current = 0;
  let soundOn = true;
  let starsFound = 0;
  let dragged = null;
  let charging = false;
  let chargeTimer;
  let rewardTimer;
  const PROGRESS_KEY = "tablet-tale-progress-v1";
  const ROCKET_NAME_KEY = "tablet-tale-rocket-name-v1";
  const ROCKET_DESIGN_KEY = "tablet-tale-rocket-design-v1";
  let completed = loadProgress();
  let rocketName = loadRocketName();
  let rocketDesign = loadRocketDesign();
  const $ = (selector) => document.querySelector(selector);
  const art = $("#page-art");

  function loadProgress() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) || "[]");
      return pages.map((_, index) => saved[index] === true);
    } catch (error) {
      return pages.map(() => false);
    }
  }

  function saveProgress() {
    try { window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(completed)); } catch (error) { /* Local progress is an enhancement. */ }
  }

  function loadRocketName() {
    try { return (window.localStorage.getItem(ROCKET_NAME_KEY) || "").trim().slice(0, 24); } catch (error) { return ""; }
  }

  function saveRocketName(name) {
    rocketName = name.trim().slice(0, 24);
    try { window.localStorage.setItem(ROCKET_NAME_KEY, rocketName); } catch (error) { /* The story still works without storage. */ }
  }

  function loadRocketDesign() {
    const allowed = ["coral", "sage", "gold"];
    try { const saved = JSON.parse(window.localStorage.getItem(ROCKET_DESIGN_KEY) || "{}"); return { color: allowed.includes(saved.color) ? saved.color : "coral" }; } catch (error) { return { color: "coral" }; }
  }

  function saveRocketDesign() {
    try { window.localStorage.setItem(ROCKET_DESIGN_KEY, JSON.stringify(rocketDesign)); } catch (error) { /* The default design is still available. */ }
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[character]));
  }

  function markComplete(message) {
    if (completed[current]) return;
    completed[current] = true;
    saveProgress();
    updateHint(message);
    const reward = $("#reward-toast");
    reward.hidden = false;
    window.clearTimeout(rewardTimer);
    rewardTimer = window.setTimeout(() => { reward.hidden = true; }, 2200);
    $("#mission-fill").style.width = `${(completed.filter(Boolean).length / pages.length) * 100}%`;
    $("#next-button").classList.remove("locked");
    $("#next-button").setAttribute("aria-disabled", "false");
    $("#next-button").title = "Go to the next chapter";
    renderProgress();
  }

  function renderProgress() {
    $("#progress-copy").textContent = `${completed.filter(Boolean).length} / ${pages.length} discoveries`;
    $("#mission-fill").style.width = `${(completed.filter(Boolean).length / pages.length) * 100}%`;
    $(".mission-track").querySelectorAll("i").forEach((dot, index) => dot.classList.toggle("reached", completed[index]));
  }

  // Johnny and his dog use the same shape language on every page: warm orange shirt,
  // navy overalls, dark curls, and a russet dog with one folded ear.
  function characters(scene) {
    const johnny = `<g class="johnny johnny-${scene}">
      <ellipse cx="250" cy="306" rx="42" ry="10" class="character-shadow"/>
      <path d="M222 190h56l12 91h-80z" class="johnny-overalls" style="fill:url(#denim-${scene})"/>
      <path d="M228 194h44l-5 51h-34z" class="johnny-shirt" style="fill:url(#shirt-${scene})"/>
      <path d="M222 198h56l-3 10h-50z" class="overall-bib-shadow"/>
      <path d="M229 251h42v26h-42z" class="overall-pocket"/><path d="M233 257h34" class="pocket-seam"/>
      <circle cx="239" cy="203" r="2.5" class="overall-button"/><circle cx="261" cy="203" r="2.5" class="overall-button"/>
      <path d="M238 187v27M263 187v27" class="overall-straps"/>
      <path d="M233 275l-11 32h25l8-32M267 275l8 32h25l-15-32" class="johnny-boots" style="fill:url(#boots-${scene})"/>
      <path d="M226 302h18M277 302h18" class="boot-sole"/><path d="M229 287l16 4M274 291l17-4" class="boot-lace"/>
      <path d="M222 203l-26 39M278 203l26 26" class="johnny-arms" style="stroke:url(#skin-${scene})"/>
      <path d="M204 239l-9 9M296 228l9 9" class="shirt-cuffs"/>
      <circle cx="250" cy="143" r="50" class="johnny-face" style="fill:url(#skin-${scene})"/>
      <path d="M202 140c0-39 21-61 52-61 27 0 49 17 49 47-10-8-21-11-32-10-15 2-27-5-36-16-9 19-20 29-33 40z" class="johnny-hair" style="fill:url(#hair-${scene})"/>
      <path d="M213 126c-7-12-3-25 8-32M228 101c-2-16 8-25 19-29M249 96c5-15 17-21 28-19M273 98c10-12 23-11 30-2" class="hair-curls"/>
      <path d="M216 127q12-8 24-1M260 126q13-7 25 1" class="brow"/>
      <ellipse cx="233" cy="146" rx="5" ry="6" class="eye-white"/><ellipse cx="267" cy="146" rx="5" ry="6" class="eye-white"/>
      <circle cx="234" cy="147" r="2.5" class="face-feature"/><circle cx="266" cy="147" r="2.5" class="face-feature"/>
      <path d="M246 149q-3 11 4 13" class="nose"/><ellipse cx="220" cy="164" rx="8" ry="4" class="cheek"/><ellipse cx="280" cy="164" rx="8" ry="4" class="cheek"/>
      <path d="M239 169q11 9 22 0" class="face-smile"/><path d="M243 176q7 3 14 0" class="smile-highlight"/>
      <path d="M213 157q-7 5 1 10M287 157q7 5-1 10" class="ear" style="fill:url(#skin-${scene})"/>
      <path d="M220 105q11-19 28-22M253 86q19 1 29 14" class="hair-highlight"/>
    </g>`;
    const dog = `<g class="story-dog story-dog-${scene}">
      <ellipse cx="118" cy="307" rx="53" ry="10" class="character-shadow"/>
      <path d="M70 265c-2-44 18-73 56-73 35 0 56 27 53 72l-8 36H78z" class="dog-body" style="fill:url(#fur-${scene})"/>
      <path d="M86 239q37 18 75-2M87 254q35 16 68 1" class="dog-fur"/><path d="M105 271v25M145 271v25" class="dog-fur-lines"/>
      <path d="M79 206c-19-18-19-48-1-62 16 6 28 25 27 45M158 207c22-17 29-42 16-59-17 3-31 19-35 40" class="dog-ears" style="fill:url(#ear-${scene})"/>
      <circle cx="126" cy="191" r="42" class="dog-head" style="fill:url(#fur-${scene})"/>
      <path d="M96 190q28 27 59 0" class="dog-muzzle"/><circle cx="111" cy="187" r="5" class="dog-eye"/><circle cx="142" cy="187" r="5" class="dog-eye"/><circle cx="112" cy="186" r="2" class="eye-glint"/><circle cx="143" cy="186" r="2" class="eye-glint"/>
      <ellipse cx="126" cy="203" rx="10" ry="8" class="dog-nose"/><path d="M126 210q-7 11-16 5M126 210q7 11 16 5" class="dog-mouth"/><path d="M101 203l-20-3M101 208l-20 5M151 203l20-3M151 208l20 5" class="whiskers"/>
      <path d="M89 267v34M161 267v34" class="dog-legs"/><path d="M74 258q-29 3-32-22" class="dog-tail"/>
      <path d="M95 225h58" class="dog-collar"/><path d="M126 225l-5 9 5 7 5-7z" class="dog-tag"/>
      <path d="M91 216q10-26 30-34M138 181q18 9 23 28" class="dog-face-highlight"/>
    </g>`;
    const extra = scene === "look" ? `<path d="M333 145q23-25 48 0-25 34-48 0z" class="thought-bubble"/><circle cx="324" cy="174" r="7" class="bubble-dot"/><circle cx="310" cy="183" r="4" class="bubble-dot"/>` : "";
    return `<svg class="character-illustration character-scene-${scene}" viewBox="0 0 500 340" aria-label="Johnny and his dog"><defs><radialGradient id="skin-${scene}" cx="32%" cy="25%" r="80%"><stop offset="0" stop-color="#ffd0a4"/><stop offset=".55" stop-color="#dfa077"/><stop offset="1" stop-color="#a96357"/></radialGradient><linearGradient id="fur-${scene}" x1="20%" y1="5%" x2="86%" y2="100%"><stop offset="0" stop-color="#e3a16e"/><stop offset=".45" stop-color="#b87153"/><stop offset="1" stop-color="#754941"/></linearGradient><linearGradient id="ear-${scene}" x1="15%" y1="0" x2="88%" y2="100%"><stop offset="0" stop-color="#ad7052"/><stop offset="1" stop-color="#633f3d"/></linearGradient><linearGradient id="hair-${scene}" x1="10%" y1="0" x2="90%" y2="100%"><stop offset="0" stop-color="#5b4b63"/><stop offset=".5" stop-color="#30283d"/><stop offset="1" stop-color="#1d2031"/></linearGradient><linearGradient id="denim-${scene}" x1="15%" y1="0" x2="90%" y2="100%"><stop offset="0" stop-color="#7c9eaa"/><stop offset=".42" stop-color="#4f7183"/><stop offset="1" stop-color="#263f59"/></linearGradient><linearGradient id="shirt-${scene}" x1="15%" y1="0" x2="85%" y2="100%"><stop offset="0" stop-color="#f29a79"/><stop offset=".6" stop-color="#bd6d60"/><stop offset="1" stop-color="#804b51"/></linearGradient><linearGradient id="boots-${scene}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#71606a"/><stop offset="1" stop-color="#292638"/></linearGradient><filter id="character-light-${scene}" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="7" stdDeviation="4" flood-color="#2e2932" flood-opacity=".28"/></filter></defs><g filter="url(#character-light-${scene})">${johnny}${dog}${extra}</g><path d="M215 121q9-21 27-27M262 96q18 1 28 14" class="art-glint"/></svg>`;
  }

  function sound() {
    if (!soundOn) return;
    try {
      const context = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.frequency.value = 420;
      oscillator.type = "sine";
      gain.gain.setValueAtTime(0.04, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.16);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + 0.16);
    } catch (error) { /* Audio is an enhancement, not a requirement. */ }
  }

  function scientificOverlay(type) {
    const notes = {
      night: ["OBSERVATION 01", "MARS / 225M KM", "clear sky"],
      supplies: ["FIELD KIT", "OBJECTS COLLECTED", "household materials"],
      garage: ["WORKSHOP NOTE", "ENGINE TEST 03", "steady hands"],
      launch: ["FLIGHT LOG", "LIFTOFF / 21:07", "all systems curious"],
      space: ["TRANSIT NOTE", "ORBITAL PATH", "looking west"],
      mars: ["SPECIMEN NOTE", "MARS / SOL 01", "red soil observed"],
      ending: ["FIELD NOTE", "LESSON LEARNED", "pack a sandwich"]
    }[type];
    return `<div class="scientific-overlay" aria-hidden="true"><span class="annotation annotation-top">${notes[0]}</span><span class="annotation annotation-side">${notes[1]}</span><span class="annotation annotation-bottom">${notes[2]}</span><span class="annotation-line line-top"></span><span class="annotation-line line-side"></span><span class="compass-mark">N<br /><b>+</b></span><svg class="botanical-sketch" viewBox="0 0 100 100"><path d="M13 91C28 71 44 50 83 12M32 67c-3-17-10-23-21-26M46 50c-1-15 6-24 18-30M61 35c8-8 18-8 26-3"/><path d="M20 82l-11 3M28 70l-13-1M45 51l-11-9M59 37l-1-15"/></svg><span class="micro-dots"></span></div>`;
  }

  function sceneDetails(type) {
    const details = {
      night: `<svg class="scene-detail scene-detail-night" viewBox="0 0 500 340" aria-hidden="true"><path d="M0 278h500M28 278v-24h32v24M69 278v-45h42v45M404 278v-34h31v34M447 278v-16h25v16"/><path d="M69 233h42M76 240h28M404 244h31M410 252h20"/><path d="M132 51q18-21 37 0M141 48q8-9 17 0M370 83q19-23 37 0"/><path d="M135 52l-4-9m22 9 5-10m215 39-3-9m22 9 6-8"/></svg>`,
      supplies: `<svg class="scene-detail scene-detail-supplies" viewBox="0 0 500 340" aria-hidden="true"><path d="M37 242h117v55H37zM51 242v-25h89v25M59 217l15-19h50l15 19"/><path d="M61 259h68M61 272h50M175 233h58v64h-58zM183 249h42M183 263h31"/><path d="M345 235l29-28 30 28M359 235v62h31v-62M363 252h22M363 268h22M274 288h45"/><circle cx="286" cy="261" r="18"/><path d="M276 261h20M286 251v20"/></svg>`,
      garage: `<svg class="scene-detail scene-detail-garage" viewBox="0 0 500 340" aria-hidden="true"><path d="M38 74h117M49 91h98M53 110h91"/><path d="M64 74v36M91 74v36M119 74v36"/><path d="M354 90q18-28 36 0l-8 22h-20zM373 112v29M347 141h52M351 153h43"/><path d="M301 278h116M314 290h90"/><circle cx="315" cy="130" r="10"/><path d="M315 120v20M305 130h20"/></svg>`,
      launch: `<svg class="scene-detail scene-detail-launch" viewBox="0 0 500 340" aria-hidden="true"><path d="M44 68h112M44 81h83M363 47h77M378 59h47"/><path d="M80 110v56M68 154h25M375 104v59M363 146h25"/><circle cx="95" cy="211" r="34"/><path d="M95 177v68M61 211h68M72 188l46 46M118 188l-46 46"/><path d="M397 205q19-23 38 0"/></svg>`,
      space: `<svg class="scene-detail scene-detail-space" viewBox="0 0 500 340" aria-hidden="true"><ellipse cx="244" cy="170" rx="130" ry="46"/><ellipse cx="244" cy="170" rx="130" ry="46" transform="rotate(28 244 170)"/><path d="M74 93l10 22m-11-11 22-10M414 183l8 19m-10-9 20-9M157 40l6 15m-9-7 16-7"/><circle cx="112" cy="179" r="4"/><circle cx="401" cy="105" r="5"/></svg>`,
      mars: `<svg class="scene-detail scene-detail-mars" viewBox="0 0 500 340" aria-hidden="true"><path d="M0 277q75-44 151-2t145-3q95-38 204 3"/><path d="M38 258q18-22 38 0M102 285q23-34 45 0M388 267q20-28 41 0"/><ellipse cx="105" cy="252" rx="18" ry="7"/><ellipse cx="395" cy="248" rx="25" ry="8"/><path d="M77 252l-8-19m23 18 8-24M384 250l-5-22m26 22 9-18"/></svg>`,
      ending: `<svg class="scene-detail scene-detail-ending" viewBox="0 0 500 340" aria-hidden="true"><path d="M44 91q27-39 54 0M62 87q9-16 18 0M390 96q22-31 44 0"/><path d="M55 91l-7-15m26 15 8-16m304 21-7-13m25 13 7-14"/><path d="M105 274q38-23 74 0M335 274q39-23 76 0"/></svg>`
    };
    return details[type];
  }

  function renderArt(type) {
    const stars = ["12% 24%", "28% 12%", "46% 28%", "65% 16%", "80% 36%", "38% 45%", "72% 52%"];
    const scenes = {
      night: `<div class="sky-glow"></div><div class="moon"></div><div class="rooftop"></div><div class="window"></div>${characters("look")}${stars.map((position, index) => `<button class="star ${index < starsFound ? "found" : ""}" style="left:${position.split(" ")[0]};top:${position.split(" ")[1]}" data-star="${index}" aria-label="Star"></button>`).join("")}`,
      supplies: `<div class="supplies-surface"></div><div class="shelf"></div><div class="tool one" draggable="true" data-supply="tool"></div><div class="tool two" draggable="true" data-supply="fuel"></div><div class="tool three" draggable="true" data-supply="helmet"></div><div class="tape"></div><div class="garage-floor"></div><div class="rocket" id="kit-rocket"><div class="fin left"></div><div class="fin right"></div></div>${characters("carry")}`,
      garage: `<div class="supplies-surface"></div><div class="garage-floor"></div><div class="shelf"></div><div class="tool one"></div><div class="tape"></div><div class="rocket" id="charge-rocket"><div class="fin left"></div><div class="fin right"></div><div class="flame"></div></div>${characters("build")}<button class="charge-button" id="charge-button" type="button">HOLD TO CHARGE</button>`,
      launch: `<div class="supplies-surface"></div><div class="garage-floor"></div><div class="rocket launch-rocket rocket-design-${rocketDesign.color}" id="launch-rocket"><div class="fin left"></div><div class="fin right"></div><div class="flame"></div></div><div class="rocket-nameplate">${escapeHTML(rocketName || "JOHNNY-1")}</div>${characters("wave")}<div class="launch-burst">✦</div>`,
      space: `<div class="space-star">✦</div><div class="space-rocket"><div class="flame"></div><circle class="space-window" cx="0" cy="0" r="0"/></div><div class="mars"></div>${characters("fly")}`,
      mars: `<div class="mars"></div><div class="mars-ground"></div><div class="flag"></div>${characters("mars")}<button class="snack" data-snack="1" aria-label="Mystery snack"></button><button class="snack two" data-snack="2" aria-label="Mystery snack"></button><button class="snack three" data-snack="3" aria-label="Mystery snack"></button>`,
      ending: `<div class="heart">♥</div><div class="ending-flag"></div><div class="ending-nameplate rocket-design-${rocketDesign.color}">${escapeHTML(rocketName || "JOHNNY-1")}</div>${characters("celebrate")}`
    };
    art.className = `page-art art-${type}`;
    art.innerHTML = scenes[type];
    art.insertAdjacentHTML("beforeend", sceneDetails(type));
    art.insertAdjacentHTML("beforeend", scientificOverlay(type));
    art.querySelectorAll(".johnny, .story-dog").forEach((character) => character.addEventListener("click", (event) => {
      event.stopPropagation();
      character.classList.remove("character-cheer");
      void character.offsetWidth;
      character.classList.add("character-cheer");
      updateHint(character.classList.contains("johnny") ? "Johnny says: keep exploring!" : "Your space dog is cheering you on!");
      sound();
    }));

    if (type === "night") art.querySelectorAll("[data-star]").forEach((star) => star.addEventListener("click", () => {
      if (star.classList.contains("found")) return;
      star.classList.add("found"); starsFound += 1; sound();
      if (starsFound >= 4) markComplete("The stars are awake! Next chapter unlocked.");
    }));
    if (type === "supplies") {
      let suppliesCollected = 0;
      const showRocketNaming = () => {
        if (art.querySelector(".rocket-name-form")) return;
        art.insertAdjacentHTML("beforeend", `<form class="rocket-name-form"><label for="rocket-name-input">Build the finishing touch</label><p>Name Johnny's rocket and choose its stripe color.</p><div class="rocket-swatches" role="group" aria-label="Rocket stripe color"><button type="button" class="rocket-swatch coral ${rocketDesign.color === "coral" ? "selected" : ""}" data-rocket-color="coral" aria-label="Coral stripe"></button><button type="button" class="rocket-swatch sage ${rocketDesign.color === "sage" ? "selected" : ""}" data-rocket-color="sage" aria-label="Sage stripe"></button><button type="button" class="rocket-swatch gold ${rocketDesign.color === "gold" ? "selected" : ""}" data-rocket-color="gold" aria-label="Gold stripe"></button></div><div class="rocket-name-row"><input id="rocket-name-input" maxlength="24" placeholder="e.g. Star Sprout" autocomplete="off" required /><button type="submit">Save rocket</button></div><small>Your design will launch and land on Mars.</small></form>`);
        art.querySelector("#rocket-name-input").focus();
        art.querySelectorAll("[data-rocket-color]").forEach((swatch) => swatch.addEventListener("click", () => { rocketDesign.color = swatch.dataset.rocketColor; art.querySelectorAll("[data-rocket-color]").forEach((item) => item.classList.toggle("selected", item === swatch)); saveRocketDesign(); sound(); }));
        art.querySelector(".rocket-name-form").addEventListener("submit", (event) => {
          event.preventDefault();
          const input = art.querySelector("#rocket-name-input");
          if (!input.value.trim()) { input.focus(); return; }
          saveRocketName(input.value);
          markComplete(`Rocket named ${rocketName}! Next chapter unlocked.`);
        });
      };
      const collectSupply = (supply) => {
        if (!supply || supply.classList.contains("collected")) return;
        supply.classList.add("collected");
        suppliesCollected += 1;
        sound();
        if (suppliesCollected === 3) { updateHint("Field kit packed! Now name your rocket."); showRocketNaming(); }
        else updateHint(`${3 - suppliesCollected} more supplies for the kit.`);
      };
      art.querySelectorAll("[data-supply]").forEach((supply) => {
        supply.addEventListener("dragstart", () => { dragged = supply; });
        supply.addEventListener("touchstart", () => { supply.classList.add("picked"); window.setTimeout(() => supply.classList.remove("picked"), 300); });
      });
      art.addEventListener("pointerup", (event) => collectSupply(event.target.closest("[data-supply]")));
      art.addEventListener("click", (event) => collectSupply(event.target.closest("[data-supply]")));
      art.addEventListener("dragover", (event) => event.preventDefault());
      art.addEventListener("drop", (event) => { event.preventDefault(); collectSupply(dragged); dragged = null; });
    }
    if (type === "garage") {
      const button = $("#charge-button");
      button.addEventListener("pointerdown", () => { charging = true; button.textContent = "CHARGING..."; art.classList.add("charging"); chargeTimer = window.setTimeout(() => { button.textContent = "ENGINE READY!"; markComplete("Engine charged! Next chapter unlocked."); sound(); }, 1200); });
      ["pointerup", "pointerleave"].forEach((eventName) => button.addEventListener(eventName, () => { if (charging && button.textContent === "CHARGING...") { window.clearTimeout(chargeTimer); charging = false; button.textContent = "HOLD A LITTLE LONGER"; } }));
    }
    if (type === "launch") art.addEventListener("click", () => { art.classList.add("launched"); markComplete("Launch successful! Next chapter unlocked."); sound(); });
    if (type === "space") {
      let startX;
      art.addEventListener("pointerdown", (event) => { startX = event.clientX; });
      art.addEventListener("pointerup", (event) => { if (startX !== undefined && Math.abs(event.clientX - startX) > 30) { art.classList.add("warp"); markComplete("Course set for Mars! Next chapter unlocked."); sound(); } });
    }
    if (type === "mars") { let snacksFound = 0; art.querySelectorAll(".snack").forEach((snack) => snack.addEventListener("click", () => { if (snack.classList.contains("collected")) return; snack.classList.add("collected"); snacksFound += 1; sound(); if (snacksFound === 3) markComplete("All snacks found! Next chapter unlocked."); else updateHint(`${3 - snacksFound} more snack${3 - snacksFound === 1 ? "" : "s"} to find.`); })); }
    if (type === "ending") markComplete("Mission complete! You made it to Mars.");
  }

  function updateHint(text) {
    $("#hint-text").textContent = text;
    $("#interaction-hint").classList.add("complete");
  }
  function render() {
    const page = pages[current];
    $("#page-label").textContent = `Page ${current + 1} of ${pages.length}`;
    $("#page-number").textContent = String(current + 1).padStart(2, "0");
    $("#page-kicker").innerHTML = page.kicker;
    $("#page-title").innerHTML = page.title;
    $("#page-text").textContent = page.text;
    $("#hint-text").textContent = page.hint;
    $("#reader-status").textContent = "AI reader ready";
    $("#interaction-hint").classList.remove("complete");
    $("#badge-title").textContent = page.badge[0];
    $("#badge-copy").textContent = page.badge[1];
    $("#mission-fill").style.width = `${(completed.filter(Boolean).length / pages.length) * 100}%`;
    renderProgress();
    $("#next-button").classList.toggle("locked", current < pages.length - 1 && !completed[current]);
    $("#next-button").setAttribute("aria-disabled", String(current < pages.length - 1 && !completed[current]));
    $("#next-button").title = current < pages.length - 1 && !completed[current] ? "Complete this activity to continue" : "Go to the next chapter";
    $("#prev-button").disabled = current === 0;
    $("#next-button").innerHTML = current === pages.length - 1 ? "<span>Read again</span><span>↻</span>" : "<span>Next</span><span>→</span>";
    $("#progress-dots").innerHTML = pages.map((_, index) => `<button class="${index === current ? "active" : ""}" aria-label="Go to page ${index + 1}" data-page="${index}"></button>`).join("");
    $(".book").classList.remove("page-enter");
    void $(".book").offsetWidth;
    $(".book").classList.add("page-enter");
    renderArt(page.art);
    window.requestAnimationFrame(() => {
      const copy = $(".page-copy");
      $("#story-scroll-cue").hidden = copy.scrollHeight <= copy.clientHeight + 8;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openContents() {
    $("#contents-list").innerHTML = pages.map((page, index) => { const locked = index > 0 && !completed[index - 1]; return `<button class="contents-item ${index === current ? "current" : ""} ${locked ? "locked" : ""}" data-page="${index}" ${locked ? "disabled" : ""}><b>0${index + 1}</b><span>${page.kicker.replace(/PAGE \d+ · |A PARKER & PINE STORY/, "")}</span><em>${locked ? "Locked" : index === current ? "Here" : "Open"}</em></button>`; }).join("");
    $("#contents-modal").hidden = false;
  }

  function readPage() {
    if (!window.speechSynthesis) { updateHint("Read this page with a grown-up."); return; }
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      $("#read-label").textContent = "Read this page aloud";
      $("#reader-status").textContent = "AI reader paused";
      return;
    }
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(`${pages[current].title.replace(/<[^>]+>/g, "")}. ${pages[current].text}`);
    speech.rate = 0.88;
    speech.pitch = 1.05;
    speech.onstart = () => { $("#read-label").textContent = "Stop reading"; $("#reader-status").textContent = "AI reader is speaking"; };
    speech.onend = () => { $("#read-label").textContent = "Read this page aloud"; $("#reader-status").textContent = "AI reader ready"; };
    window.speechSynthesis.speak(speech);
  }

  $("#cover-scene").innerHTML = `<div class="cover-mars"></div><div class="cover-moon"></div><div class="cover-orbit"></div><div class="cover-rocket"><i></i><b></b><em></em></div><div class="cover-roof"></div>${characters("cover")}`;
  $("#open-story").addEventListener("click", () => { $("#title-screen").classList.add("hidden"); document.body.classList.add("story-started"); sound(); });
  $("#cover-sound").addEventListener("click", () => { soundOn = !soundOn; $("#cover-sound").textContent = soundOn ? "Sound on" : "Sound off"; $("#sound-toggle").classList.toggle("muted", !soundOn); });
  $("#read-button").addEventListener("click", readPage);
  $(".page-copy").addEventListener("scroll", () => { $("#story-scroll-cue").hidden = $(".page-copy").scrollTop > 12; });
  $("#next-button").addEventListener("click", () => { if (current < pages.length - 1 && !completed[current]) { updateHint("Complete the activity above to unlock the next chapter."); return; } current = (current + 1) % pages.length; sound(); render(); });
  $("#prev-button").addEventListener("click", () => { if (current) { current -= 1; sound(); render(); } });
  $("#contents-button").addEventListener("click", openContents);
  $("#map-button").addEventListener("click", openContents);
  $("#modal-close").addEventListener("click", () => { $("#contents-modal").hidden = true; });
  $("#contents-modal").addEventListener("click", (event) => { const button = event.target.closest("[data-page]"); if (button && !button.disabled) { current = Number(button.dataset.page); $("#contents-modal").hidden = true; render(); } });
  $("#sound-toggle").addEventListener("click", () => { soundOn = !soundOn; $("#sound-toggle").classList.toggle("muted", !soundOn); $("#sound-toggle").setAttribute("aria-pressed", soundOn); });
  $("#progress-dots").addEventListener("click", (event) => { const button = event.target.closest("[data-page]"); if (button) { current = Number(button.dataset.page); render(); } });
  document.addEventListener("keydown", (event) => { if (event.key === "ArrowRight") $("#next-button").click(); if (event.key === "ArrowLeft") $("#prev-button").click(); if (event.key === "Escape") $("#contents-modal").hidden = true; });
  render();
}());

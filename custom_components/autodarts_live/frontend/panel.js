// Autodarts Live · integrated sidebar panel
const orange = "#ff8500";
class DartPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `<style>
.ck-line {display:grid;grid-template-columns:clamp(115px,15vw,200px) repeat(var(--cols),minmax(0,1fr)) clamp(58px,7vw,100px);align-items:center;text-align:center;padding:9px 5px;border-radius:13px;border:1px solid #ffffff14;background:#ffffff09;margin-bottom:6px}
.ck-line.ad-current {background:rgba(var(--rgb-primary-color),.17);border-color:var(--primary-color)}
.ck-head {position:sticky;top:0;background:#14181e;z-index:1;font-size:clamp(22px,2.4vw,40px);line-height:1.12}
.ck-head b:last-of-type {font-size:.8em}
.ck-name {display:grid;text-align:left;padding-left:6px;gap:4px;font-size:clamp(14px,1.6vw,23px)}
.ck-name b {overflow:hidden;text-overflow:ellipsis}
.ck-name small {opacity:.75}
.ck-score {font-size:clamp(22px,3vw,40px)}
.ck-stack {display:grid;grid-template-columns:100%;gap:4px;justify-items:center}
.ck-stack i {width:min(76%,160px);height:clamp(12px,1.2vw,22px);border-radius:4px;background:#414751;box-sizing:border-box}
.ck-stack .missing {background:transparent;border:1px solid #ffffff21}
.ck-stack .hit {background:#facc15}
.ck-stack .closed {background:#4ade80}
@keyframes dartRotate { to { transform: rotate(360deg); } }
.ad-game {display:grid;grid-template-rows:1fr auto auto;gap:14px;align-items:center;font-variant-numeric:tabular-nums}
.ad-panels {display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:center;min-width:0}
.ad-player,.ad-row span {overflow:hidden;white-space:nowrap;text-overflow:ellipsis;max-width:100%;font-weight:900}
.ad-player {font-size:clamp(22px,3.5vw,44px);margin-bottom:14px}
.ad-main {font-size:clamp(48px,11vh,110px);font-weight:950;line-height:1.1;color:var(--primary-color)}
.ad-game strong {font-size:clamp(20px,3vw,34px)}
.ad-note {color:#ffd47c;font-weight:700;margin-top:6px}
.ad-list {min-width:0;max-height:clamp(180px,40vh,360px);overflow-y:auto;text-align:left}
.ad-row {display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:12px;align-items:center;background:#ffffff0b;border:1px solid #ffffff14;margin-top:6px;padding:10px;border-radius:12px;font-size:clamp(16px,2vw,24px)}
.ad-row small {opacity:.78}
.ad-current {background:rgba(var(--rgb-primary-color),.2);border-color:var(--primary-color)}
@media(max-width:680px){.ad-panels {grid-template-columns:minmax(0,1fr)}}
@keyframes dartPulse { 50% { opacity: .4; } }
@keyframes confettiFall { from { transform: translateY(-30px) rotate(0deg); } to { transform: translateY(560px) rotate(720deg); } }
@keyframes trophyGlow { 50% { filter: drop-shadow(0 0 25px #ffd700); transform: scale(1.08); } }
.dart-ring { transform-origin: 150px 150px; animation: dartRotate 8s linear infinite; }
.dart-bull { animation: dartPulse 2.5s ease-in-out infinite; }
.ad-label { font-size: 13px; font-weight: 800; letter-spacing: 2px; opacity: .65; }
.ad-stat { display:flex; flex-direction:column; align-items:center; justify-content:center; min-width:0; }
.ad-confetti { position:absolute; top:-20px; width:8px; height:14px; animation:confettiFall 4s linear infinite; pointer-events:none; }
.ad-trophy { animation:trophyGlow 2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) { .dart-ring,.dart-bull,.ad-confetti,.ad-trophy { animation:none; } .ad-confetti { display:none; } }

:host{display:block;height:100%;overflow:auto;background:#030611;container-type:inline-size;color:white;font:700 16px Arial,sans-serif}
:host(:fullscreen){background:#030611;display:grid;align-content:safe center;justify-content:center;grid-template-columns:min(100vw,142vh);overflow:auto}
section{container-type:inline-size;position:relative;overflow:hidden;border-radius:1.6cqw;background:#060b18;color:white;line-height:1.1;text-align:center;--glow:rgba(var(--rgb-primary-color),.48);--lit:color-mix(in srgb,var(--primary-color),white 16%)}
header,footer,.row,.who{display:flex;align-items:center}
header{padding:.85cqw 2.5cqw;gap:2cqw;border-bottom:1px solid #ffffff30;background:#030711;font-size:2.5cqw}
header,.game{font-family:Impact,"Arial Black",Arial,sans-serif;font-style:italic;font-weight:1000;text-transform:uppercase}
em{color:var(--lit)}header span{flex:1;font-size:1.95cqw}
button{color:white;background:none;border:0;cursor:pointer;font:inherit;padding:0;min-width:28px;min-height:30px}
button svg{width:max(19px,3cqw);vertical-align:middle}
aside{position:absolute;right:1%;top:0;z-index:5;background:#141e30;padding:15px;border:1px solid #586581;border-radius:12px;box-shadow:0 10px 24px #000}
aside label{display:flex;align-items:center;gap:12px}aside button{margin:8px 8px 0;font-size:14px}
article{background:radial-gradient(ellipse at 2% 72%,rgba(var(--rgb-primary-color),.28),transparent 40%),radial-gradient(ellipse at 86% 59%,#31245388,transparent 44%),linear-gradient(125deg,#101d39,#040813 52%,#101833)}
.other{padding:2cqw}
.arena{position:relative;padding:1.6cqw 4cqw .8cqw;isolation:isolate}
.arena:before{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 50% 0,#e5f7ff 0%,#75baff77 2%,transparent 12%) 0 0/20% 100%}
.who{font-size:4cqw;gap:1cqw;white-space:nowrap}
.who b{flex:1;min-width:0;text-align:left;padding:.18em .23em .18em 0;line-height:1.24;white-space:normal;overflow-wrap:anywhere;font-weight:900} .who .tag,.who .slot{flex:none} @container(max-width:500px){.who b{font-size:4.6cqw}}
.tag,.total{background:var(--primary-color);color:var(--ink);clip-path:polygon(10% 0,100% 0,90% 100%,0 100%);padding:.55cqw 3cqw}
.who .tag{font-size:3cqw}
.slot{margin-left:auto;font-size:2.1cqw}
.dots{display:flex;justify-content:center;gap:1cqw;margin-top:1cqw}
.dots i{width:1.2cqw;height:1.2cqw;background:#ffffff55;border-radius:50%}
.dots .on{background:var(--primary-color);box-shadow:0 0 1.4cqw var(--lit)}
.row{height:28cqw;justify-content:space-between}
.points{width:58%;font-size:34cqw;letter-spacing:-.07em;transform:skew(-3deg) scaleX(.86);text-shadow:0 0 1cqw var(--primary-color),0 0 5cqw var(--glow);line-height:1}
.side{width:31%;font-size:2.85cqw}
.side strong{display:block;font-size:6.5cqw;margin:.25cqw 0 1.4cqw}
.side .tag{margin-top:1.4cqw;font-size:7cqw;overflow-wrap:anywhere}
.dart{position:absolute;z-index:-1;left:40%;top:21%;width:32%;height:77%;filter:drop-shadow(0 1cqw 1cqw #000)}
footer{border-top:.5cqw solid var(--primary-color);font-size:2.3cqw;background:#050b19cc}
footer>div{flex:1;padding:.75cqw 0}
footer b{display:block;font-size:5.4cqw;line-height:1.12}
footer>div+div{border-left:2px solid var(--primary-color);transform:skew(-10deg)}
footer .total{flex:1.27;transform:none;clip-path:polygon(13% 0,100% 0,100% 100%,0 100%);padding-left:2cqw}
@container(max-width:500px){header{font-size:3cqw}header span{font-size:2.6cqw}.arena{padding-block:2cqw}.row{height:32cqw}.side{font-size:3.3cqw}footer{font-size:3cqw}footer b{font-size:7cqw}}

.roster{display:grid;grid-template-columns:repeat(var(--count),minmax(0,1fr));gap:.65cqw;padding:.85cqw 2cqw;background:#060b17}
.seat{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:.22cqw;padding:.4cqw .26cqw;background:#121b2d;border:1px solid #ffffff20;border-radius:.65cqw;color:#c9d4e5;overflow-wrap:anywhere}
.seat span{font:800 max(10px,1.42cqw)/1.2 Arial,sans-serif;max-width:100%}
.seat b{font-size:max(15px,3.05cqw);font-variant-numeric:tabular-nums;line-height:1.03}
.seat.current{color:var(--ink);background:var(--primary-color);border-color:var(--lit);box-shadow:0 0 1cqw var(--glow)}
.seat.current b:before{content:'▶';font:normal .5em Arial;vertical-align:middle;margin-right:.45em}
@container(max-width:620px){.roster{grid-template-columns:repeat(min(3,var(--count)),minmax(0,1fr))}.seat{padding:3px 1px}}
dialog{color:white;background:#101829;border:1px solid #42516a;border-radius:16px;box-sizing:border-box}
dialog::backdrop{background:#010512df}
#screen{width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;inset:0;padding:0;border:none;border-radius:0;background:#030611}
#screen[open]{display:grid;align-content:safe center;justify-content:center;grid-template-columns:min(100vw,142vh);overflow:auto}
#lights{width:min(580px,97vw);max-height:94vh;padding:18px;text-align:left;font:600 14px/1.6 Arial;color:#c5cfdf}
#lights [hidden]{display:none!important}
#lights .modes{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px}
#lights h2{margin:0 0 12px;color:white;font-size:19px}
#lights :is(button,input,select){accent-color:var(--accent);border:1px solid #ffffff25;background:#202c42;color:white;padding:8px;border-radius:10px;font-size:14px;min-height:38px;box-sizing:border-box}
#lights :is(select,input[type=search]){width:100%;display:block;margin:4px 0 12px}
#lights input[type=range]{width:58%;vertical-align:middle}
#lights input[type=checkbox]{vertical-align:middle;width:18px;margin:0 8px}
#lights .effects{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0 10px}
#lights .effects button{text-align:left;font-size:13px;overflow-wrap:anywhere}
#lights ha-icon{--mdc-icon-size:16px}
#lights button.hot{background:var(--accent);color:var(--ink,#081323)}
#lights .lamps{overflow:auto;max-height:170px;background:#ffffff09;border-radius:10px}
#lights label{display:block;cursor:pointer}
#lights small{font-weight:400;color:#adbbd1}
#lights .bar,#lights .rule{display:flex;justify-content:flex-end;gap:6px;background:#101829;padding:6px 0}
#lights .bar{position:sticky;bottom:-18px;padding:12px 0}
#lights .rule button:first-child{flex:1}
#lights output,#warn{color:#ffbc74}
@media(max-width:450px){#lights .effects{grid-template-columns:repeat(2,1fr)}}
</style><section><header><div><em>➤</em> AUTODARTS <em>LIVE</em></div><span></span><button aria-label="Vollbild"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/></svg></button><button aria-label="Einstellungen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path stroke-width="4" d="M12 1V5M12 19V23M1 12H5M19 12H23M4 4L7 7M17 17L20 20M4 20L7 17M17 7L20 4"/></svg></button></header><aside hidden><label>Grundfarbe <input type=color></label><button>Standard</button><button>Fertig</button></aside><article></article></section><dialog id="screen"></dialog><dialog id="lights"></dialog>`;
    const q = (x) => this.shadowRoot.querySelector(x);
    this.box = q("section");
    this.input = q("input");
    this.body = q("article");
    this.titleEl = q("header span");
    const [full, gear, reset, done] =
      this.shadowRoot.querySelectorAll("button");
    this.menu = document.createElement("ha-menu-button");
    q("header").prepend(this.menu);
    const screen = q("#screen");
    screen.onclose = () => {
      this.shadowRoot.insertBefore(this.box, screen);
      full.setAttribute("aria-pressed", "false");
    };
    full.onclick = () => {
      if (screen.open) {
        screen.close();
        return;
      }
      screen.append(this.box);
      screen.showModal();
      full.setAttribute("aria-pressed", "true");
    };
    const light = document.createElement("button");
    light.textContent = "Lichtsteuerung";
    light.id = "editor";
    q("aside").append(light);
    light.onclick = () => {
      q("aside").hidden = true;
      this.editor();
    };
    gear.onclick = () => (q("aside").hidden = false);
    done.onclick = () => (q("aside").hidden = true);
    this.input.oninput = () => this.paint(this.input.value, true);
    reset.onclick = () => this.paint(this.initial, true);
    this.switcher = document.createElement("button");
    this.switcher.textContent = "Board wechseln";
    this.switcher.hidden = true;
    q("aside").append(this.switcher);
    this.switcher.onclick = () => {
      q("aside").hidden = true;
      this.choose(null);
    };
    try {
      this.selected = localStorage.getItem("autodarts.sidebar.board");
    } catch {}
    this.setConfig({});
  }
  set narrow(value) {
    this.menu.narrow = value;
  }
  choose(id) {
    this.selected = id;
    try {
      if (id) localStorage.setItem("autodarts.sidebar.board", id);
      else localStorage.removeItem("autodarts.sidebar.board");
    } catch {}
    this.requestUpdate();
  }
  paint(c, save) {
    if (!/^#[a-f0-9]{6}$/i.test(c)) c = orange;
    this.input.value = c;
    const rgb = c
        .slice(1)
        .match(/../g)
        .map((x) => parseInt(x, 16)),
      [r, g, b] = rgb.map((x) => (x / 255) ** 2.2);
    for (const [k, v] of Object.entries({
      "--primary-color": c,
      "--rgb-primary-color": rgb.join(","),
      "--ink":
        0.2126 * r + 0.7152 * g + 0.0722 * b > 0.18 ? "#070a12" : "white",
    }))
      this.box.style.setProperty(k, v);
    if (save)
      try {
        localStorage.setItem(this.key, c);
      } catch {}
  }
  disconnectedCallback() {
    this.shadowRoot.querySelectorAll("dialog[open]").forEach((x) => x.close());
    clearTimeout(this._adLiveMemory?.timer);
  }
  resolve() {
    const boards = new Map();
    for (const entity of Object.values(this.h.states)) {
      const a = entity.attributes;
      if (a?.autodarts_entry) boards.set(a.autodarts_entry, entity);
      if (a?.autodarts_board && !boards.has(a.autodarts_board)) {
        boards.set(a.autodarts_board, {
          state: this.h.states[a.fields?.playing]?.state || "unavailable",
          attributes: { ...a, autodarts_entry: a.autodarts_board },
        });
      }
    }
    this.options = [...boards.values()];
    this.switcher.hidden = boards.size < 2;
    const e = boards.size === 1 ? this.options[0] : boards.get(this.selected);
    const id = e?.attributes.autodarts_entry;
    if (this.board !== id) {
      clearTimeout(this._adLiveMemory?.timer);
      this._adLiveMemory = null;
      this.started = false;
      this.last = null;
      this.board = id;
      this.shadowRoot.querySelector("#lights[open]")?.close();
    }
    if (!e) return null;
    const states = {},
      names = {
        playing: "spiel_aktiv",
        online: "live_daten",
        bust: "uberworfen",
        mode: "spielmodus",
        count: "spieleranzahl",
        base: "startpunkte",
        active: "aktiver_spieler",
        active_index: "aktiver_spieler_index",
        round: "runde",
        out: "out_modus",
        thrower: "werfer_der_aufnahme",
        winner: "gewinner",
        turn: "aufnahme",
        dart1: "pfeil_1",
        dart2: "pfeil_2",
        dart3: "pfeil_3",
        guide: "checkout_vorschlag",
        remaining: "restpunkte",
        points: "punktestand",
        target: "rundenziel",
        shanghai: "shanghai_erzielt",
        halved: "bermuda_punkte_halbiert",
      };
    for (const [k, id] of Object.entries(e.attributes.fields || {})) {
      const name =
        names[k] ||
        k
          .replace(/^p(\d+)_/, "spieler_$1_")
          .replace(/_darts$/, "_pfeile")
          .replace(/_remaining$/, "_restpunkte");
      states[String(id).split(".")[0] + ".ad_" + name] = this.h.states[id];
    }
    return [{ ...e, entity_id: "binary_sensor.ad_spiel_aktiv" }, states];
  }
  animate(c) {
    if (!c || Date.now() - c.time * 1000 > 2100 || c.time === this.cue) return;
    this.cue = c.time;
    for (const [event, value, id] of c.items) {
      const el = this.body.querySelector('[data-player="' + Number(id) + '"]');
      if (!el) continue;
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      el.animate(
        [
          { background: "#a31532" },
          { background: "#361221" },
          { background: "#a31532" },
        ],
        { duration: reduced ? 1900 : 950, iterations: reduced ? 1 : 2 },
      );
      if (event === "killer" && !reduced)
        el.querySelector("strong")?.animate(
          [
            { transform: "scale(1.5)", display: "inline-block" },
            { transform: "scale(1)", display: "inline-block" },
          ],
          1100,
        );
      if (event === "gotcha") {
        const name = el.querySelector("span"),
          score = el.querySelector("b"),
          orig = name.textContent,
          start = performance.now();
        name.textContent = "GOTCHA!";
        const draw = (t) => {
          if (!el.isConnected) return;
          score.textContent = reduced
            ? "0"
            : Math.max(0, Math.round(value * (1 - (t - start) / 1250)));
          if (t - start < 1950) requestAnimationFrame(draw);
          else name.textContent = orig;
        };
        requestAnimationFrame(draw);
      }
    }
  }
  async editor() {
    const d = this.shadowRoot.querySelector("#lights"),
      board = this.board;
    const call = (action, rules = []) =>
      this.h.callWS({ type: "autodarts_live/lights", board, action, rules });
    d.style.setProperty("--accent", this.input.value);
    d.style.setProperty("--ink", this.box.style.getPropertyValue("--ink"));
    d.innerHTML = "<button autofocus>Schließen</button> Lade Lichtregeln …";
    d.querySelector("button").onclick = () => d.close();
    d.showModal();
    const esc = (x) =>
      String(x)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll('"', "&quot;");
    const q = (x) => d.querySelector(x);
    const fx = {
      color: "Farbe",
      blink: "Blinken",
      flash: "Aufblitzen",
      pulse: "Pulsieren",
      heart: "Herzschlag",
      strobe: "Stroboskop",
      fade: "Ausblenden",
      two: "Zwei Farben",
      rainbow: "Regenbogen",
      wave: "Regenbogen-Welle",
      confetti: "Konfetti",
      chase: "Lauflicht",
      sparkle: "Funkeln",
      police: "Polizei",
      fire: "Feuer",
      storm: "Gewitter",
      lamp: "Lampen-Effekt",
      preset: "WLED-Preset",
    };
    const icons =
      "palette alarm-light flash pulse heart-pulse lightning-bolt weather-sunset swap-horizontal looks waves party-popper dots-horizontal creation car-emergency fire weather-lightning lightbulb tuning".split(
        " ",
      );
    const events = {
      start: "Spielstart",
      change: "Spielerwechsel",
      single: "Single",
      double: "Double",
      triple: "Triple",
      bull: "Bull 25",
      centre: "Bullseye 50",
      miss: "Fehlwurf",
      bust: "Bust",
      twentysix: "26 Punkte",
      points: "Benutzerdefinierte Punktzahl",
      score: "Aufnahme genau",
      minimum: "Aufnahme ab",
      same: "Dreimal dasselbe Feld",
      bulls: "Drei Bullseyes",
      checkout: "Checkout",
      high: "High Finish ab 100",
      fish: "Big Fish · 170 Finish",
      nine: "Neun-Darter",
      leg_won: "Leg gewonnen",
      set_won: "Satz gewonnen",
      match_won: "Spiel gewonnen",
      end: "Match beendet",
      gotcha: "Gotcha",
      killer: "Killer erreicht",
      out: "Ausgeschieden",
      closed: "Cricket · Feld geschlossen",
      marks: "Cricket · Nine Marks",
      shanghai: "Shanghai",
      halved: "Bermuda · halbiert",
    };
    const opts = (o) =>
      Object.entries(o)
        .map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`)
        .join("");
    const variants = ["X01","Gotcha","Cricket","Killer","Shanghai","Bermuda"];
    const ops = {eq:"Genau (=)",gt:"Größer als (>)",ge:"Mindestens (≥)",lt:"Kleiner als (<)",le:"Höchstens (≤)",between:"Zwischen (inklusive)"};
    const restricted = r => ["twentysix","points"].includes(r.event);
    const summary = r => {
      const mode = r.modes?.length ? r.modes.join(", ") : restricted(r) ? "X01, Gotcha" : "Alle";
      const what = r.event === "points" ? ops[r.op || "eq"] + " " + r.value + (r.op === "between" ? " bis " + r.upper : "")
        : events[r.event] + (["score","minimum"].includes(r.event) ? " " + r.value : "");
      return mode + " · " + what;
    };
    let rules;
    const error = (e) => {
      const p = q("output") || d.appendChild(document.createElement("output"));
      p.textContent = e.message || String(e);
    };
    const save = async (a) => {
      try {
        rules = await call("save", a);
        list();
      } catch (e) {
        error(e);
      }
    };
    function list() {
      d.innerHTML =
        "<h2>Lichtsteuerung</h2>" +
        rules
          .map(
            (r, i) =>
              `<div class="rule"><button data-edit="${i}">${esc(summary(r))} · ${esc(fx[r.fx])} (${r.lights.length})</button><button data-toggle="${i}">${r.enabled ? "Aktiv" : "Aus"}</button><button data-del="${i}">Löschen</button></div>`,
          )
          .join("") +
        '<output></output><div class="bar"><button id="close">Schließen</button><button class="hot" id="add">+ Neuer Lichteffekt</button></div>';
      q("#close").onclick = () => d.close();
      q("#add").onclick = () => edit(rules.length);
      rules.forEach((r, i) => {
        q('[data-edit="' + i + '"]').onclick = () => edit(i);
        q('[data-toggle="' + i + '"]').onclick = () =>
          save(rules.map((x) => (x === r ? { ...x, enabled: !r.enabled } : x)));
        q('[data-del="' + i + '"]').onclick = () => {
          if (confirm("Regel löschen?")) save(rules.filter((x) => x !== r));
        };
      });
    }
    const edit = (i) => {
      const r = structuredClone(
        rules[i] || {
          event: "score",
          value: 180,
          fx: "color",
          colors: ["#ff2200", "#0066ff"],
          speed: 3,
          brightness: 100,
          duration: 5,
          after: "restore",
          enabled: true,
          lights: [],
          option: "",
          preset: "",
        },
      );
      r.modes ??= [];
      r.op ??= "eq";
      r.upper ??= 180;
      const all = Object.values(this.h.states),
        lamps = all
          .filter((x) => x.entity_id.startsWith("light."))
          .sort((a, b) => a.entity_id.localeCompare(b.entity_id));
      const presets = all.filter(
        (x) =>
          x.entity_id.startsWith("select.") &&
          (/preset/i.test(x.entity_id) ||
            this.h.entities?.[x.entity_id]?.translation_key === "preset"),
      );
      d.innerHTML = `<h2>${rules[i] ? "Lichteffekt bearbeiten" : "Neuer Lichteffekt"}</h2>Spielvarianten<div class="modes"></div>
   Ereignis<select id="event">${opts(events)}${[0, 100, 120, 140, 170, 180].map((v) => '<option value="p' + v + '">' + v + " Punkte (genau)</option>").join("")}</select>
   <select aria-label="Vergleich" id="op">${opts(ops)}</select>
   <div id="val">Wert <input type="number" min="0" max="180" value="${r.value}"> <small></small></div>
   <div id="upper">Bis einschließlich <input type="number" min="0" max="180" value="${r.upper}"></div>
   Effekt<div class="effects">${Object.entries(fx)
     .map(
       ([v, t], j) =>
         `<button data-fx="${v}"><ha-icon icon="mdi:${icons[j]}"></ha-icon> ${t}</button>`,
     )
     .join("")}</div>
   <div id="warn">Achtung, schnelle Lichtwechsel</div>
   <input type="color" value="${r.colors[0]}"><input type="color" value="${r.colors[1]}">
   <select id="preset">${opts(Object.fromEntries(presets.map((x) => [x.entity_id, x.attributes.friendly_name || x.entity_id])))}</select><select id="option"></select>
   <div id="speed">Geschwindigkeit <input type="range" min="1" max="5" value="${r.speed}"></div>
   Helligkeit <input type="range" min="0" max="100" id="brightness" value="${r.brightness}"><b></b>
   <div>Dauer <button id="minus">−</button> <strong></strong> <button id="plus">+</button></div>
   Nach dem Effekt<select id="after">${opts({ restore: "Zurück wie vorher", keep: "So bleiben", off: "Ausschalten" })}</select>
   Lampen · <span></span><input type="search" placeholder="Suchen …"><div class="lamps"></div>
   <output></output><div class="bar"><button id="test">▶ Testen</button><button id="cancel">Abbrechen</button><button class="hot" id="save">Speichern</button></div>`;
      const choices = () => {
        let options =
          r.fx === "preset"
            ? this.h.states[r.preset]?.attributes.options
            : this.h.states[r.lights[0]]?.attributes.effect_list;
        q("#option").innerHTML = opts(
          Object.fromEntries((options || []).map((x) => [x, x])),
        );
        if (options?.includes(r.option)) q("#option").value = r.option;
        r.option = ["preset", "lamp"].includes(r.fx) ? q("#option").value : "";
      };
      const renderModes = () => {
        const limited = restricted(r);
        const available = limited ? variants.slice(0,2) : variants;
        if (limited && !r.modes.length) r.modes = [...available];
        q(".modes").innerHTML = (limited ? [] : ["Alle"]).concat(variants).map(m =>
          '<label><input type="checkbox" value="' + m + '" ' +
          ((m === "Alle" ? !r.modes.length : r.modes.includes(m)) ? "checked " : "") +
          (limited && !available.includes(m) ? "disabled" : "") + '>' + m + '</label>').join("");
        for (const opt of q("#event").options) {
          if (["points","twentysix"].includes(opt.value)) {
            opt.disabled = opt.hidden = r.modes.some(m => !variants.slice(0,2).includes(m));
          }
        }
      };
      q(".modes").onchange = e => {
        r.modes = e.target.value === "Alle" ? [] :
          Array.from(d.querySelectorAll(".modes input:checked"), x => x.value).filter(x => x !== "Alle");
        if (restricted(r) && !r.modes.length) r.modes = [e.target.value];
        renderModes();
      };
      q("#op").value = r.op;
      q("#op").onchange = () => { r.op = q("#op").value; update(); };
      q("#upper input").oninput = e => r.upper = e.target.valueAsNumber;
      const update = () => {
        renderModes();
        q("#op").hidden = r.event !== "points";
        q("#upper").hidden = r.event !== "points" || r.op !== "between";
        q("#val").hidden =
          !["single", "double", "triple", "score", "minimum", "points"].includes(
            r.event,
          ) || /^p[0-9]+$/.test(q("#event").value);
        q("#val input").value = r.value;
        q("#val small").textContent = ["single", "double", "triple"].includes(
          r.event,
        )
          ? "0 = alle Felder, sonst 1–20"
          : "Punkte";
        q("#warn").hidden = ![
          "strobe",
          "storm",
          "police",
          "flash",
          "blink",
        ].includes(r.fx);
        q("#speed").hidden = ["lamp", "preset", "color", "strobe", "blink", "two"].includes(
          r.fx,
        );
        q("#preset").hidden = r.fx !== "preset";
        q("#option").hidden = !["preset", "lamp"].includes(r.fx);
        d.querySelectorAll("[data-fx]").forEach((b) =>
          b.classList.toggle("hot", b.dataset.fx === r.fx),
        );
        d.querySelectorAll("[type=color]").forEach((x, j) => {
          x.hidden = j
            ? r.fx !== "two"
            : [
                "lamp",
                "preset",
                "fire",
                "rainbow",
                "wave",
                "confetti",
                "police",
                "storm",
              ].includes(r.fx);
          x.oninput = () => (r.colors[j] = x.value);
        });
        q("strong").textContent = r.duration + " s";
        q("b").textContent = r.brightness + " %";
        q("span").textContent = r.lights.length + " ausgewählt";
      };
      q("#event").value =
        r.event === "score" && [0, 100, 120, 140, 170, 180].includes(r.value)
          ? "p" + r.value
          : r.event;
      q("#after").value = r.after;
      q("#event").onchange = (e) => {
        let v = e.target.value;
        r.event = /^p[0-9]+$/.test(v) ? "score" : v;
        r.value = /^p[0-9]+$/.test(v) ? +v.slice(1) : v === "twentysix" ? 26 : 0;
        update();
      };
      q("#val input").oninput = (e) => (r.value = +e.target.value);
      q("#after").onchange = (e) => (r.after = e.target.value);
      q("#brightness").oninput = (e) => {
        r.brightness = +e.target.value;
        update();
      };
      q("#speed input").oninput = (e) => (r.speed = +e.target.value);
      q("#minus").onclick = () => {
        r.duration = Math.max(1, r.duration - 1);
        update();
      };
      q("#plus").onclick = () => {
        r.duration = Math.min(60, r.duration + 1);
        update();
      };
      d.querySelectorAll("[data-fx]").forEach(
        (b) =>
          (b.onclick = () => {
            r.fx = b.dataset.fx;
            update();
            choices();
          }),
      );
      if (r.preset) q("#preset").value = r.preset;
      r.preset = q("#preset").value;
      q("#preset").onchange = (e) => {
        r.preset = e.target.value;
        choices();
      };
      q("#option").onchange = (e) => (r.option = e.target.value);
      const show = () => {
        const search = q("[type=search]").value.toLowerCase();
        q(".lamps").innerHTML = [
          ...new Set([...lamps.map((x) => x.entity_id), ...r.lights]),
        ]
          .map((id) => {
            const title = this.h.states[id]?.attributes.friendly_name || id;
            return (title + " " + id).toLowerCase().includes(search)
              ? `<label><input type="checkbox" value="${esc(id)}" ${r.lights.includes(id) ? "checked" : ""}> ${esc(title)} <small>${esc(id)}</small></label>`
              : "";
          })
          .join("");
      };
      q("[type=search]").oninput = show;
      q(".lamps").onchange = (e) => {
        const id = e.target.value;
        r.lights = e.target.checked
          ? [...r.lights, id]
          : r.lights.filter((x) => x !== id);
        choices();
        update();
      };
      q("#cancel").onclick = list;
      const valid = () => {
        for (const id of ["#val", "#upper"]) {
          if (!q(id).hidden) {
            const field = q(id+" input");
            field.required = true;
            if (!field.reportValidity()) return false;
          }
        }
        if (!q("#upper").hidden && r.upper < r.value) {
          error("Die Obergrenze muss mindestens dem ersten Wert entsprechen.");
          return false;
        }
        return true;
      };
      q("#save").onclick = () => {
        if (!valid()) return;
        const a = rules.slice();
        a[i] = r;
        save(a);
      };
      q("#test").onclick = async () => {
        if (!valid()) return;
        try {
          await call("test", [r]);
          if (q("output")) q("output").textContent = "Test gestartet";
        } catch (e) {
          error(e);
        }
      };
      show();
      update();
      choices();
      d.scrollTop = 0;
    };
    try {
      rules = await call("get");
      list();
    } catch (e) {
      error(e);
    }
  }
  static getStubConfig() {
    return {};
  }
  setConfig(c) {
    this.config = c;
    this.idRef = c.entity || c.board || "auto";
    this.initial = c.color || orange;
    this.key = "autodarts.ui." + this.idRef + "." + this.initial;
    let color;
    try {
      color = localStorage.getItem(this.key);
    } catch {}
    this.paint(color || this.initial);
    this.requestUpdate();
  }
  set hass(h) {
    this.menu.hass = h;
    this.h = h;
    this.requestUpdate();
  }
  requestUpdate() {
    if (!this.h || !this.idRef) return;
    const mapped = this.resolve();
    this.shadowRoot.querySelector("#editor").hidden =
      !mapped || !this.h.user?.is_admin;
    if (!mapped) {
      this.titleEl.textContent = "";
      this.body.className = "other";
      this.body.textContent = this.options.length
        ? "Board auswählen "
        : "Keine Board-Daten verfügbar. Bitte Live-Daten und Berechtigungen prüfen.";
      for (const x of this.options) {
        const b = document.createElement("button");
        b.textContent = x.attributes.board_title;
        b.onclick = () => this.choose(x.attributes.autodarts_entry);
        this.body.append(b);
      }
      return;
    }
    const [entity, states] = mapped;
    this.titleEl.textContent = "";
    const html = entity
      ? this.render(entity, states, { winner_seconds: 30 })
      : "Entität prüfen · Spiel aktiv fehlt";
    this.body.className = html.includes('class="game"') ? "" : "other";
    if (html !== this.last) {
      this.body.innerHTML = html;
      this.last = html;
      if (this.started) this.animate(entity?.attributes.cue);
      this.started = true;
    }
  }
  render(entity, states, variables) {
    const ref = entity?.entity_id?.match(/^binary_sensor\.(.+_)spiel_aktiv$/);
    if (!ref) return "Bitte die Referenz für „Spiel aktiv“ prüfen.";
    const prefix = "sensor." + ref[1];
    const get = (k) => {
      const v = states[prefix + k]?.state;
      return !v || ["unknown", "unavailable"].includes(v) ? "" : v;
    };
    const esc = (v) =>
      String(v).replace(
        /[&<>"']/g,
        (c) =>
          ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
          })[c],
      );
    const norm = (v) => String(v).trim().toUpperCase();
    const connected = states["binary_" + prefix + "live_daten"]?.state === "on";
    const active = entity.state === "on";
    if (connected && active)
      this.titleEl.textContent = [
        get("spielmodus") === "X01"
          ? get("startpunkte") || "X01"
          : get("spielmodus"),
        get("out_modus")
          .replace(/( out)?$/i, " Out")
          .trim() === "Out"
          ? ""
          : get("out_modus").replace(/( out)?$/i, " Out"),
        "Runde " + (get("runde") || "–"),
      ]
        .filter(Boolean)
        .join(" · ");
    const winner = get("gewinner"),
      player = get("aktiver_spieler");
    const height = "clamp(300px, calc(100vh - 230px), 540px)";
    const index = (name) =>
      Array.from({ length: 6 }, (_, i) => i + 1).find(
        (i) => name && norm(get(`spieler_${i}_name`)) === norm(name),
      );
    const stat = (name, key) => {
      const i = index(name);
      return i ? get(`spieler_${i}_${key}`) : "";
    };
    const avg = (name) => {
      const v = stat(name, "average");
      return v !== "" && Number.isFinite(Number(v))
        ? Number(v).toFixed(2)
        : "–";
    };
    const now = Date.now();
    // Remember an observed active game on this card instance only.
    const mem =
      this._adLiveMemory ||
      (this._adLiveMemory = { active: false, ended: 0, timer: null });
    if (!connected) {
      mem.active = false;
      mem.ended = 0;
      clearTimeout(mem.timer);
      mem.timer = null;
    } else if (active) {
      mem.active = true;
      mem.ended = 0;
      clearTimeout(mem.timer);
      mem.timer = null;
    } else if (entity.state === "off" && mem.active) {
      mem.active = false;
      mem.ended = now;
      clearTimeout(mem.timer);
      mem.timer = setTimeout(
        () => {
          mem.ended = 0;
          this.requestUpdate();
        },
        Math.max(1, Number(variables.winner_seconds) || 30) * 1000,
      );
    }
    const celebrating =
      connected &&
      !active &&
      winner &&
      mem.ended &&
      now - mem.ended <
        Math.max(1, Number(variables.winner_seconds) || 30) * 1000;
    if (celebrating) {
      const colors = ["#ffd700", "#fff", "#49afff", "#4ade80", "#f472b6"];
      const confetti = Array.from(
        { length: 40 },
        (_, i) =>
          `<span class="ad-confetti" style="left:${(i * 37) % 100}%;background:${colors[i % 5]};animation-delay:-${(i % 13) * 0.31}s;animation-duration:${3 + (i % 4)}s"></span>`,
      ).join("");
      if (get("spielmodus") !== "X01")
        return `<div style="height:${height};position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:radial-gradient(ellipse,#59400055,transparent 70%);border-radius:22px">${confetti}<ha-icon class="ad-trophy" icon="mdi:trophy" style="width:clamp(65px,16vh,120px);height:clamp(65px,16vh,120px);color:#ffd700;filter:drop-shadow(0 0 15px #ffd700)"></ha-icon><div class="ad-label" style="color:#ffd700">GEWINNER · GRATULATION!</div><div style="font-size:clamp(30px,7vw,80px);font-weight:950;color:#ffd700;max-width:100%;overflow:hidden;text-overflow:ellipsis">${esc(norm(winner))}</div></div>`;
      return `<div style="height:${height};position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:radial-gradient(ellipse,#59400055,transparent 70%);border-radius:22px">${confetti}<ha-icon class="ad-trophy" icon="mdi:trophy" style="width:clamp(65px,16vh,120px);height:clamp(65px,16vh,120px);color:#ffd700;filter:drop-shadow(0 0 15px #ffd700)"></ha-icon><div class="ad-label" style="color:#ffd700">GEWINNER · GRATULATION!</div><div style="font-size:clamp(30px,7vw,80px);font-weight:950;color:#ffd700;max-width:100%;overflow:hidden;text-overflow:ellipsis">${esc(norm(winner))}</div><div style="display:flex;gap:40px"><div class="ad-stat"><div class="ad-label">AVERAGE</div><div style="font-size:clamp(24px,4vw,48px);font-weight:900">${avg(winner)}</div></div><div class="ad-stat"><div class="ad-label">PFEILE</div><div style="font-size:clamp(24px,4vw,48px);font-weight:900">${esc(stat(winner, "pfeile") || "–")}</div></div></div></div>`;
    }
    if (!active || !connected) {
      const numbers = [
        20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5,
      ];
      const point = (r, a) => [150 + r * Math.cos(a), 150 + r * Math.sin(a)];
      let segments = "";
      for (let i = 0; i < 20; i++) {
        const a = -Math.PI / 2 + ((i - 0.5) * Math.PI) / 10,
          b = a + Math.PI / 10;
        for (const [r1, r2, color] of [
          [10, 65, i % 2 ? "#c5bca4" : "#202326"],
          [65, 73, i % 2 ? "#26794c" : "#ad3039"],
          [73, 105, i % 2 ? "#c5bca4" : "#202326"],
          [105, 113, i % 2 ? "#26794c" : "#ad3039"],
        ]) {
          const p = point(r1, a),
            q = point(r2, a),
            r = point(r2, b),
            s = point(r1, b);
          segments += `<path d="M${p} L${q} A${r2},${r2} 0 0 1 ${r} L${s} A${r1},${r1} 0 0 0 ${p} Z" fill="${color}" stroke="#777" stroke-width=".5"/>`;
        }
        const p = point(122, (a + b) / 2);
        segments += `<text x="${p[0]}" y="${p[1] + 4}" fill="white" text-anchor="middle" font-size="11" font-weight="700">${numbers[i]}</text>`;
      }
      return `<div style="height:${height};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;overflow:hidden"><svg viewBox="0 0 300 300" style="width:clamp(160px,35vh,300px);max-height:60%;flex-shrink:1"><circle cx="150" cy="150" r="137" fill="#090a0b" stroke="#333" stroke-width="2"/>${segments}<circle cx="150" cy="150" r="129" fill="none" stroke="#333" stroke-width="3"/><g class="dart-ring"><circle cx="150" cy="150" r="136" fill="none" stroke="var(--primary-color)" stroke-width="4" stroke-dasharray="150 705" stroke-linecap="round" style="filter:drop-shadow(0 0 8px var(--primary-color))"/></g><circle cx="150" cy="150" r="10" fill="#297d49"/><circle class="dart-bull" cx="150" cy="150" r="5" fill="#e24d52"/></svg><div style="font-size:clamp(25px,4vw,48px);font-weight:950;letter-spacing:3px">AUTODARTS <span style="color:var(--primary-color)">LIVE</span></div><div style="font-size:15px;font-weight:800;letter-spacing:4px;color:${connected ? "#aaa" : "#f59e0b"}">${connected ? "READY TO PLAY" : "VERBINDUNG UNTERBROCHEN"}</div></div>`;
    }
    const same = player && norm(player) === norm(get("werfer_der_aufnahme"));
    const score = same ? get("aufnahme") || "0" : "0";
    const busted =
      states["binary_" + prefix + "uberworfen"]?.state === "on" && same;
    const checkout = get("checkout_vorschlag");
    const throws = [1, 2, 3]
      .map((i) => {
        const v = same ? get("pfeil_" + i) || "–" : "–";
        const color = v.startsWith("T")
          ? "#4ade80"
          : v.startsWith("D")
            ? "#60a5fa"
            : v === "–"
              ? "#666"
              : "white";
        return `<div class="ad-stat" style="border-radius:22px;background:#ffffff0f;border:1px solid #ffffff1a;padding:8px"><div class="ad-label">WURF ${i}</div><div style="font-size:clamp(30px,6vw,72px);font-weight:950;line-height:1.1;color:${color}">${esc(v)}</div></div>`;
      })
      .join("");
    const mode = get("spielmodus");
    const isG = mode === "Gotcha";
    if (mode && mode !== "X01" && !isG) {
      const attr = (k) => states[prefix + k]?.attributes || {};
      const st = attr("spielmodus").variantState || {},
        cfg = attr("spielmodus").variantSettings || {};
      const list = attr("spieleranzahl").players;
      const ps = Array.isArray(list) ? list : [];
      const ai = get("aktiver_spieler_index");
      const pos = ps.findIndex((p) =>
        ai !== "" ? String(p.index) === ai : norm(p.name) === norm(player),
      );
      const me = ps[pos] || {},
        points = (p) => p.points ?? p.remaining;
      const value = (x) =>
        x == null || x === "" || typeof x === "object" ? "–" : esc(x);
      const flag = (k) =>
        same && states["binary_" + prefix + k]?.state === "on";
      const target =
        get("rundenziel") || st.targets?.[Number(get("runde")) - 1];
      const killer = mode === "Killer",
        cricket = mode === "Cricket";
      const lives = (i) => st.lives?.[i],
        out = (i) => st.eliminated?.[i] === true;
      const mpr = (p) =>
        Number.isFinite(p.mpr) ? p.mpr.toFixed(2).replace(".", ",") : "–";
      const pts = points(me) ?? get("punktestand");
      let big = value(pts),
        label = "PUNKTE",
        side = "",
        note = "";
      if (killer) {
        big = value(st.numbers?.[pos]);
        label = "DEINE ZAHL";
        side = out(pos) ? "AUSGESCHIEDEN" : value(lives(pos)) + " LEBEN";
        if (cfg.livesRequired != null)
          note = "Killer ab " + value(cfg.livesRequired) + " Leben";
      } else if (mode === "Shanghai" || mode === "Bermuda") {
        label = "RUNDENZIEL";
        big = value(target?.name ?? target?.number ?? target);
        side = value(pts) + " PUNKTE";
        if (mode === "Shanghai" && flag("shanghai_erzielt")) note = "SHANGHAI!";
        if (mode === "Bermuda" && flag("bermuda_punkte_halbiert"))
          note = "PUNKTE HALBIERT";
      }
      if (cricket) {
        const seg = st.segments || {};
        const fields = [20, 19, 18, 17, 16, 15, 25];
        const title = (n) => (n === 25 ? "Bull" : n);
        const available = (n) => Array.isArray(seg[n]);
        const heads = fields
          .map(
            (n) =>
              `<b style="opacity:${available(n) ? 1 : 0.38}">${title(n)}</b>`,
          )
          .join("");
        const tiles = ps
          .map((p, i) => {
            const marks = fields
              .map((n) => {
                const x = seg[n]?.[i];
                const count =
                  Number.isInteger(x) && x >= 0 ? Math.min(3, x) : null;
                const desc = count === null ? "Keine Daten" : count + " von 3";
                const cells = [3, 2, 1]
                  .map(
                    (j) =>
                      `<i class="${count === null ? "missing" : count === 3 ? "closed" : j <= count ? "hit" : "open"}"></i>`,
                  )
                  .join("");
                return `<div class="ck-stack" role="img" aria-label="${title(n)} · ${desc}">${cells}</div>`;
              })
              .join("");
            return `<div class="ck-line ${i === pos ? "ad-current" : ""}"><div class="ck-name"><b>${i === pos ? "▸ " : ""}${esc(norm(p.name))}</b><small>${mpr(p)} MPR</small></div>${marks}<b class="ck-score">${value(points(p))}</b></div>`;
          })
          .join("");
        const ready = fields.some(
          (n) => available(n) && seg[n].some(Number.isInteger),
        );
        return `<div class="ad-game" style="min-height:${height}">
        <div style="overflow:auto;max-height:46vh;min-width:0">
          <div class="ck-table" style="--cols:${fields.length};min-width:${200 + fields.length * 22}px">
            <div class="ck-line ck-head"><span class="ad-label">SPIELER</span>${heads}<span class="ad-label">PKT</span></div>
            ${tiles}
          </div>
          ${ready && ps.length ? "" : '<div class="ad-note">Warte auf Cricket-Trefferstände …</div>'}
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">${throws}</div>
        <div><span class="ad-label">AUFNAHME</span> <b style="font-size:26px">${esc(score)}</b></div>
      </div>`;
      }
      const rows = ps
        .map((p, i) => {
          const badge =
            killer &&
            !out(i) &&
            Number(lives(i)) >= Number(cfg.livesRequired ?? 3)
              ? '<strong style="color:#ff7185"> ☠ KILLER</strong>'
              : "";
          const extra = killer ? (out(i) ? "AUS" : value(lives(i)) + " ♥") : "";
          const n = killer ? "Nr. " + value(st.numbers?.[i]) : value(points(p));
          return `<div data-player="${Number(p.index ?? i)}" class="ad-row ${i === pos ? "ad-current" : ""}"><span>${esc(norm(p.name))}</span><small>${badge} ${extra}</small><b>${n}</b></div>`;
        })
        .join("");
      return `<div class="ad-game" style="min-height:${height}">
      <div class="ad-panels"><div class="ad-stat">
        <div class="ad-player">${esc(norm(player) || "–")}</div>
        <div class="ad-label">${label}</div><div class="ad-main">${big}</div>
        <strong>${side}</strong><div class="ad-note">${note}</div>
      </div><div class="ad-list"><div class="ad-label">SPIELSTAND</div>${rows || "Warte auf Spielerdaten …"}</div></div>
      <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px">${throws}</div>
      <div><span class="ad-label">AUFNAHME</span> <b style="font-size:26px">${esc(score)}</b></div>
    </div>`;
    }

    const raw = states[prefix + "spieleranzahl"]?.attributes?.players;
    const roster = Array.isArray(raw) ? raw : [];
    const n =
      Math.max(
        roster.length,
        Math.min(32, parseInt(get("spieleranzahl")) || 0),
      ) ||
      Array.from({ length: 6 }, (_, j) =>
        get("spieler_" + (j + 1) + "_name"),
      ).reduce((a, v, j) => (v ? j + 1 : a), 0);
    const names = Array.from({ length: n }, (_, j) =>
      norm(roster[j]?.name || get("spieler_" + (j + 1) + "_name") || ""),
    );
    const ai = get("aktiver_spieler_index");
    let pos =
      ai === ""
        ? -1
        : roster.findIndex((p) => p?.index != null && String(p.index) === ai);
    if (pos < 0 && ai !== "" && Number.isInteger(+ai) && +ai >= 0 && +ai < n)
      pos = +ai;
    if (player && names.includes(norm(player)) && names[pos] !== norm(player))
      pos = names.indexOf(norm(player));
    const i = pos + 1;
    const tiles = names
      .map((name, j) => {
        const p = roster[j],
          current = j === pos;
        const left =
          (current ? get("restpunkte") : "") ||
          (p?.remaining ??
            p?.points ??
            (get("spieler_" + (j + 1) + "_restpunkte") || "–"));
        return `<div data-player="${Number(p?.index ?? j)}" class="seat${current ? " current" : ""}"${current ? ' aria-current="true"' : ""}><span>${esc(name || (current && norm(player)) || "Spieler " + (j + 1))}</span><b>${esc(left)}</b></div>`;
      })
      .join("");
    const strip = n
      ? `<div class="roster" style="--count:${Math.min(n, 6)}" aria-label="${isG ? "Punkte" : "Restpunkte"}">${tiles}</div>`
      : "";
    const rest = get("restpunkte") || String(roster[pos]?.remaining ?? "–"),
      ck = busted
        ? "–"
        : isG
          ? String(
              states[prefix + "spielmodus"]?.attributes?.variantSettings
                ?.targetScore ?? "–",
            )
          : checkout || "–";
    return `<div class="game">${strip}<div class="arena"><div class="who"><div class="tag">Am Zug</div><b>${esc(norm(player) || "–")}</b><div class="slot">Spieler ${i || "–"}/${n || "–"}<div class="dots">${Array.from({ length: Math.min(10, n) }, (_, j) => '<i class="' + (j + 1 === i ? "on" : "") + '"></i>').join("")}</div></div></div>
<svg class="dart" viewBox="0 0 200 260"><defs><linearGradient id="steel"><stop stop-color="#303747"/><stop offset=".35" stop-color="white"/><stop offset=".55" stop-color="#939faf"/><stop offset=".8" stop-color="#1b2537"/><stop offset="1" stop-color="#b3bfce"/></linearGradient></defs>
<g transform="translate(22 253) rotate(34)"><path fill="url(#steel)" d="M0 0L-2 -60H2Z"/><rect x="-7" y="-162" width="14" height="106" rx="7" fill="url(#steel)"/>${Array.from({ length: 29 }, (_, j) => '<rect x="-7" y="' + (-155 + j * 3) + '" width="14" height="1.6" fill="#060815"/>').join("")}<path fill="url(#steel)" d="M-5 -161L-2 -275H2L5 -161Z"/><path d="M0 -292Q-43 -276 -33 -245L0 -211L33 -245Q43 -276 0 -292" fill="#0b101e" stroke="#b3c6dd"/><path fill="var(--primary-color)" d="M0 -237L34 -263L32 -245L0 -216L-32 -245L-34 -263Z"/><path stroke="#eee" d="M0 -292V-211"/><path stroke="var(--primary-color)" stroke-width="5" d="M-6 -161H6M-6 -66H6"/></g></svg>
<div class="row"><div class="points" style="font-size:${rest.length > 2 ? 23 : 26}cqw">${esc(rest)}</div><div class="side">${isG ? "Punkte<strong>Gotcha</strong>" : "Average<strong>" + avg(player).replace(".", ",") + "</strong>"}<em>◎</em> ${busted ? "Überworfen" : isG ? "Ziel" : "Checkout"}<div class="tag" style="font-size:${ck.length > 7 ? 3 : ck.length > 4 ? 4 : 7}cqw">${esc(ck)}</div></div></div></div>
<footer>${[1, 2, 3].map((j) => `<div>Dart ${j}<b>${same ? esc(get("pfeil_" + j) || "–") : "–"}</b></div>`).join("")}<div class="total">${busted ? "Bust" : Number(score) === 180 ? "Maximum!" : "Aufnahme"}<b>${esc(score)}</b></div></footer></div>`;
  }
}
if (!customElements.get("shb-autodarts-live-panel")) {
  customElements.define("shb-autodarts-live-panel", DartPanel);
}

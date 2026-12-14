// The /demo panel: a web copy of Midnight Oil's menu, run on a sample session in this tab only.
// Copy and layout follow MidnightOil/App/StatusItemController.swift and SessionCard.swift.
(() => {
  const stage = document.querySelector("[data-demo]");
  if (!stage) return;
  const panel = stage.querySelector("[data-demo-panel]");
  const said = stage.querySelector("[data-demo-said]");
  const dialog = stage.querySelector("[data-demo-dialog]");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SEC = 1e3, MIN = 60e3, HOUR = 3600e3, DAY = 24 * HOUR;

  // The demo clock runs at 1x, or 60x when fast-forwarded.
  let speed = 1, realBase = performance.now(), base = Date.now();
  const now = () => base + (performance.now() - realBase) * speed;
  const setSpeed = value => { base = now(); realBase = performance.now(); speed = value; };

  // A sample session that started a little over two hours ago.
  let session = { kind: "trigger", trigger: "Claude Code running", start: now() - (2 * HOUR + 13 * MIN + 50 * SEC), displaySleep: false, lid: false };
  let recap = null;
  let helperInstalled = false;
  let open = null;
  const triggersOn = new Set([session.trigger]);

  const MINUTES = [5, 10, 15, 30, 45], HOURS = [1, 2, 3, 4, 6, 8, 12], EXTEND = [5, 15, 30, 60, 120];
  const APPS = ["Claude", "Cursor", "Ghostty", "Terminal", "Xcode"];
  const DOWNLOAD = { file: "sample-dataset.zip", length: 3 * MIN };

  // MARK: - Formatting (RemainingTime and SessionCardModel.clockTime)

  const pad = n => String(n).padStart(2, "0");
  const short = ms => {
    if (ms < MIN) return "<1m";
    const total = Math.ceil(ms / MIN), h = Math.floor(total / 60), m = total % 60;
    if (!h) return `${m}m`;
    return m ? `${h}h ${pad(m)}m` : `${h}h`;
  };
  const detailed = ms => {
    const s = Math.max(0, Math.floor(ms / SEC)), d = Math.floor(s / 86400);
    if (d) { const r = s % 86400; return `${d}d ${pad(Math.floor(r / 3600))}h ${pad(Math.floor(r % 3600 / 60))}m ${pad(r % 60)}s`; }
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    if (h) return `${h}h ${pad(m)}m ${pad(sec)}s`;
    return m ? `${m}m ${pad(sec)}s` : `${sec}s`;
  };
  const time = t => new Date(t).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const startOfDay = t => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const clock = t => {
    const days = Math.round((startOfDay(t) - startOfDay(now())) / DAY);
    if (days === 0) return time(t);
    if (days === 1) return `Tomorrow ${time(t)}`;
    return `${new Date(t).toLocaleDateString("en-US", { weekday: "short" })} ${time(t)}`;
  };
  const durationTitle = m => m === 60 ? "1 hour" : m % 60 === 0 ? `${m / 60} hours` : `${m} minutes`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // MARK: - Session model

  const endDate = s => s.end ?? null;
  const gauge = s => s.kind === "after" ? "countdown" : s.kind === "until" ? "clock" : "reels";
  const detail = s => {
    switch (s.kind) {
      case "app": return `While ${s.app} is running`;
      case "download": return `While “${DOWNLOAD.file}” downloads`;
      case "after": case "until": return `${detailed(s.end - now())} left · until ${clock(s.end)}`;
      default: return "Until you end it";
    }
  };
  const endSummary = s => {
    switch (s.kind) {
      case "trigger": return `While “${s.trigger}” matches`;
      case "app": return `While ${s.app} runs`;
      case "download": return "While a file downloads";
      case "after": case "until": return `Until ${clock(s.end)}`;
      default: return "Until you end it";
    }
  };
  const verdictText = s => s.trigger ? "Normal sleep resumes when no trigger matches." : `${detail(s)}.`;

  const start = (kind, extra = {}) => {
    const t = now();
    const keep = session ? { displaySleep: session.displaySleep, lid: session.lid } : { displaySleep: false, lid: false };
    session = { kind, start: t, ...keep, ...extra };
    if (kind === "download") session.finishes = t + DOWNLOAD.length;
    recap = null;
    open = null;
    render();
  };

  const end = cause => {
    if (!session) return;
    const t = now();
    // The app recaps a session that ran while you were away; ending it yourself means you were here.
    recap = cause === "You ended it" ? null : { start: session.start, end: t, cause };
    session = null;
    open = null;
    render();
    say(`${cause}. Your Mac can sleep again.`);
  };

  // MARK: - Fascia instruments

  const REEL_L = "M28 48a32 32 0 1 0 64 0a32 32 0 1 0 -64 0ZM53.47 21.8A27 27 0 0 1 81.84 32.13L68.92 39.97A12 12 0 0 0 58.33 36.12ZM85.95 55.44A27 27 0 0 1 62.82 74.85L62.49 59.74A12 12 0 0 0 71.13 52.5ZM40.58 66.76A27 27 0 0 1 35.33 37.02L48.59 44.29A12 12 0 0 0 50.54 55.39Z";
  const REEL_R = "M220 48a32 32 0 1 0 64 0a32 32 0 1 0 -64 0ZM269.71 27.62A27 27 0 0 1 277.53 56.79L263.69 50.7A12 12 0 0 0 260.78 39.82ZM260.79 73.53A27 27 0 0 1 231.62 65.71L243.82 56.78A12 12 0 0 0 254.7 59.69ZM225.5 42.85A27 27 0 0 1 246.85 21.5L248.49 36.52A12 12 0 0 0 240.52 44.49Z";
  const INK = "#2a2216";
  const TXT = 'font-family="Barlow Semi Condensed, sans-serif"';

  const reel = (cx, path, side) => `<circle cx="${cx}" cy="48" r="28" fill="${INK}" opacity="0.85"/>`
    + `<g data-reel="${side}"><path d="${path}" fill="url(#chrome)" fill-rule="evenodd"/>`
    + `<circle cx="${cx}" cy="48" r="7" fill="${INK}" opacity=".9"/><circle cx="${cx}" cy="48" r="4.2" fill="#d9dadb"/>`
    + [0, 120, 240].map(a => { const r = (a + 60 - 90) * Math.PI / 180; return `<circle cx="${(cx + 6.6 * Math.cos(r)).toFixed(2)}" cy="${(48 + 6.6 * Math.sin(r)).toFixed(2)}" r="1.3" fill="#d9dadb"/>`; }).join("")
    + `</g><circle cx="${cx}" cy="48" r="32" fill="none" stroke="${INK}" stroke-opacity=".55" stroke-width=".8"/>`;

  const drum = (x, key) => `<rect x="${x}" y="26" width="20" height="28" rx="2" fill="#161616"/>`
    + `<g clip-path="url(#drum-clip-${key})"><text data-drum="${key}" x="${x + 10}" y="46.5" text-anchor="middle" ${TXT} font-weight="600" font-size="19" fill="#ecebe6"></text></g>`
    + `<rect x="${x}" y="26" width="20" height="28" rx="2" fill="url(#drumShade)"/>`;

  const reels = (lit, caption, label) => `<svg viewBox="0 0 312 104" role="img" aria-label="${esc(label)}" data-gauge="reels">
    <defs><clipPath id="m-reels"><rect x="3" y="3" width="306" height="98" rx="4"/></clipPath>
    ${[["h1", 104], ["h2", 126], ["m1", 166], ["m2", 188]].map(([k, x]) => `<clipPath id="drum-clip-${k}"><rect x="${x}" y="26" width="20" height="28" rx="2"/></clipPath>`).join("")}</defs>
    <rect x="1.5" y="1.5" width="309" height="101" rx="5.5" fill="url(#chrome)"/>
    <rect x="3" y="3" width="306" height="98" rx="4" fill="url(#${lit ? "faceLit" : "face"})"/>
    <g clip-path="url(#m-reels)">
      <path d="M60 76L98 91H214L252 76" fill="none" stroke="${INK}" stroke-opacity=".8" stroke-width="1.6"/>
      <circle cx="98" cy="91" r="3" fill="url(#chrome)" stroke="${INK}" stroke-opacity=".5" stroke-width=".6"/>
      <circle cx="214" cy="91" r="3" fill="url(#chrome)" stroke="${INK}" stroke-opacity=".5" stroke-width=".6"/>
      <rect x="143" y="89" width="26" height="9" rx="1.5" fill="url(#chrome)" stroke="${INK}" stroke-opacity=".55" stroke-width=".7"/>
      ${reel(60, REEL_L, "l")}${reel(252, REEL_R, "r")}
      <rect x="100" y="22" width="50" height="36" rx="3" fill="url(#drumFrame)" stroke="#000" stroke-opacity=".3"/>
      <rect x="162" y="22" width="50" height="36" rx="3" fill="url(#drumFrame)" stroke="#000" stroke-opacity=".3"/>
      ${drum(104, "h1")}${drum(126, "h2")}${drum(166, "m1")}${drum(188, "m2")}
      <circle cx="156" cy="35.5" r="1.6" fill="${INK}" opacity=".85"/><circle cx="156" cy="44.5" r="1.6" fill="${INK}" opacity=".85"/>
      <text x="156" y="74" text-anchor="middle" ${TXT} font-weight="500" font-size="10" letter-spacing="2.5" fill="${INK}" opacity=".8">${caption}</text>
      <rect x="3" y="3" width="306" height="14" fill="#fff" opacity="0.05"/>
    </g><circle cx="11" cy="11" r="3" fill="#1b1b1b" opacity=".75"/></svg>`;

  // A needle meter on the same 312 x 104 face: the scale sweeps 104 degrees around a pivot below the face.
  const CX = 156, CY = 136, R = 100, SPAN = 104;
  const pt = (r, p) => { const a = (-SPAN / 2 + SPAN * p) * Math.PI / 180; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; };
  const arc = (r, a, b) => {
    const [x1, y1] = pt(r, a), [x2, y2] = pt(r, b);
    return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  };
  const meter = ({ major, minor, labels, bands, word, label }) => {
    const ticks = [];
    for (let i = 0; i <= major * minor; i++) {
      const p = i / (major * minor), big = i % minor === 0;
      const [x1, y1] = pt(R + 1, p), [x2, y2] = pt(R + (big ? 9 : 5), p);
      ticks.push(`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke="${INK}" stroke-width="${big ? 1.4 : .8}"/>`);
    }
    const text = labels.map(([p, t]) => { const [x, y] = pt(R + 19, p); return `<text x="${x.toFixed(2)}" y="${(y + 3).toFixed(2)}" text-anchor="middle" ${TXT} font-weight="600" font-size="10" fill="${INK}">${t}</text>`; }).join("");
    const band = bands.map(([a, b, w, o]) => `<path d="${arc(R - 4, a, b)}" fill="none" stroke="${INK}" stroke-opacity="${o}" stroke-width="${w}"/>`).join("");
    return `<svg viewBox="0 0 312 104" role="img" aria-label="${esc(label)}" data-gauge="meter">
      <defs><clipPath id="m-meter"><rect x="3" y="3" width="306" height="98" rx="4"/></clipPath></defs>
      <rect x="1.5" y="1.5" width="309" height="101" rx="5.5" fill="url(#chrome)"/>
      <rect x="3" y="3" width="306" height="98" rx="4" fill="url(#faceLit)"/>
      <g clip-path="url(#m-meter)">
        <path d="${arc(R, 0, 1)}" fill="none" stroke="${INK}" stroke-width="1"/>${ticks.join("")}${text}<g data-bands>${band}</g>
        <text x="156" y="84" text-anchor="middle" ${TXT} font-weight="300" font-size="15" letter-spacing="3" fill="${INK}" opacity=".85" data-word>${word}</text>
        <g data-needle><line x1="${CX}" y1="${CY}" x2="${CX}" y2="${CY - R - 4}" stroke="#1d1d1d" stroke-width="1.5" stroke-linecap="round"/></g>
        <ellipse cx="156" cy="112" rx="36" ry="14" fill="#1b1b1b" opacity="0.8"/>
        <rect x="3" y="3" width="306" height="14" fill="#fff" opacity="0.08"/>
      </g><circle cx="11" cy="11" r="3" fill="#1b1b1b" opacity=".75"/></svg>`;
  };

  // CountdownScale: 0 at the left stop, the session's length at the right.
  const STEPS = [60, 120, 300, 600, 900, 1200, 1800, 3600, 7200, 10800, 14400, 21600, 28800, 43200, 86400, 172800, 259200, 432000, 604800, 1209600, 2592000];
  const countdownScale = totalMs => {
    const total = Math.max(totalMs / SEC, 60);
    const [unit, word] = total <= 90 * 60 ? [60, "MIN LEFT"] : total <= 72 * 3600 ? [3600, "HRS LEFT"] : [86400, "DAYS LEFT"];
    const text = s => { const v = s / unit, w = Math.round(v); return Math.abs(v - w) < .01 ? String(w) : v.toFixed(1); };
    const fits = (lo, hi) => {
      for (const step of STEPS) {
        const n = total / step, w = Math.round(n);
        if (Math.abs(n - w) < 1e-6 && w >= lo && w <= hi) return [step, w];
      }
      return null;
    };
    const found = fits(3, 5) ?? fits(2, 6);
    if (!found) return { word, major: 4, labels: [[0, "0"], [1, text(total)]] };
    const [step, n] = found;
    return { word, major: n, labels: Array.from({ length: n + 1 }, (_, i) => [i / n, text(i * step)]) };
  };

  const dayFraction = t => Math.min(Math.max((t - startOfDay(t)) / DAY, 0), 1);
  const spanBands = (a, b) => {
    if (b - a <= 0) return [];
    if (b - a >= DAY) return [[0, 1]];
    const s = dayFraction(a), e = dayFraction(b);
    return e >= s ? [[s, e]] : [[s, 1], [0, e]];
  };

  // MARK: - Rendering

  const ni = (title, { key = "", action = "", sub = false, expanded = false, label } = {}) =>
    `<button type="button" class="ni" data-action="${action}"${sub ? ` aria-expanded="${expanded}"` : ""}${label ? ` aria-label="${esc(label)}"` : ""}>`
    + `<span class="nico"></span><span class="nt">${esc(title)}</span><span class="nk">${sub ? `<span class="sa">${expanded ? "⌄" : "›"}</span>` : esc(key)}</span></button>`;

  const submenu = (id, title, items) => {
    const expanded = open === id;
    return ni(title, { action: `open:${id}`, sub: true, expanded })
      + (expanded ? `<div class="nsub" role="group" aria-label="${esc(title)}">${items}</div>` : "");
  };

  const untilChoices = () => {
    const t = new Date(now());
    t.setMinutes(0, 0, 0);
    return Array.from({ length: 8 }, (_, i) => t.getTime() + (i + 1) * HOUR);
  };

  const menuItems = () => {
    const parts = [];
    if (session) {
      if (endDate(session)) {
        parts.push(submenu("extend", "Extend Session", EXTEND.map(m => ni(`+ ${durationTitle(m)}`, { action: `extend:${m}` })).join("")));
      }
      parts.push(ni("End Session", { key: "⌘X", action: "end" }), "<hr>");
    }
    if (!session || session.kind !== "indefinite") parts.push(ni("Keep Awake Indefinitely", { key: "⌘I", action: "indefinite" }));
    parts.push(submenu("for", "Keep Awake For",
      MINUTES.map(m => ni(durationTitle(m), { action: `for:${m}` })).join("") + "<hr>"
      + HOURS.map(h => ni(durationTitle(h * 60), { action: `for:${h * 60}` })).join("")));
    parts.push(submenu("until", "Keep Awake Until",
      untilChoices().map(t => ni(clock(t), { action: `until:${t}` })).join("") + "<hr>" + ni("Other Time…", { action: "say:other" })));
    parts.push(submenu("app", "While App Is Running", APPS.map(a => ni(a, { action: `app:${a}` })).join("")));
    parts.push(ni("While File Is Downloading…", { key: "⌘F", action: "download" }));
    parts.push("<hr>", ni("Settings…", { key: "⌘,", action: "say:settings" }), ni("Check for Updates…", { action: "say:updates" }),
      ni("About Midnight Oil", { action: "say:about" }), "<hr>", ni("Quit Midnight Oil", { key: "⌘Q", action: "say:quit" }));
    return parts.join("");
  };

  const fascia = (nameplate, ts, lo, ls, svg, lit = true) => `<div class="fas">
      <div class="fh"><span class="np${lit ? "" : " unlit"}"><i></i>${nameplate}</span><span class="ts" data-ts>${esc(ts)}</span></div>
      ${svg}
      <div class="labs"><span class="lo" data-lo>${esc(lo)}</span><span class="ls">${ls}</span></div></div>`;

  const instrument = s => {
    const g = gauge(s);
    let svg;
    if (g === "reels") svg = reels(true, "ELAPSED", "Tape counter, time awake");
    else if (g === "countdown") {
      const sc = countdownScale(s.end - s.start);
      svg = meter({ major: sc.major, minor: Math.max(2, Math.floor(20 / sc.major)), labels: sc.labels, bands: [], word: sc.word, label: "Countdown meter" });
    } else {
      svg = meter({ major: 4, minor: 6, labels: [[0, "0"], [.25, "6"], [.5, "12"], [.75, "18"], [1, "24"]], bands: [], word: "HOURS", label: "24-hour meter" });
    }
    return svg;
  };

  const sessionCard = s => {
    const lidSub = helperInstalled ? "Keep working with the lid shut" : "Installs the Closed-Lid Helper once";
    return `<div class="mcard">${fascia("Awake", `Since ${clock(s.start)}`, endSummary(s), "Session", instrument(s))}
      <div class="verdict"><span class="led-l go">Keeping awake</span><b>Keeping your Mac awake</b><p data-verdict>${esc(verdictText(s))}</p></div>
      <div class="row noico"><span class="nm">Allow display sleep</span><span class="vl"><button type="button" class="tog${s.displaySleep ? " on" : ""}" role="switch" aria-checked="${s.displaySleep}" aria-label="Allow display sleep" data-action="display"></button></span><span class="sb">The Mac stays awake, the screen can turn off</span></div>
      <div class="row noico"><span class="nm">Stay awake with lid closed</span><span class="vl"><button type="button" class="tog${s.lid ? " on" : ""}" role="switch" aria-checked="${s.lid}" aria-label="Stay awake with lid closed" data-action="lid"></button></span><span class="sb">${lidSub}</span></div>
      <div style="height:6px"></div></div>`;
  };

  const recapCard = r => {
    const awake = r.end - r.start;
    return `<div class="mcard">${fascia("Idle", `Ended ${clock(r.end)}`, `${short(awake)} awake`, "Last session", reels(false, "STOPPED", "Last session, reels stopped"), false)}
      <div class="verdict"><span class="led-l off">Idle</span><b>Normal sleep restored</b><p>${esc(r.cause)}. Your Mac can sleep on its usual schedule.</p></div></div>`;
  };

  const render = () => {
    const focused = panel.contains(document.activeElement) && document.activeElement.dataset.action;
    const card = session ? sessionCard(session) : recap ? recapCard(recap) : "";
    panel.innerHTML = `${card}<div class="nmenu">${menuItems()}</div>`;
    if (focused) {
      const next = panel.querySelector(`[data-action="${focused}"]`) || panel.querySelector("button");
      next.focus();
    }
    drums = {};
    if (!session && recap) setDrums(recap.end - recap.start, false);
    syncTriggers();
    tick(true);
  };

  // MARK: - Live updates

  let drums = {};
  const setDrums = (ms, flip = true) => {
    const total = Math.min(Math.floor(ms / MIN), 99 * 60 + 59);
    const digits = { h1: pad(Math.floor(total / 60))[0], h2: pad(Math.floor(total / 60))[1], m1: pad(total % 60)[0], m2: pad(total % 60)[1] };
    for (const [k, v] of Object.entries(digits)) {
      const el = panel.querySelector(`[data-drum="${k}"]`);
      if (!el || drums[k] === v) continue;
      el.textContent = v;
      if (flip && drums[k] !== undefined && !reduceMotion) {
        el.classList.remove("roll");
        void el.getBBox();
        el.classList.add("roll");
      }
      drums[k] = v;
    }
  };

  const setNeedle = p => {
    const g = panel.querySelector("[data-needle]");
    if (g) g.setAttribute("transform", `rotate(${(-SPAN / 2 + SPAN * Math.min(Math.max(p, 0), 1)).toFixed(3)} ${CX} ${CY})`);
  };

  const setBands = bands => {
    const g = panel.querySelector("[data-bands]");
    if (g) g.innerHTML = bands.map(([a, b, w, o]) => `<path d="${arc(R - 4, a, b)}" fill="none" stroke="${INK}" stroke-opacity="${o}" stroke-width="${w}"/>`).join("");
  };

  const iconText = stage.querySelector("[data-demo-remaining]");
  const clockText = stage.querySelector("[data-demo-clock]");
  const icon = stage.querySelector("[data-demo-icon]");

  const tick = (force = false) => {
    const t = now();
    if (session) {
      if (session.end && t >= session.end) return end("Time ran out");
      if (session.kind === "download" && t >= session.finishes) return end("Download finished");
      const g = gauge(session);
      if (g === "reels") setDrums(t - session.start, !force);
      else if (g === "countdown") {
        const left = (session.end - t) / (session.end - session.start);
        setNeedle(left);
        setBands(left > 0 ? [[0, left, 3, .9]] : []);
      } else {
        const endP = dayFraction(session.end), ahead = Math.round((startOfDay(session.end) - startOfDay(t)) / DAY);
        setNeedle(dayFraction(t));
        setBands([[0, .25, 9, .14], [.75, 1, 9, .14], ...spanBands(t, session.end).map(([a, b]) => [a, b, 3, .35]),
          ...spanBands(session.start, Math.min(t, session.end)).map(([a, b]) => [a, b, 3, .9]),
          [Math.max(0, endP - .004), Math.min(1, endP + .004), 13, 1]]);
        const word = panel.querySelector("[data-word]");
        if (word) word.textContent = ahead > 0 ? `HOURS +${ahead}D` : "HOURS";
      }
      const v = panel.querySelector("[data-verdict]");
      if (v) v.textContent = verdictText(session);
      const lo = panel.querySelector("[data-lo]");
      if (lo) lo.textContent = endSummary(session);
    }
    iconText.textContent = session?.end ? ` ${short(session.end - t)}` : "";
    icon.classList.toggle("idle", !session);
    clockText.textContent = new Date(t).toLocaleString("en-US", { weekday: "short", hour: "numeric", minute: "2-digit" }).replace(",", "");
  };

  let turn = 0, last = performance.now();
  const spin = at => {
    const dt = (at - last) / 1000;
    last = at;
    if (session && gauge(session) === "reels" && !reduceMotion) {
      turn = (turn + dt * 40) % 360;
      panel.querySelector('[data-reel="l"]')?.setAttribute("transform", `rotate(${turn.toFixed(2)} 60 48)`);
      panel.querySelector('[data-reel="r"]')?.setAttribute("transform", `rotate(${(turn * 1.3 % 360).toFixed(2)} 252 48)`);
    }
    requestAnimationFrame(spin);
  };

  // Homepage: show the same instruments at two points in a sample job, without a running clock.
  if (stage.hasAttribute("data-preview")) {
    const modes = stage.querySelector(".modes");
    const finish = stage.querySelector("[data-finish]");
    const outcome = stage.querySelector("[data-outcome]");
    const examples = {
      app: { label: "While Terminal runs", title: "Terminal is running", when: "when Terminal quits", action: "Quit Terminal", done: "Terminal quit" },
      after: { label: "2 hours · Until midnight", title: "45 minutes left", when: "at midnight", action: "Skip to midnight", done: "Timer expired" },
      download: { label: "While archive.zip downloads", title: "Downloading archive.zip", when: "when the download finishes", action: "Finish download", done: "Download finished" },
    };
    const show = (kind, ended) => {
      const example = examples[kind];
      const timed = kind === "after";
      stage.classList.toggle("ended", ended);
      session = ended ? null : { kind, start: 0, end: 2 * HOUR };
      for (const button of modes.children) button.setAttribute("aria-pressed", String(button.dataset.mode === kind));
      const svg = ended ? reels(false, "STOPPED", "Session ended") : instrument(session);
      panel.innerHTML = fascia(ended ? "Idle" : "Awake", ended ? `Ended ${timed ? "12:00 AM" : "11:15 PM"}` : "Since 10:00 PM",
        ended ? example.done : example.label, ended ? "Last session" : "Session", svg, !ended);
      drums = {};
      if (timed && !ended) {
        setNeedle(45 / 120);
        setBands([[0, 45 / 120, 3, .9]]);
      } else setDrums(ended && timed ? 2 * HOUR : 75 * MIN, false);
      outcome.querySelector("b").textContent = ended ? "Normal sleep restored" : example.title;
      outcome.querySelector("span").textContent = ended ? "Your Mac can sleep on its usual schedule." : `Normal sleep resumes ${example.when}.`;
      finish.textContent = ended ? "Replay session" : example.action;
      finish.onclick = () => show(kind, !ended);
    };
    modes.hidden = finish.hidden = false;
    for (const button of modes.children) button.onclick = () => show(button.dataset.mode, false);
    show("app", false);
    if (!reduceMotion) requestAnimationFrame(spin);
    return;
  }

  // MARK: - Actions

  const SAYINGS = {
    other: "In the app, Other Time… opens a picker for any date and time.",
    settings: "In the app, this opens Settings: sessions, schedules, triggers, closed lid, Drive Alive, hot keys, notifications and statistics.",
    updates: "In the app, this checks GitHub for a new signed release and installs it.",
    about: "Midnight Oil keeps your Mac awake so your AI agents can finish. Free, with the source on GitHub.",
    quit: "In the app, quitting ends the session and hands sleep back to macOS. The demo keeps running.",
  };

  const say = text => { said.textContent = text; };

  panel.addEventListener("click", event => {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const [verb, arg] = target.dataset.action.split(/:(.*)/s);
    switch (verb) {
      case "open":
        open = open === arg ? null : arg;
        render();
        return;
      case "indefinite": start("indefinite"); say("Keeping your Mac awake until you end the session."); break;
      case "for": start("after", { end: now() + Number(arg) * MIN }); say(`Keeping your Mac awake for ${durationTitle(Number(arg))}.`); break;
      case "until":
        // The choices were drawn when the submenu opened; one may have passed since.
        if (Number(arg) <= now()) { render(); say("That time has passed. Pick another."); break; }
        start("until", { end: Number(arg) });
        say(`Keeping your Mac awake until ${clock(Number(arg))}.`);
        break;
      case "app": start("app", { app: arg }); say(`Keeping your Mac awake while ${arg} is running. When it quits, the session ends.`); break;
      case "download": start("download"); say(`In the app you'd pick a file that's downloading. This sample one finishes in ${short(DOWNLOAD.length)} of demo time.`); break;
      case "extend":
        session.end += Number(arg) * MIN;
        open = null;
        render();
        say(`Added ${durationTitle(Number(arg))}. Now until ${clock(session.end)}.`);
        break;
      case "end": end("You ended it"); say("Session ended. Your Mac can sleep again."); break;
      case "display":
        session.displaySleep = !session.displaySleep;
        render();
        say(session.displaySleep ? "The Mac stays awake, but the screen can turn off." : "The screen stays on too.");
        break;
      case "lid":
        if (session.lid || helperInstalled) {
          session.lid = !session.lid;
          render();
          say(session.lid ? "Close the lid and it keeps working. On battery, an alarm reminds you it's still running." : "Closing the lid puts the Mac to sleep again.");
        } else {
          dialog.hidden = false;
          dialog.querySelector("[data-demo-install]").focus();
        }
        break;
      case "say": say(SAYINGS[arg]); break;
    }
  });

  const closeDialog = () => { dialog.hidden = true; panel.querySelector('[data-action="lid"]')?.focus(); };
  dialog.querySelector("[data-demo-cancel]").addEventListener("click", () => { closeDialog(); say("No helper, so closing the lid would still sleep the Mac."); });
  dialog.querySelector("[data-demo-install]").addEventListener("click", () => {
    helperInstalled = true;
    if (session) session.lid = true;
    render();
    closeDialog();
    say("Helper installed. On your Mac you'd approve it once in System Settings › Login Items.");
  });
  dialog.addEventListener("keydown", event => {
    if (event.key === "Escape") closeDialog();
    if (event.key === "Tab") {
      event.preventDefault();
      dialog.querySelector("button:not(:focus)").focus();
    }
  });

  icon.addEventListener("click", () => {
    const pop = stage.querySelector(".pop");
    pop.hidden = !pop.hidden;
    icon.setAttribute("aria-expanded", String(!pop.hidden));
  });

  // MARK: - Triggers and the demo clock

  const triggerButtons = document.querySelectorAll("[data-demo-trigger]");
  function syncTriggers() {
    triggerButtons.forEach(b => {
      const on = triggersOn.has(b.dataset.demoTrigger);
      b.textContent = on ? b.dataset.on : b.dataset.off;
      b.setAttribute("aria-pressed", String(on));
    });
  }
  triggerButtons.forEach(b => b.addEventListener("click", () => {
    const name = b.dataset.demoTrigger;
    if (triggersOn.has(name)) {
      triggersOn.delete(name);
      if (session?.trigger === name) {
        const other = [...triggersOn][0];
        if (other) { start("trigger", { trigger: other }); say(`“${name}” stopped matching, so the “${other}” trigger took over.`); }
        else end(`“${name}” stopped matching`);
      } else {
        syncTriggers();
        say(`“${name}” stopped matching. It wasn't running the session, so nothing changed.`);
      }
      return;
    }
    triggersOn.add(name);
    if (!session) { start("trigger", { trigger: name }); say(`The “${name}” trigger matched and started a session on its own.`); }
    else if (session.trigger) { syncTriggers(); say(`“${name}” matched too. The “${session.trigger}” trigger is already keeping your Mac awake.`); }
    else { syncTriggers(); say(`“${name}” matched, but a session you started is running, so the trigger waits.`); }
  }));

  const speedSwitch = document.querySelector("[data-demo-speed]");
  speedSwitch?.addEventListener("click", () => {
    const fast = speed === 1;
    setSpeed(fast ? 60 : 1);
    speedSwitch.classList.toggle("on", fast);
    speedSwitch.setAttribute("aria-checked", String(fast));
    say(fast ? "Fast-forward on: one demo minute passes every second." : "Back to real time.");
  });

  render();
  setInterval(tick, 250);
  requestAnimationFrame(spin);
})();

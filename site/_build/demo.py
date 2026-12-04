"""Copy and static markup for /demo: a web copy of the menu bar panel, driven by site/demo.js."""

DEMO = {
    "path": "/demo",
    "title": "Live demo: try the Midnight Oil menu in your browser",
    "description": ("A working web copy of Midnight Oil's menu bar panel. Start, extend and end a session, "
                    "watch the counter run, and flip display sleep and closed-lid mode. Sample data, nothing to install."),
    "eyebrow": "Live demo",
    "h1": "Try the menu before you install it.",
    "lede": ("This is the Midnight Oil menu, rebuilt for the web. Start a session, extend it, end it, and flip the "
             "switches. Everything runs in this page with sample data, so nothing on your Mac changes."),
    "caption": ("A web demo with sample data. The triggers, apps and files are made up, and the session lives "
                "only in this tab. It never touches your Mac and saves nothing you do."),
}

BREW = "brew install --cask coreyhaines31/tap/midnightoil"

# Gradients the fascia SVGs fill from; the same ones the homepage hero uses.
DEFS = """<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbfbfb"/><stop offset=".35" stop-color="#8c8e90"/><stop offset=".55" stop-color="#eeeff0"/><stop offset=".8" stop-color="#6e7072"/><stop offset="1" stop-color="#d9dadb"/></linearGradient>
    <radialGradient id="face" cx=".5" cy="1.1" r="1"><stop offset="0" stop-color="#e2ddcf"/><stop offset=".7" stop-color="#f4f2eb"/></radialGradient>
    <radialGradient id="faceLit" cx=".5" cy="1.1" r="1"><stop offset="0" stop-color="#e4b768"/><stop offset=".75" stop-color="#f6dfaa"/></radialGradient>
    <linearGradient id="drumFrame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2f2f2"/><stop offset="1" stop-color="#9fa1a3"/></linearGradient>
    <linearGradient id="drumShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".6"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient>
  </defs></svg>"""

LAMP_ICON = '<svg viewBox="0 0 18 18" fill="currentColor" aria-hidden="true"><path class="lamp-flame" d="M9.9 0.1C9.13 1.73 12.33 3.06 12.2 5.28C12.14 6.76 10.73 7.5 9 7.5C7.14 7.5 5.8 6.61 5.8 5.13C5.8 3.8 6.82 3.21 7.34 2.32C7.72 3.21 8.1 3.65 8.62 3.8C7.98 2.17 9.13 0.84 9.9 0.1Z"/><path class="lamp-wick" d="M9.73 0.8C9.1 2.21 11.7 3.36 11.6 5.28C11.55 6.56 10.4 7.2 9 7.2C7.49 7.2 6.4 6.43 6.4 5.15C6.4 4 7.23 3.49 7.65 2.72C7.96 3.49 8.27 3.87 8.69 4C8.17 2.59 9.1 1.44 9.73 0.8Z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><rect x="5.6" y="7.7" width="6.8" height="1.6" rx=".5"/><rect x="2.25" y="10.05" width="13.5" height="7.2" rx="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="4.8" y="13.2" width="8.4" height="2.4" rx=".4"/></svg>'

# The panel itself is drawn by demo.js; without JavaScript the homepage's static panel says what it looks like.
STAGE = f"""<div class="demo-stage" data-demo>
          <div class="demo-mbar">
            <span class="demo-mbar-apple" aria-hidden="true"></span>
            <button type="button" class="demo-mbar-item" data-demo-icon aria-expanded="true" aria-controls="demo-panel">{LAMP_ICON}<span data-demo-remaining></span><span class="sr">Midnight Oil menu</span></button>
            <span class="demo-mbar-clock" data-demo-clock></span>
          </div>
          <div class="bx-mount demo-mount">
            <span class="bx-screw"></span><span class="bx-screw"></span><span class="bx-screw"></span><span class="bx-screw"></span>
            <div class="pop dark" style="--acc:#7a74ff" id="demo-panel"><div class="menuwrap dark" data-demo-panel>
              <noscript><p class="demo-noscript">The live demo needs JavaScript. The <a href="/">homepage</a> shows the same menu as a picture.</p></noscript>
            </div></div>
            <div class="demo-dialog" data-demo-dialog hidden role="alertdialog" aria-modal="true" aria-labelledby="demo-dialog-title" aria-describedby="demo-dialog-text">
              <div class="demo-dialog-box">
                <img src="/images/icon-96.webp" alt="" width="48" height="48">
                <b id="demo-dialog-title">Install the Closed-Lid Helper?</b>
                <p id="demo-dialog-text">macOS sleeps a laptop when its lid closes, no matter what apps ask. Midnight Oil needs a small helper, approved once in System Settings › Login Items, to turn that off during a session. Sleep is restored as soon as the session ends or Midnight Oil quits.</p>
                <div><button type="button" class="demo-btn" data-demo-cancel>Cancel</button><button type="button" class="demo-btn primary" data-demo-install>Install Helper</button></div>
              </div>
            </div>
          </div>
          <p class="demo-said" data-demo-said aria-live="polite"></p>
        </div>"""

SIDE = """<div class="demo-side">
          <div class="demo-card">
            <h2>Things that happen on a real Mac</h2>
            <p>Triggers start a session on their own when your setup matches, and end it when it stops matching. Try two sample ones.</p>
            <div class="demo-sim">
              <button type="button" class="demo-btn" data-demo-trigger="Docked at desk" data-on="Undock" data-off="Dock at desk">Dock at desk</button>
              <button type="button" class="demo-btn" data-demo-trigger="Claude Code running" data-on="Quit Claude Code" data-off="Start Claude Code">Start Claude Code</button>
            </div>
          </div>
          <div class="demo-card">
            <h2>Don't want to wait?</h2>
            <p>Run the demo clock at one minute per second to watch the counter roll and timed sessions run out.</p>
            <label class="demo-switch"><button type="button" class="tog" role="switch" aria-checked="false" data-demo-speed aria-label="Fast-forward the demo clock"></button><span>Fast-forward</span></label>
          </div>
          <div class="demo-card">
            <h2>Try this</h2>
            <ul>
              <li>Open <b>Keep Awake For</b> and pick 15 minutes, then <b>Extend Session</b>.</li>
              <li>Turn on <b>Stay awake with lid closed</b>.</li>
              <li>Pick a time under <b>Keep Awake Until</b> to see the 24-hour dial.</li>
              <li><b>End Session</b>, then let a trigger start a new one.</li>
            </ul>
          </div>
        </div>"""

/* ==========================================================
   TrackMyHealth – phone layout
   • When a page's side menu is hidden (phones, small tablets), a menu
     bar appears at the bottom: Dashboard, Workout, Muscle Map,
     Nutrition and "More" (every other page, your name, Sign out).
   • Makes buttons and text boxes finger-sized, and stops iPhones from
     zooming in when you tap a text box.
   ========================================================== */
(function () {
  var MAIN = [
    ['muscle-dashboard.html', '📊', 'Dashboard'],
    ['workout-tracker.html', '🏋️', 'Workout'],
    ['muscle-map.html', '🧍', 'Muscle Map'],
    ['nutrition-tracker.html', '🥗', 'Nutrition']
  ];
  var MORE = [
    ['strength-progress.html', '📈', 'Strength Progress'],
    ['recovery-tracker.html', '🔄', 'Recovery Tracker'],
    ['body-measurements.html', '📏', 'Body Measurements'],
    ['progress-photos.html', '📸', 'Progress Photos'],
    ['goals.html', '🎯', 'Goals'],
    ['calendar.html', '📅', 'Calendar'],
    ['reviews.html', '⭐', 'Reviews'],
    ['settings.html', '⚙️', 'Settings'],
    ['index.html', '🏠', 'Home page']
  ];
  var page = (window.__tmhPage || location.pathname.split('/').pop() || 'index.html').toLowerCase();

  var css = '' +
    /* bottom bar */
    '.mbar{display:none;position:fixed;left:0;right:0;bottom:0;z-index:500;background:rgba(12,12,18,.96);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);' +
    'border-top:1px solid rgba(212,175,95,.22);padding:6px 6px calc(6px + env(safe-area-inset-bottom));grid-template-columns:repeat(5,minmax(0,1fr));gap:2px}' +
    'body.has-mbar .mbar{display:grid}' +
    '.mbar a,.mbar button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;border-radius:12px;text-decoration:none;' +
    'color:#9aa2c4;font:600 10.5px Inter,system-ui,sans-serif;background:transparent;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent;padding:4px 2px}' +
    '.mbar .i{font-size:21px;line-height:1}' +
    '.mbar .on{color:#fff;background:rgba(108,99,255,.22)}' +
    '.mbar a:focus-visible,.mbar button:focus-visible,.msheet a:focus-visible,.msheet button:focus-visible{outline:2px solid #d4af5f;outline-offset:2px}' +
    /* "More" panel */
    '.mshade{position:fixed;inset:0;z-index:510;background:rgba(0,0,0,.55);opacity:0;pointer-events:none;transition:opacity .2s}' +
    '.mshade.open{opacity:1;pointer-events:auto}' +
    '.msheet{position:fixed;left:0;right:0;bottom:0;z-index:520;background:#12121a;border-top:1px solid rgba(212,175,95,.3);border-radius:20px 20px 0 0;' +
    'padding:10px 16px calc(16px + env(safe-area-inset-bottom));transform:translateY(105%);visibility:hidden;transition:transform .25s ease,visibility 0s .25s;max-height:85vh;overflow-y:auto;color:#e8eeff;font-family:Inter,system-ui,sans-serif}' +
    '.msheet.open{transform:none;visibility:visible;transition:transform .25s ease}' +
    '.msheet .grab{width:40px;height:4px;border-radius:3px;background:rgba(255,255,255,.2);margin:2px auto 12px}' +
    '.msheet .who{display:flex;align-items:center;gap:12px;padding:6px 4px 14px;border-bottom:1px solid rgba(255,255,255,.08);margin-bottom:10px}' +
    '.msheet .av{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#6c63ff,#a78bfa);display:flex;align-items:center;justify-content:center;font-weight:800;flex:none}' +
    '.msheet .nm{font-weight:700;font-size:15px}.msheet .em{font-size:12.5px;color:#8a93b8;overflow-wrap:anywhere}' +
    '.msheet .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}' +
    '.msheet .grid a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:78px;border-radius:14px;background:rgba(255,255,255,.04);' +
    'border:1px solid rgba(255,255,255,.07);color:#e8eeff;text-decoration:none;font-size:12.5px;font-weight:600;text-align:center;padding:8px 4px;line-height:1.25}' +
    '.msheet .grid a .i{font-size:24px}.msheet .grid a.on{border-color:rgba(212,175,95,.55);background:rgba(212,175,95,.1)}' +
    '.msheet .out{width:100%;margin-top:14px;min-height:48px;border-radius:12px;border:1px solid rgba(239,68,68,.4);background:rgba(239,68,68,.08);color:#fca5a5;font:700 14px Inter,system-ui,sans-serif;cursor:pointer}' +
    '.msheet .close{width:100%;margin-top:8px;min-height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.1);background:transparent;color:#c9cfe8;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}' +
    /* page fixes while the phone menu is showing */
    'body.has-mbar{padding-bottom:calc(76px + env(safe-area-inset-bottom))!important}' +
    'body.has-mbar .tmh-chip{display:none!important}' +
    'body.has-mbar input:not([type=range]):not([type=checkbox]):not([type=radio]),body.has-mbar select,body.has-mbar textarea{font-size:16px!important}' +
    'body.has-mbar input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file]),body.has-mbar select{min-height:42px}' +
    'body.has-mbar main button,body.has-mbar .main button,body.has-mbar main select{min-height:40px;min-width:40px}' +
    'body.has-mbar input[type=range]{min-height:30px}' +
    'body.has-mbar .topbar{flex-wrap:wrap;row-gap:12px;column-gap:12px}' +
    'body.has-mbar .topbar>:first-child{flex:1 1 220px;min-width:0}' +
    'body.has-mbar .topbar-actions,body.has-mbar .topbar-right{flex-wrap:wrap;gap:8px}' +
    'body.has-mbar .rv-sort-btn{min-height:40px}body.has-mbar footer a{display:inline-block;padding:12px 6px}' +
    'body.has-mbar .card-link,body.has-mbar .view-all{display:inline-flex;align-items:center;min-height:40px;padding:0 6px}' +
    '@media(prefers-reduced-motion:reduce){.msheet,.mshade{transition:none}}';

  function initials(n) { return String(n || '?').trim().split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function build() {
    if (document.querySelector('.mbar')) return;
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var inMore = MORE.some(function (m) { return m[0] === page; });

    var bar = document.createElement('nav'); bar.className = 'mbar'; bar.setAttribute('aria-label', 'Main menu');
    bar.innerHTML = MAIN.map(function (m) {
      var on = m[0] === page;
      return '<a href="' + m[0] + '"' + (on ? ' class="on" aria-current="page"' : '') + '><span class="i" aria-hidden="true">' + m[1] + '</span>' + m[2] + '</a>';
    }).join('') + '<button type="button" class="more' + (inMore ? ' on' : '') + '" aria-haspopup="dialog" aria-expanded="false"><span class="i" aria-hidden="true">☰</span>More</button>';
    document.body.appendChild(bar);

    var A = window.TMHAuth, acc = (A && A.account && A.account()) || {};
    var name = (A && A.name && A.name()) || acc.name || '';
    try { var u = JSON.parse(localStorage.getItem('tmh_user') || 'null'); if (u && u.name) name = u.name; } catch (e) {}
    var signedIn = !!(A && A.signedIn && A.signedIn());

    var shade = document.createElement('div'); shade.className = 'mshade';
    var sheet = document.createElement('div'); sheet.className = 'msheet'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'All pages');
    sheet.innerHTML = '<div class="grab"></div>' +
      (name || acc.email ? '<div class="who"><div class="av">' + esc(initials(name || acc.email)) + '</div><div><div class="nm">' + esc(name || 'Your account') + '</div>' + (acc.email ? '<div class="em">' + esc(acc.email) + '</div>' : '') + '</div></div>' : '') +
      '<div class="grid">' + MORE.map(function (m) {
        return '<a href="' + m[0] + '"' + (m[0] === page ? ' class="on" aria-current="page"' : '') + '><span class="i" aria-hidden="true">' + m[1] + '</span>' + m[2] + '</a>';
      }).join('') + '</div>' +
      (signedIn ? '<button type="button" class="out">↩ Sign out</button>' : '') +
      '<button type="button" class="close">Close</button>';
    document.body.appendChild(shade); document.body.appendChild(sheet);

    var moreBtn = bar.querySelector('.more');
    function open() { shade.classList.add('open'); sheet.classList.add('open'); moreBtn.setAttribute('aria-expanded', 'true'); var f = sheet.querySelector('.grid a'); if (f) f.focus({ preventScroll: true }); }
    function close() { shade.classList.remove('open'); sheet.classList.remove('open'); moreBtn.setAttribute('aria-expanded', 'false'); }
    moreBtn.addEventListener('click', open);
    shade.addEventListener('click', close);
    sheet.querySelector('.close').addEventListener('click', function () { close(); moreBtn.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) { close(); moreBtn.focus(); } });
    var out = sheet.querySelector('.out');
    if (out) out.addEventListener('click', function () { out.textContent = 'Signing out…'; A.signOut(); });

    // Show the bar exactly when the page's own side menu is hidden
    var side = document.querySelector('.sidebar');
    function check() {
      var hidden = side ? getComputedStyle(side).display === 'none' : window.innerWidth <= 700;
      document.body.classList.toggle('has-mbar', hidden);
      if (!hidden) close();
    }
    check();
    window.addEventListener('resize', check);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();

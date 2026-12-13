/* ==========================================================
   TrackMyHealth – sign in (same idea as myCV.com)
   ----------------------------------------------------------
   • The account (name, email, password check) is saved in this
     browser, on this device. Your training data is NOT touched:
     workouts, meals, recovery, photos and goals stay exactly where
     they are, whether you are signed in or not.
   • Pages of the app ask you to sign in first. The home page and
     the sign-in page are open to everyone.
   • This is a sign-in for this device only, not online accounts.
     Real accounts (the same login on every device) need a server.
   ========================================================== */
(function () {
  var ACC = 'tmh_account', SES = 'tmh_session', NEXT = 'tmh_next', TAB = 'tmh_auth_tab';
  var OPEN = ['index.html', 'login.html', ''];

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function readJSON(k) { try { return JSON.parse(get(k) || 'null'); } catch (e) { return null; } }
  // Can this browser view save anything? (Private windows and some embedded views can't.)
  var canSave = (function () { try { var t = '__tmh_t'; localStorage.setItem(t, '1'); localStorage.removeItem(t); return true; } catch (e) { return false; } })();
  // If saving is blocked, give the pages a temporary memory so they still work (nothing is kept after closing)
  if (!canSave) {
    var mem = {};
    var store = { getItem: function (k) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; },
      setItem: function (k, v) { mem[k] = String(v); }, removeItem: function (k) { delete mem[k]; },
      clear: function () { mem = {}; }, key: function (i) { return Object.keys(mem)[i] || null; },
      get length() { return Object.keys(mem).length; } };
    try { Object.defineProperty(window, 'localStorage', { value: store, configurable: true }); } catch (e) {}
  }

  // Which page is this? (in the one-file preview the page name is given to us)
  var page = (window.__tmhPage || location.pathname.split('/').pop() || 'index.html').toLowerCase();
  function go(name) {
    if (window.parent && window.parent !== window && window.parent.__tmhGo) window.parent.__tmhGo(name);
    else location.href = name;
  }

  // Password check value: SHA-256 of salt + password (never the password itself)
  function toHex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function hash(salt, password) {
    var text = salt + ':' + password;
    if (window.crypto && crypto.subtle && window.TextEncoder) {
      return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(toHex);
    }
    // Fallback for very old browsers
    var h = 5381; for (var i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
    return Promise.resolve('x' + (h >>> 0).toString(16));
  }
  function newSalt() {
    var a = new Uint8Array(16);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a); else for (var i = 0; i < 16; i++) a[i] = Math.random() * 256 | 0;
    return toHex(a.buffer);
  }

  // What is already saved on this device (shown on the sign-in page so people know it stays)
  function savedData() {
    var out = { workouts: 0, meals: 0, recovery: 0, measurements: 0, photos: 0, goals: 0 };
    var wt = readJSON('mt_wt_v5');
    if (wt && wt.days) out.workouts = wt.days.filter(function (d) { return d && d.exercises && d.exercises.length; }).length;
    var nt = readJSON('mt_nut_v4');
    if (nt && nt.days) nt.days.forEach(function (d) { out.meals += (d.entries || []).length; });
    var rc = readJSON('mt_recovery_v1'); if (rc) out.recovery = Object.keys(rc).length;
    var ms = readJSON('mt_measurements_v1'); if (ms && ms.length) out.measurements = ms.length;
    var ph = readJSON('mt_photos_v1'); if (ph && ph.length) out.photos = ph.length;
    var gl = readJSON('mt_goals_v1'); if (gl && gl.length) out.goals = gl.length;
    out.any = out.workouts + out.meals + out.recovery + out.measurements + out.photos + out.goals > 0 || !!get('tmh_user');
    return out;
  }

  var Auth = {
    account: function () { return readJSON(ACC); },
    signedIn: function () { var a = readJSON(ACC), s = readJSON(SES); return !!(a && s && s.email === a.email); },
    name: function () { var a = readJSON(ACC); return a ? a.name : ''; },
    savedData: savedData,
    canSave: canSave,
    // Create the account for this device. Existing training data stays as it is.
    create: function (name, email, password) {
      var existing = readJSON(ACC);
      if (existing && existing.email !== email.toLowerCase()) {
        return Promise.reject(new Error('This device already has an account for ' + existing.email + '. Sign in with it instead.'));
      }
      var salt = newSalt();
      return hash(salt, password).then(function (h) {
        var acc = { name: name, email: email.toLowerCase(), salt: salt, hash: h, created: new Date().toISOString() };
        if (!set(ACC, JSON.stringify(acc))) throw new Error('Your browser is blocking saving, so the account could not be created.');
        set(SES, JSON.stringify({ email: acc.email, at: Date.now() }));
        // Use the account name in the profile if the profile has no name yet
        var u = readJSON('tmh_user');
        if (u && !u.name) { u.name = name; set('tmh_user', JSON.stringify(u)); set('muscletrack_user', JSON.stringify(u)); }
        return acc;
      });
    },
    signIn: function (email, password) {
      var acc = readJSON(ACC);
      if (!acc) return Promise.reject(new Error('There is no account on this device yet. Choose "Create Account" first.'));
      if (acc.email !== email.toLowerCase()) return Promise.reject(new Error('That email doesn\'t match the account on this device.'));
      return hash(acc.salt, password).then(function (h) {
        if (h !== acc.hash) throw new Error('Wrong password. Try again, or use "Forgot password?".');
        set(SES, JSON.stringify({ email: acc.email, at: Date.now() }));
        return acc;
      });
    },
    // New password for the account on this device (training data stays)
    reset: function (email, password) {
      var acc = readJSON(ACC);
      if (!acc || acc.email !== email.toLowerCase()) return Promise.reject(new Error('That email doesn\'t match the account on this device.'));
      var salt = newSalt();
      return hash(salt, password).then(function (h) { acc.salt = salt; acc.hash = h; set(ACC, JSON.stringify(acc)); set(SES, JSON.stringify({ email: acc.email, at: Date.now() })); return acc; });
    },
    signOut: function () { del(SES); go('index.html'); },
    // Where to go after signing in
    afterSignIn: function () {
      var next = get(NEXT); del(NEXT);
      var u = readJSON('tmh_user');
      if (!u || !u.name) { set('tmh_open_setup', '1'); go('index.html'); return; }
      go(next && OPEN.indexOf(next) < 0 ? next : 'muscle-dashboard.html');
    },
    openLogin: function (tab) { set(TAB, tab || 'signin'); go('login.html'); },
    takeTab: function () { var t = get(TAB); del(TAB); return t; },
    go: go
  };
  window.TMHAuth = Auth;

  // ---------- Protect the app pages ----------
  if (canSave && OPEN.indexOf(page) < 0 && !Auth.signedIn()) {
    set(NEXT, page);
    set(TAB, Auth.account() ? 'signin' : 'create');
    if (window.parent && window.parent !== window && window.parent.__tmhGo) { window.parent.__tmhGo('login.html'); }
    else { document.documentElement.style.visibility = 'hidden'; location.replace('login.html'); }
    return;
  }

  // ---------- Sign out button + name on every app page ----------
  document.addEventListener('DOMContentLoaded', function () {
    if (OPEN.indexOf(page) >= 0 || !Auth.signedIn()) return;
    var css = document.createElement('style');
    css.textContent =
      '.tmh-out{display:flex;align-items:center;gap:6px;margin-top:6px;background:transparent;border:1px solid rgba(212,175,95,.3);color:#c9c3ff;border-radius:8px;padding:5px 10px;font:600 11.5px Inter,sans-serif;cursor:pointer}' +
      '.tmh-out:hover{border-color:#d4af5f;color:#f3d48a}' +
      '.tmh-chip{display:none;position:fixed;top:10px;right:10px;z-index:400;background:rgba(20,20,28,.92);border:1px solid rgba(212,175,95,.35);color:#e8eeff;border-radius:20px;padding:8px 14px;font:600 13px Inter,sans-serif;cursor:pointer;min-height:40px}' +
      '@media(max-width:700px){.tmh-chip{display:block}}';
    document.head.appendChild(css);
    var acc = Auth.account();
    var user = document.querySelector('.sb-user');
    if (user) {
      var box = user.lastElementChild;
      var b = document.createElement('button');
      b.className = 'tmh-out'; b.type = 'button'; b.title = 'Signed in as ' + acc.email;
      b.textContent = '↩ Sign out';
      b.addEventListener('click', Auth.signOut);
      (box || user).appendChild(b);
    }
    // On phones the side menu is hidden, so add a small sign-out button at the top
    var chip = document.createElement('button');
    chip.className = 'tmh-chip'; chip.type = 'button'; chip.textContent = '↩ Sign out';
    chip.addEventListener('click', Auth.signOut);
    document.body.appendChild(chip);
  });
})();

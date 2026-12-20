(function () {
  var root = document.documentElement;
  function safe(fn) { try { return fn(); } catch (x) { return null; } }

  /* Theme toggle (remembers the choice) */
  var tbtn = document.getElementById('theme');
  function isDark() {
    var t = root.getAttribute('data-theme');
    return t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
  function paint() {
    var d = isDark();
    tbtn.textContent = d ? '☀' : '☾';
    tbtn.setAttribute('aria-label', d ? 'Switch to light theme' : 'Switch to dark theme');
  }
  var saved = safe(function () { return localStorage.getItem('theme'); });
  if (saved) root.setAttribute('data-theme', saved);
  paint();
  tbtn.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    safe(function () { localStorage.setItem('theme', next); });
    paint();
  });

  /* Mobile menu */
  var nav = document.getElementById('nav'), menu = document.getElementById('menu');
  function closeMenu() {
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded', 'false');
    menu.textContent = '☰';
  }
  menu.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', open);
    menu.textContent = open ? '✕' : '☰';
  });
  nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* Highlight the current section in the menu, and fill skill bars when seen */
  var links = [].slice.call(nav.querySelectorAll('a'));
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section.block').forEach(function (s) { spy.observe(s); });

    var fill = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('go'); fill.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('.meter').forEach(function (m) { fill.observe(m); });
  } else {
    document.querySelectorAll('.meter').forEach(function (m) { m.classList.add('go'); });
  }

  /* Contact form: validate, then open the email app */
  var EMAIL = 'you@example.com'; // change this to your real email
  var form = document.getElementById('form'), status = document.getElementById('status');
  function check(id, errId, msg, ok) {
    var el = document.getElementById(id), er = document.getElementById(errId);
    var good = ok(el.value.trim());
    er.textContent = good ? '' : msg;
    el.setAttribute('aria-invalid', !good);
    return good;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var a = check('n', 'en', 'Enter your name.', function (v) { return v.length > 1; });
    var b = check('e', 'ee', 'Enter a valid email address, like name@example.com.', function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    });
    var c = check('m', 'em', 'Write a message of at least 10 characters.', function (v) { return v.length >= 10; });
    if (!(a && b && c)) { status.textContent = ''; return; }
    var name = document.getElementById('n').value.trim();
    var body = document.getElementById('m').value.trim() + '\n\nFrom: ' + name + ' (' + document.getElementById('e').value.trim() + ')';
    window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Message from ' + name) + '&body=' + encodeURIComponent(body);
    status.textContent = 'Thanks, ' + name + '. Your email app should open with the message ready to send.';
    form.reset();
  });


  document.getElementById('yr').textContent = new Date().getFullYear();
})();

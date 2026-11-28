// Cookie consent banner (basic consent mode).
// Google Tag Manager and Analytics are loaded by ezzeLoadAnalytics(), defined in each page's <head>,
// only after the visitor clicks Accept (or on later visits once they have accepted).
// This file shows the banner until the visitor chooses, saves the choice, and adds a
// "Cookie settings" link to the footer so the choice can be changed later.
(function () {
  var KEY = 'ezze-consent';

  function save(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
  }
  function saved() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function apply(value) {
    if (value === 'granted') {
      // Loads Google Tag Manager and Analytics for the first time (defined in each page's <head>).
      if (typeof window.ezzeLoadAnalytics === 'function') window.ezzeLoadAnalytics();
      return;
    }
    // Stop GA4 immediately on this page too (it may already be loaded from an earlier Accept).
    window['ga-disable-G-GEDBG2LGNV'] = true;
    if (typeof gtag === 'function') gtag('consent', 'update', { analytics_storage: 'denied' });
    clearAnalyticsCookies();
  }
  // Withdrawing consent must also remove cookies Google Analytics set earlier (_ga, _ga_<ID>).
  function clearAnalyticsCookies() {
    var host = location.hostname;
    var domains = ['', host, '.' + host, '.' + host.split('.').slice(-2).join('.')];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function showBanner() {
    if (document.getElementById('cookiebar')) return;
    var bar = document.createElement('div');
    bar.id = 'cookiebar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie consent');
    bar.innerHTML =
      '<p>We use analytics cookies to understand how visitors use our website. You can accept or decline them. <a href="privacy.html">Privacy policy</a></p>' +
      '<div class="cookiebtns"><button type="button" class="btn" data-choice="granted">Accept</button>' +
      '<button type="button" class="btn ghost" data-choice="denied">Decline</button></div>';
    bar.addEventListener('click', function (e) {
      var choice = e.target.getAttribute && e.target.getAttribute('data-choice');
      if (!choice) return;
      save(choice);
      apply(choice);
      bar.remove();
    });
    document.body.appendChild(bar);
  }

  function addSettingsLink() {
    var wrap = document.querySelector('footer .wrap');
    if (!wrap) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'linkbtn';
    b.textContent = 'Cookie settings';
    b.addEventListener('click', showBanner);
    wrap.appendChild(b);
  }

  addSettingsLink();
  if (!saved()) showBanner();
})();

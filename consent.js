// Cookie consent banner for Google Analytics (consent mode v2).
// Each page's <head> sets every consent type to "denied" by default and applies a saved choice.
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
    if (typeof gtag === 'function') {
      gtag('consent', 'update', { analytics_storage: value === 'granted' ? 'granted' : 'denied' });
    }
  }

  function showBanner() {
    if (document.getElementById('cookiebar')) return;
    var bar = document.createElement('div');
    bar.id = 'cookiebar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie consent');
    bar.innerHTML =
      '<p>We use analytics cookies to understand how visitors use our website. You can accept or decline them.</p>' +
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

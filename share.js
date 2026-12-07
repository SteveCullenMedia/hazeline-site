/* Cullen Studios share button (game-agnostic; hub web-demos/BRIEF.md "Share button"). One file for the demo and the site pages.
   Any element with data-hz-share="<where>" (landing, title, end_card, daily, panel, thanks) shares the site's root address with ?utm_source=share_<where>&utm_medium=share.
   A phone opens its own share sheet (navigator.share); where there is none the link is copied and a small note says so; if copying fails too, the link shows in a box to copy by hand. Never an alert. A cancelled share is not an error.
   Events (through DemoStack, if it is there): share_clicked {from}, share_done {how: native|copy}.
   Settings: HzShare.config({GAME_SLUG, GAME_NAME, APPSTORE_URL}). APPSTORE_URL empty = before launch wording. */
(function (w) {
  'use strict';
  var C = {};
  function url(from) { return 'https://' + (C.GAME_SLUG || 'hazeline') + '.thecullenstudios.com/?utm_source=share_' + encodeURIComponent(from || 'landing') + '&utm_medium=share'; }
  function words() { var n = C.GAME_NAME || 'Hazeline'; return { title: n, text: C.APPSTORE_URL ? n + ' is out on iPhone and iPad. Try the free web demo or get the app.' : 'Play ' + n + ' free in your browser. Coming to iPad and iPhone.' }; }
  function track(n, p) { try { if (w.DemoStack) w.DemoStack.track(n, p); } catch (e) {} }
  function note(btn, text, link) {
    var host = btn.parentNode, n = host.querySelector('.hz-sh-note');
    if (!n) { n = document.createElement('div'); n.className = 'hz-sh-note'; n.setAttribute('role', 'status'); host.appendChild(n); }
    n.textContent = '';
    if (link) { var i = document.createElement('input'); i.className = 'hz-sh-link'; i.readOnly = true; i.value = link; i.setAttribute('aria-label', 'Link to copy'); i.addEventListener('focus', function () { i.select(); }); n.appendChild(i); try { i.focus(); i.select(); } catch (e) {} }
    else n.textContent = text;
  }
  function legacy(u) { try { var t = document.createElement('textarea'); t.value = u; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0'; document.body.appendChild(t); t.select(); var ok = document.execCommand && document.execCommand('copy'); document.body.removeChild(t); return !!ok; } catch (e) { return false; } }
  function copy(u, btn) {
    var done = function () { track('share_done', { how: 'copy' }); note(btn, 'LINK COPIED'); }, fail = function () { if (legacy(u)) done(); else note(btn, '', u); };
    try { if (w.navigator.clipboard && w.navigator.clipboard.writeText) w.navigator.clipboard.writeText(u).then(done, fail); else fail(); } catch (e) { fail(); }
  }
  function click(btn, from) {
    from = from || btn.getAttribute('data-hz-share') || 'landing'; track('share_clicked', { from: from });
    var u = url(from), wd = words();
    try {
      if (w.navigator.share) { w.navigator.share({ title: wd.title, text: wd.text, url: u }).then(function () { track('share_done', { how: 'native' }); }, function (e) { if (e && e.name === 'AbortError') return; copy(u, btn); }); return; }
    } catch (e) {}
    copy(u, btn);
  }
  var bound = false;
  function bind() { if (bound) return api; bound = true; document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-hz-share]'); if (b) { e.preventDefault(); click(b); } }, true); return api; }
  var api = w.HzShare = { config: function (s) { C = s || {}; return api; }, bind: bind, click: click, url: url, words: words };
})(window);

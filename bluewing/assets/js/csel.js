/* Themed dropdown list for form <select data-csel> fields (same look as Careers "Apply for").
   The native <select> stays in the form, hidden, so values, validation and reset work as before. */
(function () {
  'use strict';
  var CSS = '.csel__native{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;border:0!important;opacity:0;pointer-events:none}' +
    '.csel{position:relative}' +
    '.csel__btn{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border:1px solid var(--line);border-radius:var(--r);background:var(--paper);color:var(--ink);font:inherit;font-size:var(--fs-sm);text-align:left;cursor:pointer;transition:border-color var(--d1)}' +
    '.csel__btn:focus-visible,.csel__btn[aria-expanded="true"]{border-color:var(--accent);outline:none}' +
    '.csel__btn svg{flex:none;width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;color:var(--accent);transition:transform var(--d2) var(--ease)}' +
    '.csel__btn[aria-expanded="true"] svg{transform:rotate(180deg)}' +
    '.csel__val{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.csel__val.is-ph{color:var(--steel-2)}' +
    '.fld.has-err .csel__btn{border-color:var(--error)}' +
    '.csel__list{position:absolute;z-index:20;left:0;right:0;top:calc(100% + 6px);margin:0;padding:6px;list-style:none;background:var(--paper);border:1px solid var(--line);border-top:3px solid var(--accent);border-radius:var(--r);box-shadow:0 22px 44px -18px rgba(6,21,35,.35);max-height:300px;overflow:auto;outline:none}' +
    '.csel__opt{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:2px;font-size:var(--fs-sm);color:var(--ink);cursor:pointer}' +
    '.csel__opt.is-act{background:var(--concrete)}' +
    '.csel__opt[aria-selected="true"]{color:var(--accent);font-weight:600}' +
    '.csel__opt[aria-selected="true"]::after{content:"";flex:none;width:8px;height:8px;border-radius:50%;background:var(--accent)}';
  var ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var n = 0;

  function enhance(sel) {
    if (sel.classList.contains('csel__native')) return;
    var k = 'csel' + (++n), form = sel.form;
    var fld = sel.closest('.fld');
    var label = fld && fld.querySelector('label');
    if (label && !label.id) label.id = k + '-lbl';
    var ph = sel.querySelector('option[value=""]');
    var phText = ph ? ph.textContent : 'Select';

    sel.classList.add('csel__native'); sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    var wrap = document.createElement('div'); wrap.className = 'csel';
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'csel__btn'; btn.id = k + '-btn';
    btn.setAttribute('aria-haspopup', 'listbox'); btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-labelledby', (label ? label.id + ' ' : '') + btn.id);
    btn.innerHTML = '<span class="csel__val"></span>' + ARROW;
    var val = btn.firstChild;
    var list = document.createElement('ul');
    list.className = 'csel__list'; list.setAttribute('role', 'listbox'); list.tabIndex = -1; list.hidden = true;
    if (label) list.setAttribute('aria-labelledby', label.id);
    var items = [];
    Array.prototype.forEach.call(sel.options, function (o) {
      if (!o.value) return;
      var li = document.createElement('li');
      li.className = 'csel__opt'; li.id = k + '-opt-' + items.length; li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', 'false'); li.setAttribute('data-value', o.value); li.textContent = o.textContent;
      list.appendChild(li); items.push(li);
    });
    wrap.appendChild(btn); wrap.appendChild(list);
    sel.insertAdjacentElement('afterend', wrap);
    if (label) label.setAttribute('for', btn.id);

    var active = -1;
    function sync() {
      var v = sel.value, o = sel.selectedOptions[0];
      val.textContent = v && o ? o.textContent : phText;
      val.classList.toggle('is-ph', !v);
      items.forEach(function (li) { li.setAttribute('aria-selected', li.getAttribute('data-value') === v ? 'true' : 'false'); });
    }
    function setActive(i) {
      if (!items.length) return;
      active = Math.max(0, Math.min(items.length - 1, i));
      items.forEach(function (li, j) { li.classList.toggle('is-act', j === active); });
      list.setAttribute('aria-activedescendant', items[active].id);
      items[active].scrollIntoView({ block: 'nearest' });
    }
    function open() {
      document.querySelectorAll('.csel__list:not([hidden])').forEach(function (l) {
        if (l !== list) { l.hidden = true; l.previousElementSibling.setAttribute('aria-expanded', 'false'); }
      });
      list.hidden = false; btn.setAttribute('aria-expanded', 'true');
      var cur = -1;
      items.forEach(function (li, j) { if (li.getAttribute('data-value') === sel.value) cur = j; });
      setActive(cur < 0 ? 0 : cur); list.focus();
    }
    function close(refocus) {
      list.hidden = true; btn.setAttribute('aria-expanded', 'false');
      if (refocus) btn.focus();
    }
    function choose(i) {
      sel.value = items[i].getAttribute('data-value'); sync();
      sel.dispatchEvent(new Event('input', { bubbles: true }));
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      close(true);
    }
    btn.addEventListener('click', function () { if (list.hidden) open(); else close(true); });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); }
    });
    list.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
      else if (e.key === 'End') { e.preventDefault(); setActive(items.length - 1); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'Tab') { close(false); }
    });
    list.addEventListener('mousemove', function (e) {
      var li = e.target.closest('.csel__opt'); if (li) setActive(items.indexOf(li));
    });
    list.addEventListener('click', function (e) {
      var li = e.target.closest('.csel__opt'); if (li) choose(items.indexOf(li));
    });
    document.addEventListener('click', function (e) { if (!list.hidden && !wrap.contains(e.target)) close(false); });
    sel.addEventListener('focus', function () { btn.focus(); });   // validation focuses the native field
    sel.addEventListener('change', sync);
    if (form) form.addEventListener('reset', function () { setTimeout(sync, 0); });
    sync();
  }

  function init() {
    var sels = document.querySelectorAll('select[data-csel]');
    if (!sels.length) return;
    if (!document.getElementById('csel-css')) {
      var st = document.createElement('style'); st.id = 'csel-css'; st.textContent = CSS;
      document.head.appendChild(st);
    }
    Array.prototype.forEach.call(sels, enhance);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

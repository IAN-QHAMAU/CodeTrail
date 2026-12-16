import type { Check } from '@/lib/types';

/**
 * Builds the document for the sandboxed preview iframe.
 * The iframe uses sandbox="allow-scripts" without allow-same-origin, so the
 * learner's code runs in an opaque origin with no access to CodeTrail, its
 * cookies or storage. Results come back through postMessage only.
 */
export function buildPreview(code: string, language: string, opts: { checks?: Check[] | null; token: string }) {
  const safe = (s: string) => s.replace(/<\/script/gi, '<\\/script');
  const checksJson = JSON.stringify(opts.checks ?? []).replace(/</g, '\\u003c');

  const bootstrap = `<script>
(function(){
  var token = ${JSON.stringify(opts.token)};
  window.__ctLogs = [];
  function fmt(a){ try { return typeof a === 'string' ? a : JSON.stringify(a); } catch(e){ return String(a); } }
  function send(type, payload){ parent.postMessage({ source: 'ct-preview', token: token, type: type, payload: payload }, '*'); }
  ['log','info','warn','error'].forEach(function(level){
    var orig = console[level];
    console[level] = function(){
      var text = Array.prototype.map.call(arguments, fmt).join(' ');
      window.__ctLogs.push(text);
      send('console', { level: level, text: text });
      try { orig.apply(console, arguments); } catch(e){}
    };
  });
  window.addEventListener('error', function(e){
    var msg = (e && e.message) ? e.message : 'Unknown error';
    window.__ctError = msg + (e && e.lineno ? ' (line ' + e.lineno + ')' : '');
    send('error', { text: window.__ctError });
  });
  document.addEventListener('click', function(e){
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (a) { e.preventDefault(); send('console', { level: 'info', text: 'Link clicked: ' + a.getAttribute('href') + ' (links do not open inside the preview)' }); }
  });
  document.addEventListener('submit', function(e){ e.preventDefault(); send('console', { level: 'info', text: 'Form submitted (the preview does not send forms anywhere)' }); });
})();
<\/script>`;

  const checker = `<script>
(function(){
  var checks = ${checksJson};
  var NAME = /^[A-Za-z_$][\\w$]*$/;
  function norm(v){ return String(v).replace(/\\s+/g,' ').trim().toLowerCase(); }
  function el(sel){ return document.querySelector(sel); }
  function readGlobal(name){ if(!NAME.test(name)) throw new Error('bad name'); return (new Function('return typeof ' + name + ' === "undefined" ? undefined : ' + name))(); }
  function run(c){
    switch(c.type){
      case 'selector_exists': return !!el(c.selector);
      case 'selector_count': return document.querySelectorAll(c.selector).length >= (c.min || 1);
      case 'text_includes': var e1 = el(c.selector); return !!e1 && norm(e1.textContent).indexOf(norm(c.text)) !== -1;
      case 'text_min_length': var e2 = el(c.selector); return !!e2 && e2.textContent.trim().length >= (c.min || 1);
      case 'attr_exists': var e3 = el(c.selector); return !!e3 && e3.hasAttribute(c.attr);
      case 'attr_min_length': var e4 = el(c.selector); return !!e4 && (e4.getAttribute(c.attr) || '').trim().length >= (c.min || 1);
      case 'style_equals': var e5 = el(c.selector); return !!e5 && norm(getComputedStyle(e5).getPropertyValue(c.property)) === norm(c.value);
      case 'grid_columns': var e6 = el(c.selector); if(!e6) return false; var cols = getComputedStyle(e6).gridTemplateColumns.trim().split(/\\s+/).filter(Boolean); return cols.length === c.count && new Set(cols).size === 1;
      case 'console_includes': return window.__ctLogs.some(function(l){ return norm(l).indexOf(norm(c.text)) !== -1; });
      case 'global_exists': return typeof readGlobal(c.name) !== 'undefined';
      case 'global_equals': return JSON.stringify(readGlobal(c.name)) === JSON.stringify(c.value);
      case 'function_returns': var fn = readGlobal(c.name); return typeof fn === 'function' && JSON.stringify(fn.apply(null, c.args || [])) === JSON.stringify(c.value);
      default: return false;
    }
  }
  function report(){
    var results = checks.map(function(c){ var ok = false; try { ok = !!run(c); } catch(e){ ok = false; } return { ok: ok, message: c.message }; });
    parent.postMessage({ source: 'ct-preview', token: ${JSON.stringify(opts.token)}, type: 'results', payload: { results: results, error: window.__ctError || null } }, '*');
  }
  if (document.readyState === 'complete') setTimeout(report, 30); else window.addEventListener('load', function(){ setTimeout(report, 30); });
})();
<\/script>`;

  const base = `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{font-family:system-ui,sans-serif;margin:16px;color:#17212B;line-height:1.5}img{max-width:100%}</style>`;

  if (language === 'javascript') {
    return `<!doctype html><html><head>${base}${bootstrap}</head><body><p style="color:#5E6975;font-size:14px">Your code runs here. Output appears in the console below.</p><script>\n${safe(code)}\n<\/script>${opts.checks ? checker : ''}</body></html>`;
  }
  if (/<html[\s>]/i.test(code)) {
    // A full document: inject our scripts without changing the learner's structure.
    const withBoot = code.replace(/<head[^>]*>/i, (m) => `${m}${bootstrap}`);
    const doc = withBoot === code ? bootstrap + code : withBoot;
    return /<\/body>/i.test(doc) ? doc.replace(/<\/body>/i, `${opts.checks ? checker : ''}</body>`) : doc + (opts.checks ? checker : '');
  }
  return `<!doctype html><html><head>${base}${bootstrap}</head><body>${code}${opts.checks ? checker : ''}</body></html>`;
}

/* ============================================================
   FieldArbor help: small "?" buttons that open a short card at the bottom of the screen.
   Shared by Quote, Lean and Survey. Each tool adds its own text:
     FieldHelp.add({key: {t:'Title', p:['Paragraph', …], dl:[['Term','Definition'], …], src:'Source'}})
     FieldHelp.btn('key', 'label for screen readers')  ->  button HTML
   An entry can also be a function returning {t, p, dl, src} (worked out when tapped).
   ============================================================ */
(function(){
'use strict';
const H = {};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const st = document.createElement('style');
st.textContent = `
.qh{position:relative;display:inline-grid;place-items:center;width:20px;height:20px;margin:0 2px 0 10px;padding:0;border-radius:50%;border:1.5px solid currentColor;background:none;color:var(--muted,#626B7C);font:700 12px/1 var(--font-body,system-ui,sans-serif);vertical-align:middle;cursor:pointer;flex:none;text-transform:none;letter-spacing:0}
.qh::after{content:"";position:absolute;inset:-12px}
.qh:active{transform:scale(.9)}
.hscrim{position:fixed;inset:0;z-index:80;background:rgba(20,24,31,.28)}
.hcard{position:fixed;left:0;right:0;bottom:0;z-index:81;max-height:72vh;overflow-y:auto;background:#fff;color:var(--ink,#1E2A3B);border-radius:16px 16px 0 0;padding:16px max(18px,env(safe-area-inset-left,0px)) calc(20px + env(safe-area-inset-bottom,0px));box-shadow:0 -6px 24px rgba(30,42,59,.18);font:15px/1.5 var(--font-body,system-ui,sans-serif)}
.hcard .hgrip{width:40px;height:4px;border-radius:2px;background:var(--edge,#D3C9B8);margin:0 auto 12px}
.hcard h4{margin:0 0 8px;font:700 18px/1.25 var(--font-head,system-ui,sans-serif);color:var(--navy,#2C3E5A)}
.hcard p{margin:0 0 8px}
.hcard dl{margin:4px 0 8px}
.hcard dt{font-weight:700;color:var(--navy,#2C3E5A);margin-top:10px}
.hcard dd{margin:2px 0 0;font-size:14px}
.hcard .hsrc{font-size:13px;color:var(--muted,#626B7C);margin-top:10px}
.hcard .hclose{display:block;width:100%;margin-top:14px;min-height:46px;border:1px solid var(--edge,#D3C9B8);border-radius:12px;background:#fff;color:var(--navy,#2C3E5A);font:700 15px var(--font-body,system-ui,sans-serif)}
.hcard[hidden],.hscrim[hidden]{display:none!important}`;
document.head.appendChild(st);
const scrim = document.createElement('div'), card = document.createElement('div');
scrim.className = 'hscrim'; scrim.hidden = true; card.className = 'hcard'; card.hidden = true;
card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true');
const mount = () => { document.body.append(scrim, card); };
if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
function close(){ scrim.hidden = card.hidden = true; }
function show(key){
  let e = H[key]; if (typeof e === 'function') e = e(); if (!e) return;
  card.innerHTML = `<div class="hgrip"></div><h4>${esc(e.t)}</h4>${(e.p || []).map(x => `<p>${esc(x)}</p>`).join('')}${e.dl && e.dl.length ? `<dl>${e.dl.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl>` : ''}${e.src ? `<div class="hsrc">${esc(e.src)}</div>` : ''}<button type="button" class="hclose">Close</button>`;
  scrim.hidden = card.hidden = false; card.scrollTop = 0;
  card.querySelector('.hclose').focus({preventScroll:true});
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-help]');
  if (b){ e.preventDefault(); e.stopPropagation(); show(b.dataset.help); return; }
  if (e.target === scrim || e.target.closest('.hclose')) close();
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !card.hidden) close(); });
window.FieldHelp = {
  add(map){ Object.assign(H, map); },
  has: key => key in H,
  btn: (key, label) => key in H ? `<button type="button" class="qh" data-help="${esc(key)}" aria-label="About ${esc(label || key)}">?</button>` : '',
  show, close,
};
})();

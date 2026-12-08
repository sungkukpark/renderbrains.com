const $ = id => document.getElementById(id);
let page = 1, language = 'ko';
const source = (n, lang) => `${lang}/CEDEC2024_LevelDesignKeywords${lang === 'ko' ? '_KO' : ''}_${String(n).padStart(2, '0')}.png`;
function render() {
  $('language').value = language;
  $('page').value = page;
  $('previous').disabled = page === 1;
  $('next').disabled = page === 56;
  $('error').hidden = true;
  $('slide').alt = `CEDEC 2024 Level Design — ${language === 'ko' ? '한국어' : '日本語'} — ${page} / 56`;
  $('slide').src = source(page, language);
  $('status').textContent = `${page} / 56 · ${language === 'ko' ? '한국어' : '日本語'}`;
  for (const n of [page - 1, page + 1]) if (n >= 1 && n <= 56) new Image().src = source(n, language);
}
function navigate(n, lang = language) {
  page = Math.max(1, Math.min(56, n)); language = lang;
  const hash = `#lang=${language}&slide=${page}`;
  if (location.hash !== hash) history.pushState(null, '', hash);
  render();
}
function restore() {
  const params = new URLSearchParams(location.hash.slice(1));
  const n = Number(params.get('slide'));
  language = ['ko','ja'].includes(params.get('lang')) ? params.get('lang') : 'ko';
  page = Number.isInteger(n) && n >= 1 && n <= 56 ? n : 1;
  history.replaceState(null, '', `#lang=${language}&slide=${page}`);
  render();
}
$('previous').onclick = () => navigate(page - 1);
$('next').onclick = () => navigate(page + 1);
$('language').onchange = e => navigate(page, e.target.value);
$('jump').onsubmit = e => { e.preventDefault(); navigate(Number($('page').value)); };
$('slide').onerror = () => { $('error').hidden = false; };
$('retry').onclick = render;
$('fullscreen').onclick = async () => {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await $('viewer').requestFullscreen(); }
  catch { $('status').textContent = '이 브라우저에서는 전체화면을 사용할 수 없습니다.'; }
};
document.addEventListener('fullscreenchange', () => { $('fullscreen').textContent = document.fullscreenElement ? '전체화면 종료' : '전체화면'; });
document.addEventListener('keydown', e => {
  if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); navigate(page + (e.key === 'ArrowLeft' ? -1 : 1)); }
});
let start;
$('stage').addEventListener('touchstart', e => { start = e.touches.length === 1 ? [e.touches[0].clientX,e.touches[0].clientY] : null; }, {passive:true});
$('stage').addEventListener('touchend', e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX-start[0], dy = e.changedTouches[0].clientY-start[1];
  if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5) navigate(page+(dx<0?1:-1));
  start=null;
}, {passive:true});
$('stage').addEventListener('touchcancel', () => {start=null;});
window.addEventListener('popstate', restore);
window.addEventListener('hashchange', restore);
restore();

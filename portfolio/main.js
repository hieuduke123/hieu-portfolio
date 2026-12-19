'use strict';

const one = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const menuButton = one('.burger');
const navigation = one('#main-nav');
const locale = one('.locale');
const copyStatus = one('#copy [role=status]');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}
menuButton.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setMenu(false);
});

// Keep the language in shareable links, including on GitHub Pages subpaths.
const translated = all('[data-en]').map(node => [node, node.textContent]);
const labels = all('[data-en-label]').map(node => [node, node.getAttribute('aria-label')]);
const images = all('[data-en-alt]').map(node => [node, node.alt]);
const relativeLinks = all('a[href*=".html"]').filter(a => a.getAttribute('href').startsWith('.'));
let english = false;
function setLanguage(en) {
  english = en;
  document.documentElement.lang = en ? 'en' : 'vi';
  locale.textContent = en ? 'VI' : 'EN';
  locale.lang = en ? 'vi' : 'en';
  locale.setAttribute('aria-label', en ? 'Chuyển sang tiếng Việt' : 'Switch to English');
  for (const [node, vi] of translated) node.textContent = en ? node.dataset.en : vi;
  for (const [node, vi] of labels) node.setAttribute('aria-label', en ? node.dataset.enLabel : vi);
  for (const [node, vi] of images) node.alt = en ? node.dataset.enAlt : vi;
  for (const link of relativeLinks) {
    const url = new URL(link.href);
    if (en) url.searchParams.set('lang', 'en');
    else url.searchParams.delete('lang');
    link.href = url.href;
  }
  copyStatus.textContent = '';
}
setLanguage(new URL(location.href).searchParams.get('lang') === 'en');
locale.addEventListener('click', () => {
  setLanguage(!english);
  const url = new URL(location.href);
  if (english) url.searchParams.set('lang', 'en');
  else url.searchParams.delete('lang');
  if (url.protocol !== 'file:') history.replaceState(null, '', url);
});

const clock = one('.clock time');
if (clock) {
  const format = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
  const tick = () => { clock.textContent = format.format(new Date()); };
  tick();
  setInterval(tick, 1000);
}

const hero = one('.hero');
if (hero && matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  hero.addEventListener('pointermove', event => {
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty('--dx', (event.clientX / rect.width - 0.5) * 15 + 'px');
    hero.style.setProperty('--dy', ((event.clientY - rect.top) / rect.height - 0.5) * 12 + 'px');
  });
  hero.addEventListener('pointerleave', () => {
    hero.style.removeProperty('--dx');
    hero.style.removeProperty('--dy');
  });
}

const filters = all('[data-filter]');
const cards = all('.project');
for (const button of filters) {
  button.addEventListener('click', () => {
    for (const item of filters) item.setAttribute('aria-pressed', String(item === button));
    const field = button.dataset.filter;
    for (const card of cards) card.hidden = field !== '0' && field !== card.dataset.field;
  });
}

function showAnchor() {
  if (location.hash === '#another' && one('#another')) one('#another').open = true;
}
window.addEventListener('hashchange', showAnchor);
showAnchor();

let feedbackTimer;
one('#copy').addEventListener('click', async () => {
  const email = one('#contact-email');
  try {
    await navigator.clipboard.writeText(email.textContent);
    copyStatus.textContent = english ? 'Copied!' : 'Đã sao chép!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = english ? 'Select Copy' : 'Chọn Sao chép';
  }
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => { copyStatus.textContent = ''; }, 2300);
});

// Load a single Google Drive player on demand. The original links work without JS.
const viewer = one('dialog');
const media = one('.media');
const title = one('#pop-title');
const previous = one('.prev');
const next = one('.next');
const counter = one('dialog output');
const source = one('.source');
let group = [];
let current = 0;

function showMedia(index) {
  current = (index + group.length) % group.length;
  const link = group[current];
  const isVideo = link.hasAttribute('data-video');
  previous.hidden = next.hidden = counter.hidden = group.length < 2;
  counter.textContent = (current + 1) + ' / ' + group.length;
  title.textContent = link.querySelector('img')?.alt || link.getAttribute('aria-label') || link.textContent.trim().replace(/\s+/g, " ");
  source.href = link.href;
  if (isVideo) {
    const frame = document.createElement('iframe');
    frame.title = title.textContent;
    frame.allow = 'autoplay; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.src = link.href.replace('/view', '/preview');
    media.replaceChildren(frame);
    source.textContent = english ? 'Open in Google Drive ↗' : 'Mở trên Google Drive ↗';
  } else {
    const photo = new Image();
    photo.src = link.href;
    photo.alt = title.textContent;
    media.replaceChildren(photo);
    source.textContent = english ? 'Full size ↗' : 'Ảnh gốc ↗';
  }
}
for (const link of all('[data-video], [data-zoom]')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !viewer.showModal) return;
    event.preventDefault();
    const gallery = link.closest('[data-gallery], .brands, .process-shots');
    group = gallery && link.hasAttribute('data-zoom') ? Array.from(gallery.querySelectorAll('[data-zoom]')) : [link];
    showMedia(group.indexOf(link));
    viewer.showModal();
  });
}
one('.close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer || event.target === media) viewer.close();
});
viewer.addEventListener('close', () => {
  media.replaceChildren();
  group = [];
});
previous.addEventListener('click', () => showMedia(current - 1));
next.addEventListener('click', () => showMedia(current + 1));
viewer.addEventListener('keydown', event => {
  if (group.length < 2) return;
  if (event.key === 'ArrowLeft') showMedia(current - 1);
  if (event.key === 'ArrowRight') showMedia(current + 1);
});
let startX;
media.addEventListener('touchstart', event => {
  startX = event.touches.length === 1 ? event.touches[0].clientX : null;
}, {passive:true});
media.addEventListener('touchend', event => {
  if (startX === null || group.length < 2) return;
  const dx = event.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 55) showMedia(current + (dx > 0 ? -1 : 1));
  startX = null;
}, {passive:true});

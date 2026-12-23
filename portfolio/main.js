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

// Role links on the cover open the corresponding work filter.
const filters = all('[data-filter]');
const cards = all('.project');
const more = one('.more-work');
const featuredCount = 9;

for (const image of all('.drive-still')) {
  const reveal = () => image.classList.toggle('loaded', image.naturalWidth > 0);
  image.addEventListener('load', reveal);
  image.addEventListener('error', reveal);
  if (image.complete) reveal();
}

const videoTypes = one('#video-types');
const typeButtons = all('#video-types button');
for (const button of typeButtons) {
  button.addEventListener('click', () => {
    showWork('video-editor', false, button.dataset.type);
    if (location.protocol !== 'file:') {
      history.replaceState(null, '', button.dataset.type === '1' ? '#video-editor-dapixel' : '#video-editor');
    }
  });
}

function showWork(field, expanded = false, type = '0') {
  const video = field === 'video-editor';
  videoTypes.hidden = !video;
  one('#video-folders').hidden = !video;
  if (video) {
    const active = typeButtons.find(button => button.dataset.type === type);
    one('#video-folder').href = 'https://drive.google.com/drive/folders/' + active.dataset.folder;
  }
  for (const button of typeButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.type === type));
  }
  const grid = one('#work-grid');
  // Keep the keyboard sequence in sync with the visible category order.
  // A Dapixel job can also belong to a genre, e.g. Beauty or Hip Hop.
  const rank = type === '1'
    ? card => Number(card.dataset.dapixel) || Number.MAX_SAFE_INTEGER
    : card => Number(card.dataset.kind) || 11;
  const ordered = video ? [...cards].sort((a, b) => rank(a) - rank(b)) : cards;
  if (ordered.some((card, i) => grid.children[i] !== card)) grid.append(...ordered);
  for (const button of filters) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === field));
  }
  cards.forEach((card, index) => {
    card.hidden = field === 'all' ? !expanded && index >= featuredCount : card.dataset.field !== field ||
      (video && type !== '0' && (type === '1' ? !card.dataset.dapixel : card.dataset.kind !== type));
  });
  more.parentElement.hidden = field !== 'all' || cards.length <= featuredCount;
  more.setAttribute('aria-expanded', String(expanded));
}

function workHash(field) {
  return field === 'all' ? '#projects' : '#' + field;
}
for (const button of filters) {
  button.addEventListener('click', () => {
    const field = button.dataset.filter;
    showWork(field);
    if (location.protocol !== 'file:') history.replaceState(null, '', workHash(field));
  });
}
more?.addEventListener('click', () => {
  const expand = more.getAttribute('aria-expanded') !== 'true';
  showWork('all', expand);
  if (expand) {
    const nextCard = cards[featuredCount];
    const target = nextCard.matches('a') ? nextCard : nextCard.querySelector('a');
    target.focus({ preventScroll: true });
    nextCard.scrollIntoView({ block: 'start' });
  } else {
    one('#projects').scrollIntoView();
    filters[0].focus({ preventScroll: true });
  }
});

function showAnchor() {
  if (location.hash === '#video-editor-dapixel') {
    showWork('video-editor', false, '1');
    one('#projects').scrollIntoView({behavior: 'instant'});
    return;
  }
  const selected = filters.find(b => workHash(b.dataset.filter) === location.hash);
  if (selected) {
    showWork(selected.dataset.filter);
    if (selected.dataset.filter !== 'all') one('#projects').scrollIntoView({behavior: 'instant'});
  }
}
if (filters.length) {
  showWork('all');
  showAnchor();
  window.addEventListener('hashchange', showAnchor);
  for (const role of all('.role a')) {
    role.addEventListener('click', event => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.pointerType === 'touch' || (event.detail && matchMedia('(hover: none)').matches)) {
        event.preventDefault();
        const active = one('.pose.lit');
        active?.classList.remove('lit');
        if (active !== role) {
          role.classList.add('lit');
          return;
        }
        if (location.hash !== role.hash) {
          location.hash = role.hash;
          return;
        }
      }
      if (role.hash === location.hash) {
        event.preventDefault();
        showAnchor();
      }
    });
  }
}

document.addEventListener('pointerdown', e => {
  if (!e.target.closest('.pose')) one('.pose.lit')?.classList.remove('lit');
});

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

// Load a single player on demand. Original links also work without JS.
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
  const caption = english ? link.dataset.captionEn : link.dataset.caption;
  viewer.classList.toggle('captioned', Boolean(caption));
  title.textContent = caption || link.querySelector('img')?.alt || link.getAttribute('aria-label') || link.textContent.trim().replace(/\s+/g, " ");
  source.href = link.dataset.original || link.href;
  if (isVideo) {
    source.textContent = english ? 'Open in Google Drive' : 'Mở trên Google Drive';
    const reel = link.hasAttribute('data-reel');
    if (reel) source.textContent = english ? 'Open video' : 'Mở video';
    if (link.dataset.local) {

      const video = document.createElement('video');
      if (reel) video.setAttribute('data-reel','');
      video.controls = video.autoplay = video.playsInline = true;
      video.setAttribute('aria-label', title.textContent);
      video.addEventListener('error', () => {
        if (!media.contains(video)) return;
        if (reel) media.replaceChildren(source.cloneNode(true));
        else openDrive(link);
      }, {once:true});
      video.src = link.dataset.local;
      media.replaceChildren(video);
    } else openDrive(link);
  } else {
    const photo = new Image();
    photo.src = link.href;
    photo.alt = title.textContent;
    media.replaceChildren(photo);
    source.textContent = english ? 'Original image' : 'Xem ảnh gốc';
  }
}

function openDrive(link) {
  const frame = document.createElement('iframe');
  frame.title = title.textContent;
  frame.allow = 'autoplay; fullscreen; picture-in-picture';
  frame.allowFullscreen = true;
  frame.src = link.href.replace('/view', '/preview');
  media.replaceChildren(frame);
}

for (const link of all('[data-video], [data-zoom]')) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !viewer.showModal) return;
    event.preventDefault();
    const video = link.hasAttribute('data-video');
    const gallery = link.closest(video ? '[data-series]' : '[data-gallery], .brands, .process-shots');
    const selector = video ? '[data-video]' : '[data-zoom]';
    group = gallery ? Array.from(gallery.querySelectorAll(selector)) : [link];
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
  if (group.length < 2 || event.target.tagName === 'VIDEO') return;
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

// Keep each example with its step on touch screens and in a shared pane on desktop.
const proofPane = one('.process-preview');
if (proofPane) {
  const range = proofPane.closest('.process-range');
  const steps = all('.process-step');
  const proofs = all('.process-step .process-shots');
  const desktop = matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine)');
  const selectStep = index => {
    if (!desktop.matches) return;
    steps.forEach((row, i) => {
      row.classList.toggle('current', i === index);
      row.querySelector('button').setAttribute('aria-pressed', String(i === index));
      proofs[i].hidden = i !== index;
    });
  };
  steps.forEach((row, index) => {
    for (const event of ['pointerenter','focusin','click']) {
      row.addEventListener(event, () => selectStep(index));
    }
  });
  function layoutProofs() {
    proofPane.parentElement.classList.toggle('pinned', desktop.matches);
    steps.forEach((row, i) => {
      (desktop.matches ? proofPane : row).append(proofs[i]);
      proofs[i].hidden = false;
      row.classList.remove('current');
      const button = row.querySelector('button');
      button.disabled = !desktop.matches;
      button.removeAttribute('aria-pressed');
    });
    selectStep(-1);
  }
  const clearPreview = () => selectStep(-1);
  range.addEventListener('pointerleave', clearPreview);
  range.addEventListener('focusout', event => {
    if (!range.contains(event.relatedTarget)) clearPreview();
  });
  // Scrolling can move the section away from a stationary pointer.
  let pointerY = null;
  range.addEventListener('pointermove', event => { pointerY = event.clientY; });
  window.addEventListener('scroll', () => {
    if (!desktop.matches || !range.querySelector('.current')) return;
    const {top, bottom} = range.getBoundingClientRect();
    if (bottom <= 0 || top >= innerHeight ||
        (pointerY !== null && (pointerY < top || pointerY >= bottom))) clearPreview();
  }, {passive:true});
  desktop.addEventListener('change', layoutProofs);
  layoutProofs();
}

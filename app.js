import {rain, bridge, gallery, github_url, rainMotion, rainEffects, bridgeMotion} from './works.js';
import {vector, regions, inspect, weather} from './art.js';
import {createBridgeEffects} from './bridge-effects.js';

const $ = selector => document.querySelector(selector);
const pages = [...document.querySelectorAll('section')];
const nav = [...document.querySelectorAll('nav button')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = x => Math.max(0, Math.min(1,x));
const pad = n => String(n).padStart(2, '0');
let activePage = -1, height;
const scenes = new Map();
function updateScenes() {
  for (const [card,run] of scenes) {
    run(card===pages[activePage] && card.classList.contains('pair') && !document.hidden);
  }
}
if (github_url) {
  const github = $('#github');
  github.href = github_url;
  github.removeAttribute('aria-disabled');
  github.title = 'View code on GitHub';
}

function go(y) {
  window.scrollTo({top:y*height,behavior:reduced?'instant':'smooth'});
}

// A small mouse-wheel notch can otherwise snap back to the current chapter.
// Treat a burst of wheel events as one turn, including the trackpad's momentum.
let wheelSum = 0, lastWheel = 0, turned = false;
window.addEventListener('wheel', event => {
  if (preview.open || reduced || event.ctrlKey || event.metaKey || event.shiftKey ||
      !event.deltaY || Math.abs(event.deltaX)>Math.abs(event.deltaY)) return;
  const now = performance.now();
  const direction = Math.sign(event.deltaY);
  if (now-lastWheel > 160 || direction !== Math.sign(wheelSum)) {
    wheelSum = 0;
    turned = false;
  }
  lastWheel = now;
  const last = pages.length-1;
  const inGallery = scrollY > last*height+1 || (scrollY >= last*height-1 && direction>0);
  if (inGallery && !turned) return;
  if (!event.cancelable) return;
  event.preventDefault();
  if (turned) return;
  wheelSum += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? height : 1);
  if (Math.abs(wheelSum) < 16) return;
  turned = true;
  go(Math.max(0,Math.min(last,Math.round(scrollY/height)+direction)));
},{passive:false});

document.querySelectorAll('[data-page]').forEach(button => {
  button.onclick = () => go(Number(button.dataset.page));
});
$('#next').onclick = () => go(activePage === 4 ? 0 : activePage+1);
document.addEventListener('keydown', e => {
  if (preview.open || e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'Escape') pages[activePage].querySelector('.toggle[aria-expanded=true]')?.click();
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  const delta = e.key === 'ArrowLeft' ? -1 : 1;
  if (activePage+delta >= 0 && activePage+delta < pages.length) go(activePage+delta);
});

const steps = [...document.querySelectorAll('.steps button')];
steps.forEach((step,i) => step.onclick = () => {
  $('.study').dataset.step = i;
  steps.forEach(s => s.setAttribute('aria-pressed',s===step));
});
steps[0].click();
const regionsDemo = [
  ['rain','雨',44,25,'#648689'],['roof','瓦',32,55,'#a46538'],
  ['eave','檐',32,69,'#304839'],['roof_tip','檐',78,59,'#923624'],
  ['column','柱',11,88,'#637853'],['wall','墙',3,82,'#ac7761']
];
for (const [key,ch,x,y,color] of regionsDemo) {
  const patch = document.createElement('div');
  patch.style.maskImage = 'url(' + rain.masks + key + '.png)';
  patch.style.background = color+'d9';
  const label = document.createElement('span');
  label.textContent = ch;
  label.style.left = x+'%';
  label.style.top = y+'%';
  $('#segments').append(patch, label);
}

function exhibit(card, work, label) {
  card.replaceChildren($('#exhibit').content.cloneNode(true));
  const get = s => card.querySelector(s);
  const source = get('.source'), result = get('.result'), hint = get('.hint');
  const toggle = get('.toggle'), img = get('img');
  get('small').textContent = label;
  get('h2').textContent = work.title;
  hint.textContent = work.intro;
  img.alt = work.title+' · Reference image';
  source.setAttribute('aria-label',work.title+'. Press Enter to toggle comparison.');
  img.onload = () => card.style.setProperty('--ratio',img.naturalWidth / img.naturalHeight);
  img.src = work.input;
  const png = new Image();
  png.alt = work.title+' · Character artwork';
  png.src = work.art;
  result.append(png);
  let reset = () => {}, clear = () => {};
  function togglePair() {
    const pair = card.classList.toggle('pair');
    toggle.textContent = pair ? 'Close comparison' : 'Compare';
    toggle.setAttribute('aria-expanded',pair);
    reset();
    clear();
    hint.textContent = pair ? work.motion : work.intro;
    if (pair && work===bridge && reduced) hint.textContent = work.reducedMotion;
    updateScenes();
  }
  toggle.onclick = togglePair;
  source.onkeydown = e => {
    if (['Enter',' '].includes(e.key)) { e.preventDefault(); togglePair(); }
  };
  source.onclick = event => {
    if (!work.masks || card.classList.contains('pair')) {
      event.preventDefault();
      togglePair();
    }
  };
  if (!work.svg) return;
  async function load() {
    const svg = await vector(work.svg);
    if (!result.isConnected) return;
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label',png.alt);
    result.replaceChildren(svg);
    if (work.masks) {
      reset = inspect(card, work, svg);
      const masks = await regions(card,work,svg,rainMotion,rainEffects);
      clear = masks.clear;
      if (work === rain) scenes.set(card, weather(svg,masks.layers,rainMotion,rainEffects));
    }
    if (work === bridge) {
      const walkSpeed = Number(card.dataset.walkSpeed || bridgeMotion.walkSpeed);
      const {run,hitTest} = createBridgeEffects(svg,{...bridgeMotion,walkSpeed});
      reset = inspect(card,work,svg,undefined,hitTest);
      scenes.set(card,on => {
        if (!on) reset();
        run(on);
      });
    }
    updateScenes();
  }
  load().catch(error => {
    console.warn(work.title,error);
    if (result.isConnected) hint.textContent = 'Interactive details could not load. You can still compare the images.';
  });
}
exhibit($('.rain'),rain,'Interactive study  /  01');
exhibit($('.bridge'),bridge,'Interactive study  /  02');
document.addEventListener('visibilitychange',updateScenes);

function galleryWork(entry) {
  if (entry.input && entry.art) return entry;
  const folder = typeof entry === 'string' ? entry : entry.folder;
  const dir = 'assets/'+encodeURIComponent(folder)+'/';
  const title = entry.title || folder.replace(/^\d+[-_ ]+/, '').replace(/[-_]+/g,' ');
  return { title, input:dir+'original.png', art:dir+'word.png', svg:entry.svg,
    labels:entry.labels, notes:entry.notes };
}

async function buildGallery() {
  const grid = $('.gallery-grid');
  let entries = gallery;
  if (!entries.length) {
    try {
      const response = await fetch('gallery.json');
      if (!response.ok) throw Error(response.status);
      entries = await response.json();
    } catch (error) {
      console.warn('Gallery discovery unavailable.',error);
      $('.collection .hint').textContent = 'Could not load the gallery. Please refresh the page.';
      return;
    }
  }
  if (!entries.length) $('.collection .hint').textContent = 'No matching image pairs found.';
  for (const [i,entry] of entries.entries()) {
    const work = galleryWork(entry);
    const button = document.createElement('button');
    const image = new Image();
    const caption = document.createElement('span');
    const number = pad(i+1);
    button.className = 'gallery-item';
    button.setAttribute('aria-haspopup','dialog');
    image.alt = '';
    image.loading = 'lazy';
    image.src = work.input;
    caption.className = 'gallery-caption';
    caption.textContent = number;
    button.setAttribute('aria-label',number+' · '+work.title);
    button.append(image,caption);
    button.onclick = () => openPreview(work,image,number);
    grid.append(button);
  }
  render();
}

const preview = $('#preview');
const previewSource = $('#preview .source');
const previewResult = $('#preview .result');
let previewEvents;
function openPreview(work, thumbnail, number) {
  previewEvents = new AbortController();
  const origin = thumbnail.getBoundingClientRect();
  const source = previewSource.querySelector('img');
  source.src = work.input;
  source.alt = work.title+' · Original';
  $('#preview-title').textContent = number;
  preview.style.setProperty('--ratio',thumbnail.naturalWidth/thumbnail.naturalHeight || 1);
  const result = new Image();
  result.alt = work.title+' · Character artwork';
  result.src = work.art;
  previewResult.replaceChildren(result);
  preview.showModal();
  if (!reduced) {
    // Start the flip at the clicked image, even when it is in the right column.
    const dest = previewSource.getBoundingClientRect();
    const dx = origin.left + origin.width/2 - dest.left - dest.width/2;
    const dy = origin.top + origin.height/2 - dest.top - dest.height/2;
    const scale = Math.min(origin.width/dest.width,origin.height/dest.height);
    previewSource.animate([
      { transform: 'translate(calc(-105% - 1vw + '+dx+'px),calc(-50% + '+dy+'px)) scale('+scale+') rotateY(0deg)' },
      { transform: 'translate(calc(-105% - 1vw),-50%) scale(1) rotateY(360deg)' }
    ],{duration:800,easing:'cubic-bezier(.65,0,.18,1)'});
  }
  if (work.svg) vector(work.svg).then(svg => {
    if (!preview.open || !result.isConnected) return;
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label',result.alt);
    previewResult.replaceChildren(svg);
    inspect(preview,work,svg,previewEvents.signal);
  }).catch(error => console.warn('Using PNG for '+work.title,error));
}
preview.onclick = event => {
  if (!previewResult.contains(event.target)) preview.close();
};
preview.onclose = () => {
  previewEvents.abort();
  for (const animation of previewSource.getAnimations()) animation.cancel();
  previewResult.replaceChildren();
  $('#preview aside').classList.remove('visible');
};

// Fade the two adjacent chapters while the browser scrolls and snaps the page.
function moveChapters(y) {
  const from = Math.floor(y);
  const phase = y - from;
  const between = !reduced && from < pages.length-1 && phase > 0;
  const fade = between ? Math.sin(Math.PI * phase) : 0;
  document.body.style.setProperty('--veil', y>=pages.length-1 ? 1 : Math.min(1,fade*3));
  for (let i=0; i<pages.length; i++) {
    const page = pages[i];
    const visible = between && (i===from || i===from+1);
    page.classList.toggle('fading',visible);
    if (visible) {
      const distance = Math.abs(i-y);
      page.style.setProperty('--fade', 18*fade+'vh');
      page.style.opacity = 1 - .85*distance*distance*(3-2*distance);
    } else {
      page.style.removeProperty('--fade');
      page.style.removeProperty('opacity');
    }
  }
}
function render() {
  const y = Math.max(0,scrollY/height);
  document.documentElement.classList.toggle('in-gallery',y>=pages.length-1);
  const idx = Math.max(0,Math.min(4,Math.floor(y+.5)));
  moveChapters(y);
  $('.folio').value = clamp(scrollY / (document.documentElement.scrollHeight-height));
  if (idx!==activePage) {
    activePage=idx;
    pages.forEach((page,i) => page.inert = idx!==i);
    nav.forEach((button,i) => button.setAttribute('aria-current',idx===i));
    $('#next').firstChild.textContent = idx===4 ? 'Back to top ' : 'Scroll down ';
    $('#next svg').style.rotate = idx===4 ? '180deg' : '0deg';
    updateScenes();
  }
}
function resize() {
  const old = height;
  height = window.innerHeight;
  document.documentElement.style.setProperty('--page-height',height+'px');
  if (old && height!==old) window.scrollTo(0,scrollY*height/old);
  render();
}
let pending = false;
window.addEventListener('scroll',() => {
  if (!pending) requestAnimationFrame(() => { pending=false;render(); });
  pending=true;
},{passive:true});
window.addEventListener('resize',resize);
resize();
buildGallery();

const full = $('#full');
full.hidden = !document.fullscreenEnabled;
full.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
document.onfullscreenchange = () => {
  full.title = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen';
  full.setAttribute('aria-label',full.title);
};
const audio = $('#sound');
let context;
audio.onclick = async () => {
  if (!context) {
    context = new AudioContext();
    const buffer = context.createBuffer(1,context.sampleRate*5,context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i=0;i<data.length;i++) data[i] = (Math.random()-.5)*.19;
    const noise = context.createBufferSource();
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1250;
    noise.buffer = buffer;
    noise.loop = true;
    noise.connect(filter).connect(context.destination);
    noise.start();
  }
  const on = audio.getAttribute('aria-pressed')==='false';
  if (on) await context.resume(); else await context.suspend();
  audio.setAttribute('aria-pressed',on);
  audio.title = on ? 'Mute ambient sound' : 'Play ambient sound';
  audio.setAttribute('aria-label',audio.title);
};

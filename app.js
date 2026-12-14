import {rain, portrait, gallery} from './works.js';
import {vector, regions, inspect, weather} from './art.js';

const $ = selector => document.querySelector(selector);
const pages = [...document.querySelectorAll('section')];
const nav = [...document.querySelectorAll('nav button')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = x => Math.max(0, Math.min(1,x));
const pad = n => String(n).padStart(2, '0');
let activePage = -1, height, currentWork = -1;
let updateWeather = () => {};
const collection = $('.collection');
const stride = 1.35;
const position = i => 4 + i * stride;
const end = position(gallery.length-1)+1;

function go(y) {
  window.scrollTo({top:y*height,behavior:reduced?'instant':'smooth'});
}
document.querySelectorAll('[data-page]').forEach(button => {
  button.onclick = () => go(Number(button.dataset.page));
});
$('#next').onclick = () => go(activePage === 4 ? 0 : activePage+1);
document.addEventListener('keydown', e => {
  if (e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.key === 'Escape') pages[activePage].querySelector('.toggle[aria-expanded=true]')?.click();
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  const delta = e.key === 'ArrowLeft' ? -1 : 1;
  if (activePage === 4 && currentWork + delta >= 0 && currentWork + delta < gallery.length) {
    go(position(currentWork + delta));
  } else if (activePage+delta >= 0 && activePage+delta < 5) go(activePage+delta);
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

function exhibit(card, work, label, inGallery=false) {
  card.replaceChildren($('#exhibit').content.cloneNode(true));
  const get = s => card.querySelector(s);
  const source = get('.source'), result = get('.result'), hint = get('.hint');
  const toggle = get('.toggle'), img = get('img');
  const intro = inGallery ? 'Scroll to reveal the characters. Click the image to compare.' : work.intro;
  get('small').textContent = label;
  get('h2').textContent = work.title;
  hint.textContent = intro;
  img.alt = work.title+' · Reference image';
  source.setAttribute('aria-label',work.title+'. Press Enter to toggle comparison.');
  img.onload = () => card.style.setProperty('--ratio',img.naturalWidth / img.naturalHeight);
  img.src = work.input;
  const png = new Image();
  png.alt = work.title+' · Character artwork';
  png.src = work.art;
  result.append(png);
  let reset = () => {}, clear = () => {};
  card.classList.remove('pair','readable');
  function togglePair() {
    const pair = card.classList.toggle('pair');
    toggle.textContent = pair ? 'Close comparison' : 'Compare';
    toggle.setAttribute('aria-expanded',pair);
    reset();
    clear();
    const comparison = 'Original on the left, artwork on the right.' + (work.svg ? ' Hover over a character to explore.' : '');
    hint.textContent = pair ? (inGallery ? comparison : work.motion) : intro;
    updateWeather();
  }
  toggle.onclick = togglePair;
  source.onkeydown = e => {
    if (['Enter',' '].includes(e.key)) { e.preventDefault(); togglePair(); }
  };
  source.onclick = event => {
    if (inGallery || card.classList.contains('pair')) {
      event.preventDefault();
      togglePair();
    }
  };
  result.onclick = () => {
    if (inGallery && !card.classList.contains('pair')) togglePair();
  };
  if (!work.svg) return;
  async function load() {
    const svg = await vector(work.svg);
    if (!result.isConnected) return;
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label',png.alt);
    result.replaceChildren(svg);
    reset = inspect(card, work, svg);
    if (inGallery) return;
    const masks = await regions(card,work,svg);
    clear = masks.clear;
    if (work === rain) {
      const run = weather(svg,masks.layers);
      updateWeather = () => run(activePage===2 && card.classList.contains('pair') && !document.hidden);
      updateWeather();
    }
  }
  load().catch(error => {
    console.warn(work.title,error);
    if (result.isConnected) hint.textContent = 'Interactive details could not load. You can still compare the images.';
  });
}
exhibit($('.rain'),rain,'Interactive study  /  01');
exhibit($('.portrait'),portrait,'Interactive study  /  02');
document.addEventListener('visibilitychange',() => updateWeather());

function updateCollection(y) {
  const i = Math.max(0,Math.min(gallery.length-1,Math.floor((y-4+.18)/stride)));
  if (i !== currentWork) {
    currentWork = i;
    // Drop listeners associated with the previous work.
    const shell = document.createElement('div');
    shell.className = 'gallery-item';
    collection.replaceChildren(shell);
    exhibit(shell,gallery[i],'Gallery   ' + pad(i+1)+' / '+pad(gallery.length),true);
    const controls = shell.querySelector('.controls');
    for (const dir of [-1,1]) {
      const arrow = document.createElement('button');
      arrow.textContent = dir === 1 ? '→' : '←';
      arrow.className = 'arrow';
      arrow.setAttribute('aria-label',dir === 1 ? 'Next artwork' : 'Previous artwork');
      arrow.onclick = () => go(position((i+dir+gallery.length)%gallery.length));
      arrow.hidden = gallery.length < 2;
      if (dir===1) controls.append(arrow);
      else controls.prepend(arrow);
    }
    if (!reduced) shell.querySelector('.stage').animate([{opacity:0},{opacity:1}],380);
  }
  const item = collection.firstElementChild;
  const blend = clamp((y-position(i)-.12)/.72);
  item.style.setProperty('--blend',blend);
  item.classList.toggle('readable',blend>.65);
  if (blend <= .65 && !item.classList.contains('pair') && item.querySelector('aside.visible')) {
    item.querySelector('aside').classList.remove('visible');
    item.querySelector('svg')?.dispatchEvent(new PointerEvent('pointerleave'));
  }
}

// The chapters scroll in document flow. Only their overlapping edges need a mask.
const ns = 'http://www.w3.org/2000/svg';
const clip = document.createElementNS(ns,'clipPath');
clip.id = 'seam';
clip.setAttribute('clipPathUnits','objectBoundingBox');
const path = document.createElementNS(ns,'path');
clip.append(path);
$('#blinds').append(clip);
function moveChapters(y) {
  const from = Math.floor(y);
  const phase = y - from;
  // Keep the fixed navigation readable as headings pass beneath it.
  const veil = from < pages.length-1 ? clamp(Math.min(phase,1-phase)*12) : 0;
  document.body.style.setProperty('--veil',veil);
  // Each page moves at most 14% toward its neighbour. Both still travel upward
  // throughout a forward scroll, and return to native positions at each stop.
  const shift = reduced || from < 0 || from >= pages.length-1 ? 0 : .56*phase*(1-phase);
  for (let i=0; i<pages.length; i++) {
    const incoming = i===from+1 && shift>0;
    const offset = incoming ? -shift : i===from ? shift : 0;
    pages[i].style.transform = offset ? 'translateY('+offset*100+'%)' : 'none';
    pages[i].style.clipPath = incoming ? 'url(#seam)' : 'none';
  }
  if (!shift) return;
  const band = 2*shift;
  const strips = 9;
  const step = band/strips;
  let d = 'M0 '+band+'H1V1H0Z';
  for (let k=0; k<strips; k++) {
    const bottom = (k+1)*step;
    const fill = (k+phase)/strips;
    d += 'M0 '+(bottom-step*fill)+'H1V'+(bottom+.0002)+'H0Z';
  }
  path.setAttribute('d',d);
}
function render() {
  const y = Math.max(0,scrollY/height);
  const idx = Math.max(0,Math.min(4,Math.floor(y+.5)));
  moveChapters(y);
  $('.folio').value = clamp(y/end);
  if (idx!==activePage) {
    activePage=idx;
    pages.forEach((page,i) => page.inert = idx!==i);
    nav.forEach((button,i) => button.setAttribute('aria-current',idx===i));
    $('#next').firstChild.textContent = idx===4 ? 'Back to top ' : 'Scroll down ';
    $('#next svg').style.rotate = idx===4 ? '180deg' : '0deg';
    updateWeather();
  }
  if (y>=3) updateCollection(y);
}
function resize() {
  const old = height;
  height = window.innerHeight;
  document.documentElement.style.setProperty('--page-height',height+'px');
  document.querySelector('main').style.height = Math.ceil((end+1)*height)+'px';
  if (old && height!==old) window.scrollTo(0,scrollY*height/old);
  render();
}
let pending = false, settle, previous = scrollY;
window.addEventListener('scroll',() => {
  // Settle at chapter boundaries, leaving continuous gallery scrolling untouched.
  clearTimeout(settle);
  const y = scrollY / height;
  const phase = y - Math.floor(y);
  if (!reduced && y>0 && y<4 && phase>0 && phase<1) {
    const target = phase<.1 || phase>.9 ? Math.round(y) :
      scrollY > previous ? Math.ceil(y) : Math.floor(y);
    settle = setTimeout(() => go(target),260);
  }
  previous = scrollY;
  if (!pending) requestAnimationFrame(() => { pending=false;render(); });
  pending=true;
},{passive:true});
window.addEventListener('resize',resize);
resize();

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

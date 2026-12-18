import {createRainEffects, waveEaves} from './rain-effects.js';

// Keep vector and mask coordinates in the native viewBox, even when the page scales.
const vectors = new Map();
export async function vector(url) {
  if (!vectors.has(url)) vectors.set(url, fetch(url).then(async response => {
    if (!response.ok) throw Error(url);
    const doc = new DOMParser().parseFromString(await response.text(), 'image/svg+xml');
    const svg = doc.documentElement;
    if (svg.localName !== 'svg') throw Error(url);
    svg.querySelectorAll('title').forEach(node => node.remove());
    svg.querySelectorAll('g').forEach(group => {
      group.dataset.key = group.id.replace(/^region-/, '');
    });
    svg.querySelectorAll('[id]').forEach(node => node.removeAttribute('id'));
    return document.importNode(svg, true);
  }));
  return (await vectors.get(url)).cloneNode(true);
}

async function readMask(url, width, height) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0, width, height);
  const rgba = ctx.getImageData(0, 0, width, height).data;
  const data = new Uint8Array(width * height);
  for (let i = 0; i < data.length; i++) data[i] = rgba[4*i];
  return data;
}

function regionLabel(group, work) {
  const key = group.dataset.key;
  const name = work.labels?.[key] || key.replaceAll('_',' ');
  const count = group.querySelectorAll('path').length;
  return name + ' · ' + count + (count === 1 ? ' character' : ' characters');
}

// Keep repeated clicks independent of the ink darkening when rain hits a tile.
const motionByGroup = new WeakMap();
function animateStructure(group, settings) {
  if (!settings || !group || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const {tileHeight,tileDelay,tileDuration,shakeDistance,shakeDuration} = settings;
  const key = group.dataset.key;
  if (!['roof','column','wall'].includes(key)) return;
  motionByGroup.get(group)?.forEach(animation => animation.cancel());
  if (key === 'roof') {
    // Projection onto the diagonal orders both tile rows from upper left to lower right.
    const tiles = [...group.querySelectorAll('path')].map(tile => {
      const b = tile.getBBox();
      return {tile, order:b.x+b.width/2+b.y+b.height/2};
    }).sort((a,b) => a.order-b.order);
    motionByGroup.set(group,tiles.map(({tile},i) => tile.animate([
      {translate:'0 0',easing:'ease-out'},
      {translate:'0 -'+tileHeight+'px',offset:.38,easing:'ease-in'},
      {translate:'0 0',offset:.76,easing:'ease-out'},
      {translate:'0 -'+tileHeight*.13+'px',offset:.88,easing:'ease-in'},
      {translate:'0 0'}
    ],{duration:tileDuration, delay:i*tileDelay})));
  } else {
    const frames = [0,-1,.8,-.46,.2,0].map(offset => ({
      translate:offset*shakeDistance+'px 0',easing:'ease-in-out'
    }));
    motionByGroup.set(group,[group.animate(frames,shakeDuration)]);
  }
}

export async function regions(card, work, svg, settings, flags) {
  const { width, height } = svg.viewBox.baseVal;
  const groups = [...svg.querySelectorAll('g[data-key]')].reverse();
  const layers = await Promise.all(groups.map(async group => {
    const url = work.masks + group.dataset.key + '.png';
    return { group, url, data: await readMask(url, width, height) };
  }));
  const source = card.querySelector('.source');
  const fragment = source.querySelector('.fragment');
  const hint = card.querySelector('.hint');
  let timer;
  function clear() {
    clearTimeout(timer);
    fragment.replaceChildren();
    hint.textContent = card.classList.contains('pair') ? work.motion : work.intro;
  }
  function reveal(event) {
    if (event.defaultPrevented || card.classList.contains('pair')) return;
    clear();
    const box = source.getBoundingClientRect();
    const x = Math.floor((event.clientX - box.left) * width / box.width);
    const y = Math.floor((event.clientY - box.top) * height / box.height);
    const match = layers.find(layer => layer.data[y * width + x] > 128);
    if (!match) {
      hint.textContent = 'Empty space. ' + work.intro;
      timer = setTimeout(clear, 2000);
      return;
    }
    const { group, url } = match;
    const flash = document.createElement('div');
    flash.className = 'flash';
    flash.style.maskImage = 'url("' + url + '")';
    fragment.append(flash);
    const ch = group.querySelector('path').dataset.text;
    hint.textContent = ch + ' · ' + regionLabel(group, work);
    timer = setTimeout(() => {
      const overlay = svg.cloneNode(false);
      const paper = svg.querySelector('rect').cloneNode();
      // Use the mask only for the paper. Whole glyphs may extend beyond the mask.
      const backing = overlay.cloneNode(false);
      backing.style.cssText = 'position:absolute;inset:0;mask-size:100% 100%;mask-mode:luminance';
      backing.style.maskImage = flash.style.maskImage;
      backing.append(paper);
      overlay.style.position = 'relative';
      overlay.append(group.cloneNode(true));
      fragment.replaceChildren(backing, overlay);
      animateStructure(overlay.firstElementChild,settings);
      if (settings && flags.eaveWave && ['eave','roof_tip'].includes(group.dataset.key)) {
        waveEaves(overlay,settings);
      }
      timer = setTimeout(clear, 3000);
    }, 320);
  }
  source.addEventListener('click', reveal);
  return { clear, layers };
}

export function inspect(card, work, svg, signal, hitTest = e => e.target.closest('path[data-text]')) {
  const aside = card.querySelector('aside');
  const bridge = card.classList.contains('bridge');
  const glyphsByText = new Map();
  // Scale outside each glyph's font matrix so the letter stays at its page position.
  if (bridge) {
    for (const path of svg.querySelectorAll('path[data-text]')) {
      const wrapper = document.createElementNS(svg.namespaceURI,'g');
      wrapper.classList.add('glyph');
      path.replaceWith(wrapper);
      wrapper.append(path);
      const ch = path.dataset.text;
      if (!glyphsByText.has(ch)) glyphsByText.set(ch, []);
      glyphsByText.get(ch).push(wrapper);
    }
  }
  function highlight(path, on) {
    if (bridge) {
      for (const glyph of glyphsByText.get(path.dataset.text)) glyph.classList.toggle('chosen',on);
    } else {
      path.classList.toggle('chosen',on);
      path.parentElement.classList.toggle('lit',on);
    }
  }
  let selected;
  function reset() {
    if (!selected) return;
    highlight(selected,false);
    svg.classList.remove('focus');
    aside.classList.remove('visible');
    selected = null;
  }
  function show(path) {
    if (selected === path) return;
    if (bridge && selected && path && selected.dataset.text===path.dataset.text) return;
    reset();
    if (!path) return;
    selected = path;
    const group = bridge ? path.parentElement.parentElement : path.parentElement;
    const key = group.dataset.key;
    const ch = path.dataset.text;
    const entry = work.characters?.[ch];
    svg.classList.add('focus');
    highlight(path,true);
    const title = document.createElement('b');
    title.textContent = ch;
    const line = document.createElement('strong');
    line.textContent = entry?.[0] || regionLabel(group, work);
    const note = entry?.[1] || work.notes?.[key] || 'The strokes of ' + ch + ' define the shape of this detail.';
    aside.replaceChildren(title, line, note);
    aside.classList.add('visible');
  }
  svg.addEventListener('pointermove', e => show(hitTest(e)));
  svg.addEventListener('pointerdown', e => show(hitTest(e)));
  svg.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'touch') reset();
  });
  card.addEventListener('pointerdown', e => { if (!svg.contains(e.target)) reset(); },{signal});
  return reset;
}

export function weather(svg, layers, settings, flags) {
  const {width, height} = svg.viewBox.baseVal;
  const roof = layers.filter(l => ['roof','roof_tip','eave'].includes(l.group.dataset.key));
  const edge = Array.from({length:width}, (_, x) => {
    for (let y = 0; y < height; y++) {
      if (roof.some(l => l.data[y * width + x] > 128)) return y;
    }
    return height;
  });
  const tiles = [...svg.querySelectorAll('[data-key="roof"] path')].map(path => {
    const b = path.getBBox();
    return {path, x:b.x + b.width/2, y:b.y + b.height/2};
  });
  const drops = [...svg.querySelectorAll('[data-key="rain"] path')].map((path,i) => {
    const b = path.getBBox();
    const x = b.x + b.width / 2, y = b.y + b.height / 2;
    return {path, x, y, px:x, py:y, speed:92 + i*29%78, radius:b.height/2};
  });
  const effects = createRainEffects(svg,settings,flags);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let wind = 0, impulse, last, active = false, frame, prev;
  const clamp = (n,max) => Math.max(-max,Math.min(n,max));
  const point = e => new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  svg.addEventListener('pointermove', e => {
    if (!active) return;
    const p = point(e);
    const x = p.x;
    effects.wind(p,performance.now(),drops);
    if (prev !== undefined) wind = clamp(wind + (x-prev)*.95,155);
    prev = x;
  });
  svg.addEventListener('pointerleave', () => {
    prev = undefined;
    effects.leave();
  });
  svg.addEventListener('pointerdown', e => {
    if (!active || e.button!==0) return;
    const group = e.target.closest('g[data-key]');
    const key = group?.dataset.key;
    if (['roof','column','wall'].includes(key)) {
      animateStructure(group,settings);
      return;
    }
    if (['eave','roof_tip'].includes(key) && effects.wave()) return;
    const p = point(e);
    // A modest tolerance lets a finger catch a moving glyph on a small screen.
    const nearest = drops.find(d => d.path===e.target) ||
      (!group && drops.find(d => Math.hypot(d.px-p.x,d.py-p.y)<d.radius+9));
    if (effects.bloom(nearest)) return;
    impulse = {p,t:performance.now()};
  });
  function draw(now) {
    if (!active) return;
    const dt = Math.min(.05, (now-last)/1000 || 0);
    last = now;
    effects.tick(now);
    wind *= Math.exp(-1.75*dt);
    const t = impulse ? (now-impulse.t)/1000 : 2;
    for (const d of drops) {
      if (d.ink) continue;
      let push = 0;
      if (t < 1) {
        const dx = d.px-impulse.p.x, dy = d.py-impulse.p.y;
        push = Math.sign(dx || 1)*500*Math.exp(-4*t-(dx*dx+dy*dy)/6500);
      }
      d.gust = (d.gust || 0)*Math.exp(-5*dt);
      d.px += (wind + d.gust + push + (d.x-d.px)*.36)*dt;
      d.py += d.speed*dt;
      const floor = edge[Math.round(d.px)] ?? height;
      if (d.py + d.radius >= floor || d.px < -15 || d.px > width+15) {
        if (floor < height && tiles.length) {
          effects.hit(d.px,now);
          const dist = tile => Math.hypot(tile.x-d.px, tile.y-floor);
          const tile = tiles.reduce((a,b) => dist(a)<dist(b)?a:b);
          tile.path.animate([{fill:'#070e0c',stroke:'#070e0c'}, {fill:tile.path.getAttribute('fill'),stroke:tile.path.getAttribute('stroke')}],650);
        }
        d.px = d.x;
        d.py = -d.radius;
        d.gust = 0;
      }
      // Translate outside the local rotation/scale so shrinking never moves the drop off its course.
      d.path.style.translate = (d.px-d.x)+'px '+(d.py-d.y)+'px';
      d.path.style.rotate = -(wind + d.gust*.5)*.14 + 'deg';
      const surface = edge[Math.round(d.px)] ?? height;
      if (flags.drip && !reduced.matches && surface<height) {
        d.path.style.scale = .36 + .64*Math.max(0,clamp((surface-d.py-d.radius)/35,1));
      } else d.path.style.removeProperty('scale');
      d.path.style.opacity = Math.min(1, (d.py+d.radius)/55, (surface-d.py)/45);
    }
    frame = requestAnimationFrame(draw);
  }
  return on => {
    if (active === on) return;
    active = on;
    if (on) { last = performance.now(); frame = requestAnimationFrame(draw); }
    else {
      cancelAnimationFrame(frame);
      effects.clear();
      wind = 0;
      impulse = prev = undefined;
      for (const d of drops) {
        d.gust = 0;
        d.path.style.removeProperty('translate');
        d.path.style.removeProperty('scale');
        d.path.style.removeProperty('rotate');
        d.path.style.removeProperty('opacity');
      }
    }
  };
}

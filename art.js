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

export async function regions(card, work, svg) {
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
      timer = setTimeout(clear, 3000);
    }, 320);
  }
  source.addEventListener('click', reveal);
  return { clear, layers };
}

export function inspect(card, work, svg) {
  const aside = card.querySelector('aside');
  let selected;
  function reset() {
    if (!selected) return;
    selected.classList.remove('chosen');
    selected.parentElement.classList.remove('lit');
    svg.classList.remove('focus');
    aside.classList.remove('visible');
    selected = null;
  }
  function show(path) {
    if (selected === path) return;
    reset();
    if (!path) return;
    selected = path;
    const group = path.parentElement;
    const key = group.dataset.key;
    const ch = path.dataset.text;
    svg.classList.add('focus');
    group.classList.add('lit');
    path.classList.add('chosen');
    const title = document.createElement('b');
    title.textContent = ch;
    const line = document.createElement('strong');
    line.textContent = regionLabel(group, work);
    const note = work.notes?.[key] || 'The strokes of ' + ch + ' define the shape of this detail.';
    aside.replaceChildren(title, line, note);
    aside.classList.add('visible');
  }
  svg.addEventListener('pointermove', e => show(e.target.closest('path[data-text]')));
  svg.addEventListener('pointerdown', e => show(e.target.closest('path[data-text]')));
  svg.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'touch') reset();
  });
  card.addEventListener('pointerdown', e => { if (!svg.contains(e.target)) reset(); });
  return reset;
}

export function weather(svg, layers) {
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
  let wind = 0, impulse, last, active = false, frame, prev;
  const clamp = (n,max) => Math.max(-max,Math.min(n,max));
  const point = e => new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  svg.addEventListener('pointermove', e => {
    const x = point(e).x;
    if (prev !== undefined) wind = clamp(wind + (x-prev)*.95,155);
    prev = x;
  });
  svg.addEventListener('pointerleave', () => prev = undefined);
  svg.addEventListener('pointerdown', e => impulse = {p:point(e),t:performance.now()});
  function draw(now) {
    if (!active) return;
    const dt = Math.min(.05, (now-last)/1000 || 0);
    last = now;
    wind *= Math.exp(-1.75*dt);
    const t = impulse ? (now-impulse.t)/1000 : 2;
    for (const d of drops) {
      let push = 0;
      if (t < 1) {
        const dx = d.px-impulse.p.x, dy = d.py-impulse.p.y;
        push = Math.sign(dx || 1)*560*Math.exp(-4*t-(dx*dx+dy*dy)/37000);
      }
      d.px += (wind + push + (d.x-d.px)*.36)*dt;
      d.py += d.speed*dt;
      const floor = edge[Math.round(d.px)] ?? height;
      if (d.py + d.radius >= floor || d.px < -15 || d.px > width+15) {
        if (floor < height && tiles.length) {
          const dist = tile => Math.hypot(tile.x-d.px, tile.y-floor);
          const tile = tiles.reduce((a,b) => dist(a)<dist(b)?a:b);
          tile.path.animate([{fill:'#070e0c',stroke:'#070e0c'}, {fill:tile.path.getAttribute('fill'),stroke:tile.path.getAttribute('stroke')}],650);
        }
        d.px = d.x;
        d.py = -d.radius;
      }
      d.path.setAttribute('transform', 'translate(' + (d.px-d.x) + ' ' + (d.py-d.y) + ')');
      d.path.style.rotate = -wind*.14 + 'deg';
      d.path.style.opacity = Math.min(1, (d.py+d.radius)/55, (edge[Math.round(d.px)]-d.py || 50)/45);
    }
    frame = requestAnimationFrame(draw);
  }
  return on => {
    if (active === on) return;
    active = on;
    if (on) { last = performance.now(); frame = requestAnimationFrame(draw); }
    else cancelAnimationFrame(frame);
  };
}

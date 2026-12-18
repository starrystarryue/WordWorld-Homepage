const ns = 'http://www.w3.org/2000/svg';
const clamp = x => Math.max(0, Math.min(1,x));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function add(parent, tag, attributes = {}) {
  const node = document.createElementNS(ns,tag);
  for (const [key,value] of Object.entries(attributes)) node.setAttribute(key,value);
  parent.append(node);
  return node;
}

// The main eaves and upturned tip are separate groups in the artwork.
const waves = new WeakMap();
export function waveEaves(root, settings, onCrest) {
  if (reduced.matches) return;
  const glyphs = [...root.querySelectorAll('[data-key="eave"] path, [data-key="roof_tip"] path')]
    .map(path => {
      const box = path.getBBox();
      return {path, x:box.x+box.width/2};
    }).sort((a,b) => a.x-b.x);
  waves.get(root)?.forEach(a => a.cancel());
  const animations = glyphs.map(({path},i) => {
    const tip = path.parentNode.dataset.key === 'roof_tip';
    const lift = settings.eaveLift * (tip ? 1.45 : 1);
    const duration = 560;
    const delay = i * settings.eaveDelay;
    const animation = path.animate([
      {translate:'0 0',rotate:'0deg',fill:path.getAttribute('fill')},
      {translate:'0 -'+lift+'px',rotate:tip ? '-9deg':'-4deg',fill:'#060e0c',offset:.38},
      {translate:'0 '+lift*.18+'px',rotate:'1deg',fill:'#142821',offset:.74},
      {translate:'0 0',rotate:'0deg',fill:path.getAttribute('fill')}
    ],{duration,delay,easing:'ease-in-out'});
    if (onCrest && i===glyphs.length-1) {
      // Use the animation timeline so replaying or leaving the page cancels the splash.
      const crest = root.animate([],{duration:delay+duration*.42});
      crest.onfinish = onCrest;
      return [animation,crest];
    }
    return [animation];
  }).flat();
  waves.set(root,animations);
}

function inkDefs(layer) {
  const defs = add(layer,'defs');
  const gradient = add(defs,'radialGradient',{id:'rain-ink-wash'});
  for (const [offset,alpha] of [[0,.94],[.33,.7],[.7,.32],[1,0]]) {
    add(gradient,'stop',{offset,'stop-color':'#173a33','stop-opacity':alpha});
  }
  const filter = add(defs,'filter',{id:'rain-ink-edge',x:'-25%',y:'-25%',width:'150%',height:'150%'});
  add(filter,'feTurbulence',{type:'fractalNoise',baseFrequency:'.078',numOctaves:3,seed:12,result:'grain'});
  add(filter,'feDisplacementMap',{in:'SourceGraphic',in2:'grain',scale:24,xChannelSelector:'R',yChannelSelector:'G'});
  add(filter,'feGaussianBlur',{stdDeviation:.65});
}

export function createRainEffects(svg, settings, flags) {
  const enabled = key => flags[key] && !reduced.matches;
  const {width,height} = svg.viewBox.baseVal;
  const layer = add(svg,'g',{class:'rain-fx','aria-hidden':'true'});
  const waterColor = '#386d69';
  const tip = {x:width*.78,y:height*.70};
  if (flags.inkBloom) inkDefs(layer);
  const particles = add(layer,'g');
  const moving = new Set();
  let pool, collected = 0, trailStart, lastHit = -Infinity;
  for (const group of svg.querySelectorAll('g[data-key]')) {
    const key = group.dataset.key;
    if ((key==='rain' && enabled('inkBloom')) ||
        (['eave','roof_tip'].includes(key) && enabled('eaveWave'))) group.dataset.clickable = '';
  }

  function character(text, kind, size, color=waterColor) {
    const node = add(particles,'text',{'data-effect':kind,'font-size':size,fill:color});
    node.textContent = text;
    return node;
  }
  function place(node,x,y,alpha,scale=1,angle=0) {
    node.setAttribute('transform',`translate(${x} ${y}) rotate(${angle}) scale(${scale})`);
    node.setAttribute('opacity',clamp(alpha));
  }
  // Share the rain's animation frame. Each particle owns its start time and lifetime.
  function play(node, duration, draw, done, delay=0) {
    node.setAttribute('opacity',0);
    moving.add({node,duration,draw,done,start:performance.now()+delay});
  }
  function tick(now) {
    for (const item of moving) {
      if (now<item.start) continue;
      const t = (now-item.start)/item.duration;
      if (t<1) item.draw(t);
      else {
        item.node.remove();
        moving.delete(item);
        item.done?.();
      }
    }
  }

  function fall(x, size, delay=0, drift=0) {
    const water = character('水','drip',size);
    play(water,760,t => {
      const y = tip.y+(height-tip.y+size)*t*t;
      place(water,x+drift*t,y,Math.min(.95,(1-t)*6),1-.2*t);
    },null,delay);
  }
  function collect() {
    if (!pool) pool = character('水','pool',26);
    collected++;
    const fraction = collected / Math.max(1,settings.dropsToRelease);
    place(pool,tip.x,tip.y,.88,.52+.58*fraction);
    if (fraction>=1) {
      pool.remove();
      pool = null;
      collected = 0;
      fall(tip.x,29);
    }
  }
  function hit(x,now) {
    if (!enabled('drip') || now-lastHit<260) return;
    lastHit=now;
    const water = character('水','runoff',21);
    // Follow the top row of 瓦 in the 627 × 768 drawing, then slip behind the tip.
    const start = Math.min(x*627/width,448);
    const duration = (448-start)/Math.max(1,settings.waterSpeed)*1000;
    play(water,duration+330,t => {
      const elapsed = t*(duration+330);
      const turn = clamp((elapsed-duration)/330);
      const u = start+(448-start)*clamp(elapsed/Math.max(1,duration));
      const v = 272+.775*u-.00083*u*u;
      const alpha = Math.min(1,elapsed/110);
      const behind = 1-Math.sin(Math.PI*turn);
      place(water,u*width/627+(tip.x-448*width/627)*turn,
        v*height/768+(tip.y-v*height/768)*turn,alpha*behind,.76+.24*alpha,14*(1-u/448));
    },collect);
  }
  function wind(point,now,drops) {
    if (!enabled('windTrail')) return;
    if (!trailStart || now-trailStart.time>150) {
      trailStart = {x:point.x,y:point.y,time:now};
      return;
    }
    const dx = point.x-trailStart.x, dy = point.y-trailStart.y;
    const distance = Math.hypot(dx,dy);
    if (distance<48) return;
    const speed = distance*1000/Math.max(1,now-trailStart.time);
    if (speed>=settings.windThreshold) {
      const strength = Math.min(1,speed/2200);
      // The closest point on this stroke determines the extra push on nearby rain.
      for (const drop of drops) {
        const x = drop.px-trailStart.x, y = drop.py-trailStart.y;
        const u = clamp((x*dx+y*dy)/(distance*distance));
        const gap = Math.hypot(x-u*dx,y-u*dy);
        if (gap<115) drop.gust = 210*strength*(dx/distance)*(1-gap/115);
      }
      const count = Math.min(5,Math.floor(distance/48));
      for (let i=0; i<count; i++) {
        const wind = character('风','wind',19+13*strength,'#54746b');
        const x = point.x-dx*i/count, y = point.y-dy*i/count;
        play(wind,settings.windLifetime,t => {
          const travel = (1-(1-t)**2)*68/distance;
          place(wind,x+dx*travel,y+dy*travel-21*t,.56*(1-t)**1.6,1+.22*t,dx/distance*15);
        });
      }
    }
    trailStart = {x:point.x,y:point.y,time:now};
  }

  function bloom(drop) {
    if (!drop || !enabled('inkBloom')) return false;
    if (drop.ink) return true;
    const {px,py,path} = drop;
    const radius = settings.inkRadius;
    const wash = add(particles,'g',{'data-effect':'ink'});
    add(wash,'circle',{r:radius,fill:'url(#rain-ink-wash)',filter:'url(#rain-ink-edge)'});
    for (let i=0;i<11;i++) {
      const a = i*2.4, r = radius*(.54+.085*(i%5));
      add(wash,'circle',{cx:r*Math.cos(a),cy:r*Math.sin(a),r:1+i%3,fill:'#29473d',opacity:.4});
    }
    drop.ink = true;
    const finish = () => {
      drop.ink = false;
      path.style.removeProperty('opacity');
      path.style.removeProperty('scale');
    };
    play(wash,settings.inkDuration,t => {
      const spread = Math.sin(Math.PI*t);
      const glyph = 1-clamp(spread*1.8);
      path.style.opacity = glyph;
      path.style.scale = .4+.6*glyph;
      place(wash,px,py,clamp(spread*2),.12+.88*spread,18*t);
    },finish);
    return true;
  }
  function wave() {
    if (!enabled('eaveWave')) return false;
    waveEaves(svg,settings,() => {
      if (enabled('drip')) {
        fall(tip.x,22,0,12);
        fall(tip.x-13,16,135,-12);
      }
    });
    return true;
  }
  function leave() { trailStart = null; }
  function clear() {
    waves.get(svg)?.forEach(a => a.cancel());
    for (const item of moving) if (item.node.dataset.effect==='ink') item.done();
    moving.clear();
    particles.replaceChildren();
    pool = null;
    collected = 0;
    lastHit = -Infinity;
    leave();
  }
  return {tick,hit,wind,bloom,wave,leave,clear};
}

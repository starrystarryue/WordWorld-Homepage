// All distances are in the artwork's viewBox, including when the frames are stacked.
function element(parent, tag, attrs = {}) {
  const node = document.createElementNS(parent.namespaceURI, tag);
  for (const [name,value] of Object.entries(attrs)) node.setAttribute(name,value);
  parent.append(node);
  return node;
}

function glyph(path) {
  // The stones use page coordinates. The other paths still carry font matrices.
  const b = path.getBBox();
  const center = new DOMPoint(b.x+b.width/2,b.y+b.height/2);
  const m = path.transform.baseVal.consolidate()?.matrix;
  const {x,y} = m ? center.matrixTransform(m) : center;
  return {path,x,y,top:b.y};
}

function move(node,x,y) {
  node.style.translate = x.toFixed(2)+'px '+y.toFixed(2)+'px';
}

const clamp = x => Math.max(0,Math.min(x,1));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

export function createBridgeEffects(svg,s) {
  const byText = ch => [...svg.querySelectorAll('path[data-text="'+ch+'"]')].map(glyph);
  const walker = svg.querySelector('[data-region="桥上行人"]');
  const deck = [...svg.querySelectorAll('[data-region="桥面石栏"] path')].map(glyph).sort((a,b)=>a.x-b.x);
  const person = byText('人')[0];
  const umbrella = byText('伞')[0];
  const bounds = walker.getBBox();
  const foot = bounds.y + bounds.height;
  // Keep both small glyphs legible while they pass in front of the trees.
  const halo = element(walker,'ellipse',{
    cx:bounds.x+bounds.width/2, cy:bounds.y+bounds.height/2,
    rx:bounds.width*.64, ry:bounds.height*.6, fill:'white',opacity:.78,
    stroke:'none','pointer-events':'none'
  });
  walker.prepend(halo);
  walker.classList.add('walker');
  svg.append(walker);
  const start = deck[0].x, finish = deck.at(-1).x;
  const willows = byText('柳');
  const water = byText('水');
  const stone = byText('石'), mountains = byText('山');

  const wash = element(svg,'g',{class:'bridge-fx'});
  svg.prepend(wash);
  const gradient = element(wash,'radialGradient',{id:'bridge-ink'});
  for (const [offset,alpha] of [[0,.55],[.46,.32],[.82,.18],[1,0]]) {
    element(gradient,'stop',{offset,'stop-color':'#447a7d','stop-opacity':alpha});
  }
  const rings = element(wash,'g');
  const air = element(svg,'g',{class:'bridge-fx'});
  const ripples = [], particles = [];
  let enabled = false, frame, last, travel = 0, time = 0, jump, gust, previous;
  let walkerX = person.x, walkerY = person.y;

  function walk(dt) {
    const length = finish-start;
    const step = reduced.matches ? 0 : dt*s.walkSpeed;
    travel += step;
    if (travel>=length) travel = jump == null ? travel%length : length-.01;
    walkerX = start+travel;
    const i = deck.findIndex(d=>d.x>walkerX);
    const a = deck[i-1], b = deck[i];
    const floor = a.top+(b.top-a.top)*(walkerX-a.x)/(b.x-a.x);
    const t = jump == null ? 1 : clamp((time-jump)/s.jumpDuration);
    if (t===1) jump = null;
    const lift = t<1 ? 4*s.jumpHeight*t*(1-t) : 2.4*Math.abs(Math.sin(travel*.16));
    const dy = floor-foot-5-lift;
    walkerY = person.y+dy;
    move(walker,walkerX-person.x,dy);
  }

  const compression = .46;
  function clearRipple(r) {
    r.group.remove();
    for (const animation of r.jumps) animation.cancel();
  }

  function ripple(p) {
    if (ripples.length>=5) clearRipple(ripples.shift());
    const group = element(rings,'g',{transform:'translate('+p.x+' '+p.y+') scale(1 '+compression+')'});
    const bloom = element(group,'circle',{fill:'url(#bridge-ink)'});
    const waves = Array.from({length:3},()=>element(group,'circle',{
      fill:'none',stroke:'#497a7a','stroke-width':2.5
    }));
    // The leading ring crosses each glyph at 65% of the duration times its
    // normalized elliptical distance. Leave the remaining time for settling.
    const jumps = [];
    for (const g of water) {
      const distance = Math.hypot(g.x-p.x,(g.y-p.y)/compression)/s.rippleRadius;
      if (distance>1) continue;
      const lift = s.rippleLift*(1-.66*distance);
      jumps.push(g.path.animate([
        {translate:'0 0',easing:'ease-out'},
        {translate:'0 '+(-lift)+'px',offset:.23,easing:'ease-in-out'},
        {translate:'0 '+(lift*.28)+'px',offset:.53,easing:'ease-in-out'},
        {translate:'0 '+(-lift*.13)+'px',offset:.78,easing:'ease-out'},
        {translate:'0 0'}
      ],{delay:distance*.65*s.rippleDuration,duration:.35*s.rippleDuration}));
    }
    ripples.push({born:performance.now(),group,bloom,waves,jumps});
  }

  function updateRipples(now) {
    for (let i=ripples.length-1;i>=0;i--) {
      const r = ripples[i], t = Math.max(0,now-r.born)/s.rippleDuration;
      if (t>=1) {
        clearRipple(r);
        ripples.splice(i,1);
        continue;
      }
      const radius = s.rippleRadius*t/.65;
      r.bloom.setAttribute('r',Math.min(radius*.9,s.rippleRadius));
      r.group.setAttribute('opacity',.65*(1-t));
      r.waves.forEach((wave,j)=>{
        const size = Math.max(0,radius-j*s.rippleRadius*.24);
        wave.setAttribute('r',Math.min(size,s.rippleRadius));
        wave.setAttribute('opacity',clamp((1-size/s.rippleRadius)*5));
      });
    }
  }

  function scatter(ch,p,count,direction) {
    const leaf = ch==='叶';
    for (let i=0;i<count;i++) {
      if (particles.length>=60) particles.shift().node.remove();
      const node = element(air,'text',{
        fill:leaf ? ['#718047','#9e893c','#8c9e59'][i%3] : '#49756c',
        'font-size':leaf ? 17+Math.random()*11 : 26-i*4
      });
      node.textContent = ch;
      particles.push({node,leaf,born:time,duration:leaf?s.leafDuration*(.75+Math.random()*.4):s.windLifetime,
        x:p.x-(leaf?0:i*direction*22), y:p.y+(leaf?0:i*5),
        dx:leaf ? (Math.random()-.5)*168 : direction*68,
        dy:leaf ? 85+Math.random()*84 : -28, phase:Math.random()*6.28});
    }
  }

  function breeze(p) {
    if (previous && Math.hypot(p.x-previous.x,p.y-previous.y)<2) return;
    const dir = previous && previous.x>p.x ? -1 : 1;
    previous = p;
    if (gust && time-gust.born<65) return;
    if (!willows.some(g=>Math.hypot(p.x-g.x,p.y-g.y)<23)) return;
    scatter('风',p, !gust || time-gust.born>300 ? 3 : 1,dir);
    gust = {x:p.x,born:time,dir};
  }

  function foliage(dt) {
    if (gust) {
      const t = clamp((time-gust.born)/s.windLifetime);
      for (const g of willows) {
        const d = Math.abs(g.x-gust.x);
        const flex = .35+.65*clamp((g.y-(g.x<500?90:142))/85);
        const swing = s.willowSwing*flex*gust.dir*Math.exp(-d*d/18000)
          *Math.sin(Math.max(0,t*9-d*.011)+.38)*(1-t)**1.5;
        g.offset = t===1 ? 0 : (g.offset||0)+(swing-(g.offset||0))*(1-Math.exp(-dt/48));
        move(g.path,g.offset,-Math.abs(g.offset)*.2);
      }
      if (t===1) gust = null;
    }
    for (let i=particles.length-1;i>=0;i--) {
      const f = particles[i], t = (time-f.born)/f.duration;
      if (t>=1) {
        f.node.remove();
        particles.splice(i,1);
        continue;
      }
      const flutter = Math.sin(f.phase+t*10);
      const x = f.x+f.dx*t+(f.leaf?16:4)*flutter;
      const y = f.y+f.dy*t+(f.leaf?-33*Math.sin(t*Math.PI)+7*flutter:5*flutter);
      const angle = f.leaf ? 58*flutter+110*t : -12+9*flutter;
      f.node.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')');
      f.node.setAttribute('opacity',clamp((1-t)*1.6)*.9);
    }
  }

  function tremble(list,p) {
    for (const g of list) {
      const distance = Math.hypot(g.x-p.x,g.y-p.y);
      if (distance>180) continue;
      g.animation?.cancel();
      const amplitude = s.shakeDistance*(1-distance/220);
      const frames = [0,-1,.9,-.65,.4,-.18,0].map(k=>({translate:k*amplitude+'px '+k*amplitude*.35+'px'}));
      g.animation = g.path.animate(frames,{duration:s.shakeDuration,delay:distance*.55});
    }
  }

  const point = e => new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  // Use the same target for the caption and jump, even as the walker passes foliage.
  function hitTest(e) {
    const path = e.target.closest('path[data-text]');
    if (e.type!=='pointerdown' || walker.contains(path)) return path;
    const p = point(e);
    const dx = p.x-walkerX, dy = p.y-walkerY;
    const body = Math.hypot(dx,dy);
    const canopy = Math.hypot(dx-(umbrella.x-person.x),dy-(umbrella.y-person.y));
    const radius = e.pointerType==='touch' ? 20 : path ? 0 : 15;
    if (Math.min(body,canopy)<radius) return body<canopy ? person.path : umbrella.path;
    return path;
  }
  svg.addEventListener('pointermove',e=>{ if (enabled && !reduced.matches) breeze(point(e)); });
  svg.addEventListener('pointerleave',()=>{ previous = null; });
  svg.addEventListener('pointerdown',e=>{
    if (!enabled || e.button!==0) return;
    const p = point(e);
    const ch = hitTest(e)?.dataset.text;
    if (ch==='人' || ch==='伞') {
      if (jump==null) jump = time;
    } else if (ch==='柳') {
      previous = null;
      breeze(p);
    } else if (ch==='林') scatter('叶',p,s.leafCount);
    else if (ch==='山' || ch==='石') tremble(ch==='山'?mountains:stone,p);
    else if (ch==='水' || (!ch && (p.y>504 || water.some(g=>Math.abs(p.y-g.y)<21 && Math.abs(p.x-g.x)<17)))) ripple(p);
  });

  function draw(now) {
    // Use elapsed time so recording at a lower frame rate doesn't slow the scene.
    const dt = Math.max(0,now-last);
    time += dt;
    last = now;
    walk(dt/1000);
    if (ripples.length) updateRipples(now);
    foliage(dt);
    frame = requestAnimationFrame(draw);
  }
  function run(on) {
    if (enabled===on) return;
    enabled = on;
    if (on) {
      last = performance.now();
      draw(last);
    } else {
      cancelAnimationFrame(frame);
      air.replaceChildren();
      ripples.forEach(clearRipple);
      particles.length = ripples.length = 0;
      jump = gust = previous = null;
      time = travel = 0;
      for (const g of [...stone,...mountains]) g.animation?.cancel();
      for (const g of willows) {
        g.offset = 0;
        g.path.style.removeProperty('translate');
      }
    }
  }
  return {run,hitTest};
}

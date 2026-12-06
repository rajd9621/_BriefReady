/* BriefReady starting loader, the original loader file, exactly as given
   (briefready-loading-animation__1.html). Live neuron background: neurons
   near the cursor fire, swell, glow red and send pulses along their
   synapses; nodes repel gently around the cursor, a faint trail follows
   the pointer, and the wordmark parallaxes. Pointer events cover desktop
   mouse and mobile touch drag. Duration 6200ms (slower, at the user's
   request). No Skip button. Only addition: a safety net so the loader
   can never block the site. */
(function(){
  var loader = document.getElementById('loader');
  if (!loader) return;

  var STAGES = [
    { until: 20,  label: 'Reading your request',                 scan: '> parsing lines… <span class="warn">3 vague words found</span>' },
    { until: 42,  label: 'Splitting into lines',                 scan: '> 6 lines extracted <span class="ok">✓</span>' },
    { until: 64,  label: 'Verifying every quote',                scan: '> checking quotes against source… <span class="ok">valid</span>' },
    { until: 84,  label: 'Sorting Confirmed / Unclear / Missing', scan: '> buckets sorted <span class="ok">✓</span>' },
    { until: 101, label: 'Building your brief',                  scan: '> brief ready <span class="ok">✓ 0 invented</span>' }
  ];
  var STEP_NAMES = ['Read','Split','Verify quotes','Sort buckets','Build brief'];
  var DURATION = 6200;

  var rafId = null, startTime = null, finished = false;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var pctEl = loader.querySelector('[data-role="pct"]');
  var statusEl = loader.querySelector('[data-role="status"]');
  var fillEl = loader.querySelector('[data-role="fill"]');
  var scan2El = loader.querySelector('[data-role="scan2"]');
  var scan3El = loader.querySelector('[data-role="scan3"]');
  var stepEls = Array.prototype.slice.call(loader.querySelectorAll('.lstep'));

  function stageFor(p){
    for (var i = 0; i < STAGES.length; i++){ if (p < STAGES[i].until) return i; }
    return STAGES.length - 1;
  }

  function render(p){
    p = Math.min(100, p);
    var pct = Math.floor(p), idx = stageFor(p);
    pctEl.textContent = pct;
    statusEl.textContent = STAGES[idx].label;
    fillEl.style.width = pct + '%';
    scan2El.innerHTML = STAGES[idx].scan;
    scan3El.innerHTML =
      idx >= 2 ? '&gt; citation guard: <span class="ok">ON</span> · false-confirmed target: 0' : '&nbsp;';
    stepEls.forEach(function(s, i){
      s.classList.toggle('done', i < idx);
      s.classList.toggle('active', i === idx);
      s.textContent = (i < idx ? '✓ ' : '') + STEP_NAMES[i];
    });
  }

  function ease(t){ return 1 - Math.pow(1 - t, 2.2); }
  function tick(now){
    if (finished) return;
    if (!startTime) startTime = now;
    var dur = reduceMotion ? 350 : DURATION;
    var t = Math.min(1, (now - startTime) / dur);
    render(ease(t) * 100);
    if (t < 1){ rafId = requestAnimationFrame(tick); }
    else { render(100); setTimeout(finish, reduceMotion ? 60 : 320); }
  }
  function finish(){
    if (finished) return; finished = true;
    render(100);
    loader.classList.add('done');
    document.body.classList.remove('is-loading');
    setTimeout(function(){ loader.classList.add('hidden'); stopBg(); }, 900);
  }

  /* ===== Live neuron background =====
     A field of neuron nodes drifting slowly, joined by thin synapse
     lines. Neurons near the cursor fire: they swell, glow red and
     send a pulse travelling along their synapses, which excites the
     neuron at the other end, a small chain reaction. Nodes also
     repel gently around the cursor, a faint trail follows the
     pointer, and the wordmark parallaxes.
     Pointer events cover desktop mouse and mobile touch drag. */
  var bgCanvas = document.getElementById('bgCanvas');
  var bgCtx = bgCanvas.getContext('2d');
  var bgRaf = null, bgRunning = false;
  var bgW = 0, bgH = 0;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var particles = [], trail = [], pulses = [], links = [];
  var pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
  var par = { x: 0, y: 0, tx: 0, ty: 0 };
  var wmEl = loader.querySelector('.wordmark');
  var tagEl = loader.querySelector('.loader-tag');
  var progEl = loader.querySelector('.loader-progress-wrap');

  function seedParticles(){
    var count = Math.round(Math.min(230, Math.max(80, bgW * bgH / 7500)));
    particles = [];
    pulses = []; links = [];
    for (var i = 0; i < count; i++){
      particles.push({
        x: Math.random() * bgW,
        y: Math.random() * bgH,
        vx: (Math.random() - .5) * .3,
        vy: (Math.random() - .5) * .3,
        r: Math.random() * 1.7 + .8,
        red: Math.random() < .3,
        act: 0,
        phase: Math.random() * Math.PI * 2
      });
    }
  }
  function bgResize(){
    var r = loader.getBoundingClientRect();
    bgW = Math.max(1, r.width); bgH = Math.max(1, r.height);
    bgCanvas.width = Math.round(bgW * DPR);
    bgCanvas.height = Math.round(bgH * DPR);
    bgCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
    seedParticles();
  }
  var LINK = 140;
  function bgDraw(){
    bgCtx.clearRect(0, 0, bgW, bgH);
    if (pointer.active){
      var g = bgCtx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 140);
      g.addColorStop(0, 'rgba(225,6,0,0.08)');
      g.addColorStop(1, 'rgba(225,6,0,0)');
      bgCtx.fillStyle = g;
      bgCtx.fillRect(pointer.x - 140, pointer.y - 140, 280, 280);
    }
    var i, a;
    bgCtx.lineWidth = 1;
    // Synapse lines, brighter and warmer where either end is firing
    for (i = 0; i < links.length; i++){
      var L = links[i];
      a = particles[L[0]]; var b = particles[L[1]];
      var heat = (a.act + b.act) / 2;
      var al = (1 - L[2] / LINK) * (.30 + .45 * heat);
      bgCtx.strokeStyle = (a.red || b.red || heat > .25)
        ? 'rgba(225,6,0,' + al + ')'
        : 'rgba(245,243,239,' + (al * .75) + ')';
      bgCtx.beginPath(); bgCtx.moveTo(a.x, a.y); bgCtx.lineTo(b.x, b.y); bgCtx.stroke();
    }
    // Cursor tendrils to nearby neurons
    if (pointer.active){
      for (i = 0; i < particles.length; i++){
        a = particles[i];
        var cdx = a.x - pointer.x, cdy = a.y - pointer.y;
        var cd = Math.sqrt(cdx * cdx + cdy * cdy);
        if (cd < 160){
          bgCtx.strokeStyle = 'rgba(225,6,0,' + ((1 - cd / 160) * .3) + ')';
          bgCtx.lineWidth = 1;
          bgCtx.beginPath(); bgCtx.moveTo(a.x, a.y); bgCtx.lineTo(pointer.x, pointer.y); bgCtx.stroke();
        }
      }
    }
    // Pulses travelling along synapses, a soft bead of light with a halo
    for (i = 0; i < pulses.length; i++){
      var pu = pulses[i];
      var pa = particles[pu.from], pb = particles[pu.to];
      if (!pa || !pb) continue;
      var px = pa.x + (pb.x - pa.x) * pu.t;
      var py = pa.y + (pb.y - pa.y) * pu.t;
      var glow = Math.sin(Math.PI * pu.t);
      var hg = bgCtx.createRadialGradient(px, py, 0, px, py, 11);
      hg.addColorStop(0, 'rgba(225,6,0,' + (.38 * glow) + ')');
      hg.addColorStop(1, 'rgba(225,6,0,0)');
      bgCtx.fillStyle = hg;
      bgCtx.fillRect(px - 11, py - 11, 22, 22);
      bgCtx.beginPath();
      bgCtx.arc(px, py, 1.9, 0, Math.PI * 2);
      bgCtx.fillStyle = 'rgba(255,120,110,' + (.55 + .45 * glow) + ')';
      bgCtx.fill();
    }
    // Faint cursor trail: thin tapering segments along the path the
    // pointer actually took, easing out fast, a whisper of red, not a glow.
    for (var t = trail.length - 1; t >= 0; t--){
      trail[t].life -= .06;
      if (trail[t].life <= 0) trail.splice(t, 1);
    }
    if (trail.length > 1){
      bgCtx.lineCap = 'round';
      bgCtx.lineJoin = 'round';
      for (var s = 1; s < trail.length; s++){
        var tp = trail[s];
        var fade = tp.life * tp.life;
        bgCtx.beginPath();
        bgCtx.moveTo(trail[s - 1].x, trail[s - 1].y);
        bgCtx.lineTo(tp.x, tp.y);
        bgCtx.lineWidth = .6 + 1.7 * fade;
        bgCtx.strokeStyle = 'rgba(225,6,0,' + (fade * .20) + ')';
        bgCtx.stroke();
      }
      bgCtx.lineCap = 'butt';
    }
    // Neuron nodes, idle ones breathe faintly; firing ones swell
    // and throw a soft red halo
    for (var k = 0; k < particles.length; k++){
      var p = particles[k];
      var breathe = .5 + .5 * Math.sin(p.phase);
      if (p.act > .12 || (p.red && breathe > .85)){
        var hr = p.r * (4 + 7 * p.act) + 4;
        var hg2 = bgCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, hr);
        hg2.addColorStop(0, 'rgba(225,6,0,' + (.06 + .30 * p.act + .03 * breathe) + ')');
        hg2.addColorStop(1, 'rgba(225,6,0,0)');
        bgCtx.fillStyle = hg2;
        bgCtx.fillRect(p.x - hr, p.y - hr, hr * 2, hr * 2);
      }
      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, p.r * (1 + .85 * p.act), 0, Math.PI * 2);
      if (p.act > .3){
        bgCtx.fillStyle = 'rgba(255,' + Math.round(70 + 60 * p.act) + ',55,' + (.8 + .2 * p.act) + ')';
      } else if (p.red){
        bgCtx.fillStyle = 'rgba(225,6,0,.9)';
      } else {
        bgCtx.fillStyle = 'rgba(245,243,239,.78)';
      }
      bgCtx.fill();
    }
  }
  function bgStep(){
    pointer.x += (pointer.tx - pointer.x) * .35;
    pointer.y += (pointer.ty - pointer.y) * .35;
    var R = 130, FIRE = 175, i, j;
    for (i = 0; i < particles.length; i++){
      var p = particles[i];
      p.phase += .02;
      var excited = 0;
      if (pointer.active){
        var dx = p.x - pointer.x, dy = p.y - pointer.y;
        var d = Math.sqrt(dx * dx + dy * dy) || 1;
        if (d < FIRE) excited = 1 - d / FIRE;
        if (d < R){
          var f = (1 - d / R) * .38;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        } else if (d < R + 90){
          var af = (1 - (d - R) / 90) * .012;
          p.vx -= (dx / d) * af;
          p.vy -= (dy / d) * af;
        }
      }
      // Rare spontaneous firing keeps the network alive on its own
      if (Math.random() < .0007) excited = Math.max(excited, .65);
      if (excited > p.act) p.act += (excited - p.act) * .3;
      else p.act *= .978;
      p.x += p.vx; p.y += p.vy;
      p.vx *= .96; p.vy *= .96;
      p.vx += (Math.random() - .5) * .012;
      p.vy += (Math.random() - .5) * .012;
      if (p.x < -20) p.x = bgW + 20; else if (p.x > bgW + 20) p.x = -20;
      if (p.y < -20) p.y = bgH + 20; else if (p.y > bgH + 20) p.y = -20;
    }
    // Rebuild the synapse map for this frame
    links = [];
    for (i = 0; i < particles.length; i++){
      for (j = i + 1; j < particles.length; j++){
        var ddx = particles[i].x - particles[j].x;
        var ddy = particles[i].y - particles[j].y;
        var dd = Math.sqrt(ddx * ddx + ddy * ddy);
        if (dd < LINK) links.push([i, j, dd]);
      }
    }
    // Firing neurons send pulses down a random synapse
    if (links.length){
      for (i = 0; i < particles.length; i++){
        if (particles[i].act > .65 && pulses.length < 70 && Math.random() < .09){
          var mine = [];
          for (j = 0; j < links.length; j++){
            if (links[j][0] === i || links[j][1] === i) mine.push(links[j]);
          }
          if (mine.length){
            var pick = mine[Math.floor(Math.random() * mine.length)];
            pulses.push({
              from: pick[0] === i ? pick[0] : pick[1],
              to:   pick[0] === i ? pick[1] : pick[0],
              t: 0, speed: .018 + Math.random() * .02
            });
          }
        }
      }
    }
    // Advance pulses; arrival excites the target neuron (chain firing)
    for (i = pulses.length - 1; i >= 0; i--){
      pulses[i].t += pulses[i].speed;
      if (pulses[i].t >= 1){
        var target = particles[pulses[i].to];
        if (target) target.act = Math.min(1, target.act + .6);
        pulses.splice(i, 1);
      }
    }
    par.x += (par.tx - par.x) * .06;
    par.y += (par.ty - par.y) * .06;
    if (wmEl) wmEl.style.transform = 'translate3d(' + (par.x * 16).toFixed(2) + 'px,' + (par.y * 11).toFixed(2) + 'px,0)';
    if (tagEl) tagEl.style.transform = 'translate3d(' + (par.x * 8).toFixed(2) + 'px,' + (par.y * 6).toFixed(2) + 'px,0)';
    if (progEl) progEl.style.transform = 'translate3d(' + (par.x * 5).toFixed(2) + 'px,' + (par.y * 4).toFixed(2) + 'px,0)';
    bgDraw();
  }
  function bgLoop(){
    if (!bgRunning) return;
    bgStep();
    bgRaf = requestAnimationFrame(bgLoop);
  }
  function startBg(){
    if (bgRunning) return;
    bgResize();
    if (reduceMotion){ bgDraw(); return; }
    bgRunning = true;
    bgRaf = requestAnimationFrame(bgLoop);
  }
  function stopBg(){
    bgRunning = false;
    if (bgRaf) cancelAnimationFrame(bgRaf);
    bgRaf = null;
  }
  function bgPoint(e){
    var r = loader.getBoundingClientRect();
    var x = e.clientX - r.left, y = e.clientY - r.top;
    if (!pointer.active){ pointer.x = x; pointer.y = y; }
    pointer.tx = x; pointer.ty = y; pointer.active = true;
    par.tx = (x / Math.max(1, bgW) - .5) * 2;
    par.ty = (y / Math.max(1, bgH) - .5) * 2;
    // Sample the trail sparsely so it reads as one smooth, natural
    // streak instead of a cluster of blobs along the pointer path.
    var last = trail[trail.length - 1];
    if (!last || Math.abs(x - last.x) + Math.abs(y - last.y) > 7){
      trail.push({ x: x, y: y, life: 1 });
      if (trail.length > 24) trail.shift();
    }
  }
  loader.addEventListener('pointermove', bgPoint);
  loader.addEventListener('pointerdown', bgPoint);
  loader.addEventListener('pointerleave', function(){ pointer.active = false; par.tx = 0; par.ty = 0; });
  window.addEventListener('resize', function(){ if (!finished) bgResize(); });

  /* Safety net only (the Skip button is removed at the user's request):
     the loader can never trap the page. */
  setTimeout(finish, 11000);

  // Auto-start the Classic loader on page load
  render(0);
  startBg();
  rafId = requestAnimationFrame(tick);
})();

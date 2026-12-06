
(function(){
  "use strict";
  if (window.__lampLoaded) return;
  window.__lampLoaded = true;
  var __disposed = false, __ropeRaf = 0, __renderRaf = 0;
  window.__lampDispose = function () { __disposed = true; window.__lampLoaded = false; if (__ropeRaf) cancelAnimationFrame(__ropeRaf); if (__renderRaf) cancelAnimationFrame(__renderRaf); };
  window.__lampSkip = function () { setLamp(true); };
  const body = document.body;
  const hintText = document.getElementById('hintText');
  const pullBtn = document.getElementById('pullBtn');
  let isOn = false;

  function setLamp(on){
    isOn = on;
    body.classList.toggle('light-on', on);
    body.classList.toggle('light-off', !on);
    // (hint bar removed - no text shown)
    if(on){
      body.style.opacity = '0.97'; setTimeout(()=>body.style.opacity='0.99', 90);
      setTimeout(()=>body.style.opacity='1', 190);
    }
  }

  function userToggle(){
    if(window.THREE && creature.pullAndToggle){
      if(creature.busy) return;
      if(!isOn){ creature.pullAndToggle('happy'); }
      else {
        setLamp(false);
        setTimeout(()=>{ if(!isOn) creature.pullAndToggle('angry'); }, 700);
      }
    } else setLamp(!isOn);
  }

  /* ================= verlet rope cord (DOM) ================= */
  const pullEl = document.getElementById('pull');
  const ropePath = document.getElementById('ropePath');
  const bead = document.getElementById('bead');
  const tipEl = document.getElementById('tip');
  const N = 15, SEG = 8.6, PIN = {x: 30, y: 2};
  let pts = [];
  for(let i=0;i<N;i++) pts.push({x: PIN.x + Math.sin(i*0.45)*1.6, y: PIN.y + i*SEG, px:0, py:0});
  pts.forEach(p=>{ p.px=p.x; p.py=p.y; });
  const REST_TIP_Y = PIN.y + (N-1)*SEG;
  let dragging = false, wasPulled = false, maxTipY = REST_TIP_Y, downAt = 0;
  let creatureGrip = false; // creature's hand is driving the tip

  function tipPoint(){ return pts[N-1]; }
  // stage coords of the rope tip (stage is 470x560, pull box at 196,238)
  function tipStage(){ const t = tipPoint(); return {x: 196 + t.x, y: 238 + t.y}; }
  function setTipStage(sx, sy){
    const t = tipPoint();
    t.x = sx - 196; t.y = sy - 238; t.px = t.x; t.py = t.y;
  }
  function ropeStep(){
    if(!creatureGrip){
      for(let i=1;i<N;i++){
        const p = pts[i];
        const vx = (p.x - p.px) * 0.92, vy = (p.y - p.py) * 0.92;
        p.px = p.x; p.py = p.y;
        p.x += vx; p.y += vy + 0.55;
      }
    }
    for(let k=0;k<3;k++){
      pts[0].x = PIN.x; pts[0].y = PIN.y;
      for(let i=0;i<N-1;i++){
        const a = pts[i], b = pts[i+1];
        let dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx,dy) || 0.001;
        const diff = (d - SEG) / d * 0.5;
        if(i === 0){ b.x -= dx*diff*2; b.y -= dy*diff*2; }
        else { a.x += dx*diff; a.y += dy*diff; b.x -= dx*diff; b.y -= dy*diff; }
      }
    }
    ropePath.setAttribute('d', 'M ' + pts.map(p=>p.x.toFixed(1)+' '+p.y.toFixed(1)).join(' L '));
    const t = tipPoint();
    bead.setAttribute('cx', t.x); bead.setAttribute('cy', t.y);
    tipEl.setAttribute('x', t.x - 5); tipEl.setAttribute('y', t.y + 5);
    if (!__disposed) __ropeRaf = requestAnimationFrame(ropeStep);
  }
  __ropeRaf = requestAnimationFrame(ropeStep);

  function svgPos(e){
    const r = document.getElementById('ropeSvg').getBoundingClientRect();
    return { x: (e.clientX - r.left) * (120 / r.width), y: (e.clientY - r.top) * (190 / r.height) };
  }
  pullEl.addEventListener('pointerdown', e=>{
    if(creature.busy) return;
    dragging = true; wasPulled = false; maxTipY = tipPoint().y; downAt = performance.now();
    pullEl.setPointerCapture(e.pointerId);
  });
  pullEl.addEventListener('pointermove', e=>{
    if(!dragging) return;
    const m = svgPos(e), t = tipPoint();
    t.x = Math.max(8, Math.min(112, m.x)); t.y = Math.max(REST_TIP_Y - 26, Math.min(182, m.y));
    t.px = t.x; t.py = t.y;
    maxTipY = Math.max(maxTipY, t.y);
    if(t.y > REST_TIP_Y + 26) wasPulled = true;
  });
  function endDrag(){
    if(!dragging) return; dragging = false;
    const quickTap = (performance.now() - downAt) < 220 && maxTipY < REST_TIP_Y + 12;
    if(wasPulled || quickTap) userToggle();
  }
  pullEl.addEventListener('pointerup', endDrag);
  pullEl.addEventListener('pointercancel', ()=>{ dragging = false; });

  /* ================= 3D creature (Three.js) =================
     Built to match the reference puff: one round fluffy cream body,
     tiny sprout on top, stub arms, small feet, rosy cheeks.       */
  const STAGE_W = 470, STAGE_H = 560, WORLD_H = 340;
  const WORLD_W = WORLD_H * STAGE_W / STAGE_H;
  const wX = px => (px / STAGE_W - 0.5) * WORLD_W;
  const wY = py => (0.5 - py / STAGE_H) * WORLD_H;
  const sX = wx => (wx / WORLD_W + 0.5) * STAGE_W;
  const sY = wy => (0.5 - wy / WORLD_H) * STAGE_H;

  const creature = { busy:false, mode:'boot', happy:0, angry:0 };
  let puff = null, armMesh = null, handMesh = null, eyeL = null, eyeR = null,
      cheekL = null, cheekR = null, lampLight = null, dirLight = null,
      footL = null, footR = null, browL = null, browR = null, smileMesh = null;
  const HOME = { x: wX(348), y: wY(418) };
  const state = {
    x: wX(-110), y: HOME.y, rotZ: 0, rotY: 0, squash: 1, hop: 0, walkPhase: 0, walking: false,
    hand: null, // world-space hand target
    phaseT: 0, blink: 0, nextBlink: 2.6, lightLevel: 0
  };
  state.hand = { x: state.x - 54, y: HOME.y - 6 };

  function initGL(){
    const holder = document.getElementById('gl');
    const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(STAGE_W, STAGE_H);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    holder.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, STAGE_W / STAGE_H, 1, 2000);
    camera.position.set(0, 6, 620);
    camera.lookAt(0, 0, 0);

    scene.add(new THREE.AmbientLight(0xbfd0e0, 0.38));
    dirLight = new THREE.DirectionalLight(0xdfe8ff, 0.55);
    dirLight.position.set(140, 220, 260);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    dirLight.shadow.camera.left = -220; dirLight.shadow.camera.right = 220;
    dirLight.shadow.camera.top = 220; dirLight.shadow.camera.bottom = -220;
    scene.add(dirLight);
    lampLight = new THREE.PointLight(0xffc37a, 0, 900, 1.6);
    lampLight.position.set(wX(151), wY(258), 90);
    scene.add(lampLight);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(900, 300),
      new THREE.ShadowMaterial({ opacity: 0.32 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = wY(497);
    ground.receiveShadow = true;
    scene.add(ground);

    /* ---- build the puff ---- */
    puff = new THREE.Group();
    const cream = new THREE.MeshStandardMaterial({ color: 0xf6e8ca, roughness: 0.95 });
    const creamLight = new THREE.MeshStandardMaterial({ color: 0xfaf2de, roughness: 1 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 36), cream);
    body.scale.set(1, 1.04, 0.94);
    body.castShadow = true;
    puff.add(body);
    const fuzz = new THREE.Mesh(new THREE.SphereGeometry(51.8, 40, 28),
      new THREE.MeshStandardMaterial({ color: 0xf8eed6, roughness: 1, transparent: true, opacity: 0.30, depthWrite: false }));
    fuzz.scale.copy(body.scale);
    puff.add(fuzz);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(36, 36, 24), creamLight);
    belly.position.set(0, -10, 26); belly.scale.set(1, 1.05, 0.55);
    puff.add(belly);

    // sprout: small stem + two leaves
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 10, 8),
      new THREE.MeshStandardMaterial({ color: 0x8a6f45, roughness: 0.9 }));
    stem.position.set(2, 55, 0); stem.rotation.z = -0.18;
    puff.add(stem);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x7fae6d, roughness: 0.8 });
    const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(6.5, 16, 12), leafMat);
    leaf1.scale.set(1.25, 0.38, 0.7); leaf1.position.set(8.5, 60, 0); leaf1.rotation.z = 0.5;
    puff.add(leaf1);
    const leaf2 = leaf1.clone(); leaf2.position.set(-4.5, 59.5, 0); leaf2.rotation.z = -0.6; leaf2.scale.set(1.05, 0.34, 0.62);
    puff.add(leaf2);

    // eyes with highlights
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x2e2a24, roughness: 0.35 });
    function makeEye(x){
      const g = new THREE.Group();
      const e = new THREE.Mesh(new THREE.SphereGeometry(6.3, 20, 16), eyeMat);
      e.scale.set(0.85, 1.1, 0.6);
      const hi = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff }));
      hi.position.set(1.9, 2.5, 2.9);
      g.add(e); g.add(hi); g.position.set(x, 7.5, 45);
      return g;
    }
    eyeL = makeEye(-18); eyeR = makeEye(18);
    puff.add(eyeL); puff.add(eyeR);

    // smile
    const smile = new THREE.Mesh(new THREE.TorusGeometry(8.6, 1.8, 10, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0x2e2a24, roughness: 0.5 }));
    smile.position.set(0, -5.5, 46.5); smile.rotation.z = Math.PI;
    smileMesh = smile;
    puff.add(smile);

    // cheeks
    const cheekMat = new THREE.MeshStandardMaterial({ color: 0xf0977a, roughness: 0.7 });
    cheekL = new THREE.Mesh(new THREE.SphereGeometry(8.6, 16, 12), cheekMat);
    cheekL.scale.set(1, 0.72, 0.35); cheekL.position.set(-30, -4, 40);
    cheekR = cheekL.clone(); cheekR.position.x = 30;
    puff.add(cheekL); puff.add(cheekR);

    const browMat = new THREE.MeshStandardMaterial({ color: 0x2e2a24, roughness: 0.5 });
    const browGeo = new THREE.BoxGeometry(12.5, 2.6, 2);
    browL = new THREE.Mesh(browGeo, browMat); browL.position.set(-18, 18.5, 46); browL.rotation.z = -0.08;
    browR = new THREE.Mesh(browGeo, browMat); browR.position.set(18, 18.5, 46); browR.rotation.z = 0.08;
    puff.add(browL); puff.add(browR);

    // far-side stub arm + feet
    const stub = new THREE.Mesh(new THREE.SphereGeometry(9, 18, 14), cream);
    stub.scale.set(0.8, 1.25, 0.8); stub.position.set(46, -10, 8); stub.rotation.z = -0.35;
    puff.add(stub);
    const footGeo = new THREE.SphereGeometry(11.5, 20, 14);
    const footMat = new THREE.MeshStandardMaterial({ color: 0xe9dab9, roughness: 0.95 });
    const f1 = new THREE.Mesh(footGeo, footMat); f1.scale.set(1.38, 0.52, 1.0); f1.position.set(-21, -50, 10);
    const f2 = f1.clone(); f2.position.x = 21;
    footL = f1; footR = f2;
    puff.add(f1); puff.add(f2);
    scene.add(puff);

    // stretchy arm + hand (world-space, repositioned every frame)
    const armGeo = new THREE.CylinderGeometry(6.2, 7.4, 1, 14);
    armGeo.translate(0, 0.5, 0);
    armMesh = new THREE.Mesh(armGeo, cream);
    armMesh.castShadow = true;
    scene.add(armMesh);
    handMesh = new THREE.Mesh(new THREE.SphereGeometry(9, 20, 16),
      new THREE.MeshStandardMaterial({ color: 0xf7edd8, roughness: 0.9 }));
    handMesh.scale.set(1, 0.9, 1);
    scene.add(handMesh);

    const clock = new THREE.Clock();
    let seq = null;
    function startSeq(steps){ seq = { steps: steps, i: 0, t: 0, from: snapshot() }; creature.busy = true; }
    function snapshot(){
      return { x: state.x, y: state.y, rotZ: state.rotZ, rotY: state.rotY,
               hx: state.hand.x, hy: state.hand.y, happy: creature.happy, angry: creature.angry };
    }
    window.__puffSeq = startSeq;

    function applyStep(a, b, k){
      if('x' in b) state.x = a.x + (b.x - a.x) * k;
      if('y' in b) state.y = a.y + (b.y - a.y) * k;
      if('rotZ' in b) state.rotZ = a.rotZ + (b.rotZ - a.rotZ) * k;
      if('rotY' in b) state.rotY = a.rotY + (b.rotY - a.rotY) * k;
      if('hx' in b) state.hand.x = a.hx + (b.hx - a.hx) * k;
      if('hy' in b) state.hand.y = a.hy + (b.hy - a.hy) * k;
      if('happy' in b) creature.happy = a.happy + (b.happy - a.happy) * k;
      if('angry' in b) creature.angry = a.angry + (b.angry - a.angry) * k;
    }
    const easeInOut = k => k < 0.5 ? 2*k*k : 1 - Math.pow(-2*k + 2, 2) / 2;
    const easeOut = k => 1 - Math.pow(1 - k, 3);
    const easeOutBack = k => { const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

    function render(){
      if (__disposed) return;
      __renderRaf = requestAnimationFrame(render);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // sequence playback
      if(seq){
        const step = seq.steps[seq.i];
        seq.t += dt;
        const k = Math.min(1, seq.t / step.dur);
        const e = step.ease === 'back' ? easeOutBack(k) : step.ease === 'out' ? easeOut(k) : easeInOut(k);
        applyStep(seq.from, step.to, e);
        if(step.during) step.during(k);
        if(k >= 1){
          seq.i++; seq.t = 0; seq.from = snapshot();
          if(step.atEnd) step.atEnd();
          if(seq.i >= seq.steps.length){ seq = null; creature.busy = false; creature.mode = 'idle'; }
        }
      }

      // idle life: hop-in bounce is baked into sequences; here: breathing + blink
      const breathe = creature.busy ? 0 : Math.sin(t * 2.1) * 0.016;
      state.nextBlink -= dt;
      if(state.nextBlink <= 0){ state.blink = 0.14; state.nextBlink = 2.4 + Math.random() * 2.2; }
      if(state.blink > 0) state.blink -= dt;
      const eyeSY = state.blink > 0 ? 0.12 : (1 - creature.happy * 0.72) * (1 - creature.angry * 0.45);
      eyeL.scale.set(1, eyeSY, 1); eyeR.scale.set(1, eyeSY, 1);
      const cheekS = 1 + creature.happy * 0.25;
      cheekL.scale.set(cheekS, 0.72 * cheekS, 0.35); cheekR.scale.copy(cheekL.scale);

      if(state.walking) state.walkPhase += dt * 9;
      const walkBob = state.walking ? Math.abs(Math.cos(state.walkPhase)) * 3.4 : 0;
      const walkRock = state.walking ? Math.sin(state.walkPhase) * 0.045 : 0;
      if(footL && footR){
        footL.position.y = -50 + (state.walking ? Math.max(0, Math.sin(state.walkPhase)) * 7.5 : 0);
        footR.position.y = -50 + (state.walking ? Math.max(0, -Math.sin(state.walkPhase)) * 7.5 : 0);
      }
      if(browL && browR){
        browL.rotation.z = -0.08 - creature.angry * 0.5;
        browR.rotation.z = 0.08 + creature.angry * 0.5;
      }
      if(smileMesh) smileMesh.rotation.z = Math.PI - creature.angry * Math.PI;
      puff.position.set(state.x, state.y + state.hop + walkBob, 0);
      puff.rotation.z = state.rotZ + walkRock;
      puff.rotation.y = state.rotY;
      const sq = state.squash;
      puff.scale.x = 1 / Math.sqrt(sq); puff.scale.y = sq * (1 + breathe); puff.scale.z = 1 / Math.sqrt(sq);

      // stretchy arm: shoulder -> hand
      const shoulder = new THREE.Vector3(-40, 4, 30);
      puff.localToWorld(shoulder);
      const handV = new THREE.Vector3(state.hand.x, state.hand.y, 26);
      const dir = handV.clone().sub(shoulder);
      const len = Math.max(dir.length(), 0.001);
      armMesh.position.copy(shoulder);
      armMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      armMesh.scale.set(1, len, 1);
      handMesh.position.copy(handV);

      // DOM blob shadow follows
      const sh = document.getElementById('creatureShadow');
      const cxPx = sX(state.x);
      sh.style.left = (cxPx - 59) + 'px';
      const airK = 1 - Math.min(Math.abs(state.hop) / 60, 0.5);
      sh.style.transform = 'scale(' + (0.75 + airK * 0.25) + ',1)';
      sh.style.opacity = 0.55 + airK * 0.45;

      // lamp light eases toward the lamp state
      const target = isOn ? 1 : 0;
      state.lightLevel += (target - state.lightLevel) * Math.min(1, dt * 5);
      lampLight.intensity = state.lightLevel * 2.6;
      dirLight.intensity = 0.55 - state.lightLevel * 0.22;

      renderer.render(scene, camera);
    }
    render();

    /* choreography */
    const tipW = () => { const s = tipStage(); return { x: wX(s.x), y: wY(s.y) }; };
    const nub = () => ({ hx: HOME.x - 54, hy: HOME.y - 6 });

    creature.enter = function(){
      startSeq([
        { dur: 2.7, ease: 'inout', to: { x: HOME.x, hx: HOME.x - 54, hy: HOME.y - 6 },
          during: () => { state.walking = true; },
          atEnd: () => { state.walking = false; } },
        { dur: 0.16, ease: 'out', to: {}, during: () => { state.squash = 0.92; } },
        { dur: 0.3, ease: 'out', to: {}, during: k => { state.squash = 0.92 + 0.08 * k; } }
      ]);
    };

    creature.pullAndToggle = function(mood){
      if(creature.busy) return;
      mood = mood || 'happy';
      const tip = tipW();
      const steps = [];
      if(mood === 'angry'){
        // stand up straight, brows down, two angry stomps
        steps.push({ dur: 0.32, ease: 'out',
          to: { rotZ: 0, rotY: 0, x: HOME.x, y: HOME.y, happy: 0, angry: 1, hx: nub().hx, hy: nub().hy } });
        steps.push({ dur: 0.22, ease: 'out', to: {}, during: k => { state.hop = Math.sin(k * Math.PI) * 10; state.squash = 1 - Math.sin(k * Math.PI) * 0.08; } });
        steps.push({ dur: 0.22, ease: 'out', to: {}, during: k => { state.hop = Math.sin(k * Math.PI) * 10; state.squash = 1 - Math.sin(k * Math.PI) * 0.08; },
          atEnd: () => { state.hop = 0; state.squash = 1; } });
      }
      // lean toward the lamp and s t r e t c h the arm to the cord tip
      steps.push({ dur: mood === 'angry' ? 0.4 : 0.55, ease: 'inout',
        to: { rotZ: 0.17, rotY: -0.14, hx: tip.x, hy: tip.y, x: HOME.x - 8 },
        during: k => { state.squash = 1 + k * 0.07; },
        atEnd: () => { creatureGrip = true; } });
      // YANK down - the cord follows the hand
      steps.push({ dur: mood === 'angry' ? 0.28 : 0.36, ease: 'inout',
        to: { hx: tip.x, hy: tip.y - 37 },
        during: () => { setTipStage(sX(state.hand.x), sY(state.hand.y)); state.squash = 0.94; },
        atEnd: () => { creatureGrip = false; setLamp(true); } });
      // leaning onto the white card, happy again
      steps.push({ dur: 0.75, ease: 'back',
        to: { rotZ: -0.26, rotY: 0.08, x: HOME.x + 8, y: HOME.y - 7,
              hx: HOME.x + 6, hy: HOME.y - 30, happy: 1, angry: 0 },
        during: () => { state.squash = 1; } });
      startSeq(steps);
    };

    creature.mode = 'idle';
    creature.enter();
    const tryAuto = () => {
      if (__disposed || isOn) return;
      if(creature.busy){ setTimeout(tryAuto, 350); return; }
      creature.pullAndToggle();
    };
    setTimeout(tryAuto, 2400);
  }

  if(window.THREE){
    try { initGL(); }
    catch(e){ setTimeout(()=>setLamp(true), 700); }
  } else {
    // no 3D available (offline): keep the page usable
    setTimeout(()=>{ if(!isOn) setLamp(true); }, 700);
  }

  document.getElementById('lamp').addEventListener('click', e=>{
    if(e.target.closest('#pull')) return;
    userToggle();
  });
  document.getElementById('stage').addEventListener('click', e=>{
    if(e.target.closest('#pull') || e.target.closest('#lamp')) return;
    const r = document.getElementById('stage').getBoundingClientRect();
    if(e.clientX - r.left > 250 && creature.pullAndToggle) creature.pullAndToggle();
  });
  if(pullBtn) pullBtn.addEventListener('click', ()=>userToggle());

  /* ================= auth form (login / create one) ================= */
  let mode = 'login';
  const form = document.getElementById('authForm');
  const title = document.getElementById('formTitle');
  const sub = document.getElementById('formSub');
  const nameWrap = document.getElementById('nameWrap');
  const submitBtn = document.getElementById('submitBtn');
  const altLine = document.getElementById('altLine');
  const err = document.getElementById('formErr');
  const status = document.getElementById('formStatus');

  function bindSwitch(){
    document.getElementById('switchLink').addEventListener('click', ()=>setMode(mode === 'login' ? 'signup' : 'login'));
  }
  function setMode(m){
    mode = m; err.textContent = ''; status.textContent = '';
    if(m === 'signup'){
      title.innerHTML = 'Create your account.<br><span class="soft">Join BriefReady.</span>';
      sub.textContent = 'One account keeps your briefs together on every device.';
      nameWrap.classList.remove('hidden');
      submitBtn.textContent = 'Create account';
      altLine.innerHTML = 'Already have an account? <a id="switchLink">Log in</a>';
    } else {
      title.innerHTML = 'Welcome back.<br><span class="soft">Sign in to BriefReady.</span>';
      sub.textContent = 'Your saved briefs stay with your account.';
      nameWrap.classList.add('hidden');
      submitBtn.textContent = 'Log in';
      altLine.innerHTML = 'Don&rsquo;t have an account? <a id="switchLink">Create one</a>';
    }
    bindSwitch();
  }
  bindSwitch();

  form.addEventListener('submit', e=>{
    e.preventDefault(); err.textContent = ''; status.textContent = '';
    const email = document.getElementById('email').value.trim();
    const pass = document.getElementById('password').value;
    const name = document.getElementById('name').value.trim();
    if(mode === 'signup' && name.length < 2){ err.textContent = 'Please enter your name.'; return; }
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){ err.textContent = 'Please enter a valid email address.'; return; }
    if(pass.length < 8){ err.textContent = 'Password needs at least 8 characters.'; return; }
    /* Wired to the real BriefReady server auth, same as the old page. */
    submitBtn.disabled = true;
    status.textContent = mode === 'login' ? 'Signing you in…' : 'Creating your account…';
    fetch(mode === 'login' ? '/api/auth/login' : '/api/auth/signup', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mode === 'login' ? { email: email, password: pass } : { name: name, email: email, password: pass })
    }).then(function (res) {
      var type = res.headers.get('content-type') || '';
      if (type.indexOf('application/json') === -1) throw new Error('__noapi__');
      return res.json().then(function (data) {
        if (!res.ok) throw new Error(data.error || 'Something went wrong. Try again.');
        status.textContent = 'Done, opening your briefs…';
        window.location.href = '/history';
      });
    }).catch(function (e) {
      err.textContent = (e && e.message === '__noapi__')
        ? 'Accounts need the BriefReady server. The review page works without signing in.'
        : (e && e.message ? e.message : 'Something went wrong. Try again.');
      status.textContent = '';
      submitBtn.disabled = false;
    });
  });
})();

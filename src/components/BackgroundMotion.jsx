import React, { useEffect, useRef } from "react";

/* Interactive neuron background for the whole site, in BOTH themes.
 * The same idea as the starting loader's neuron field: nodes drift,
 * synapse lines join nearby nodes, neurons near the pointer fire
 * (swell, glow, send pulses along their synapses), a faint trail
 * follows the pointer, and nodes repel gently around the cursor.
 * Colours come from the active theme and stay in the site palette
 * (navy + blue, no red, no gradients): dark mode uses light blue
 * nodes on near-black, light mode uses deeper blue nodes on white
 * so the field is clearly visible there too. Light mode is no
 * longer a plain white sheet. Pointer events cover mouse and touch. */

const LINK = 130;

export default function BackgroundMotion({ pulseKey, theme }) {
  const ref = useRef(null);
  const burst = useRef(0);

  useEffect(() => { burst.current += 1; }, [pulseKey]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0, h = 0, dpr = 1, raf = 0, running = true, last = 0;
    let rings = [];
    let seenBurst = burst.current;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
    let nodes = [], pulses = [], links = [];
    let nodeCol = "#1f4ed8", lineCol = "#1f4ed8", glowCol = "31,78,216";

    function readTheme() {
      const dark = theme === "dark";
      nodeCol = dark ? "#93b0ff" : "#1f4ed8";
      lineCol = dark ? "#93b0ff" : "#1f4ed8";
      glowCol = dark ? "110,147,255" : "31,78,216";
    }

    function seed() {
      const count = Math.max(36, Math.min(95, Math.round((w * h) / 16000)));
      nodes = [];
      pulses = []; links = [];
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
          r: Math.random() * 1.6 + 1.0, act: 0, phase: Math.random() * Math.PI * 2
        });
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function draw(now) {
      if (!running) return;
      const dt = Math.max(0, Math.min(32, now - last || 16));
      last = now;
      ctx.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.35;
      pointer.y += (pointer.ty - pointer.y) * 0.35;
      const dark = theme === "dark";
      const nodeBase = dark ? 0.55 : 0.75;
      const lineBase = dark ? 0.16 : 0.22;

      for (let i = 0; i < nodes.length; i++) {
        const p = nodes[i];
        p.phase += 0.02;
        let excited = 0;
        if (pointer.active) {
          const dx = p.x - pointer.x, dy = p.y - pointer.y;
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d < 180) excited = 1 - d / 180;
          if (d < 130) {
            const f = (1 - d / 130) * 0.35;
            p.vx += (dx / d) * f; p.vy += (dy / d) * f;
          } else if (d < 220) {
            const af = (1 - (d - 130) / 90) * 0.012;
            p.vx -= (dx / d) * af; p.vy -= (dy / d) * af;
          }
        }
        if (Math.random() < 0.0006) excited = Math.max(excited, 0.6);
        if (excited > p.act) p.act += (excited - p.act) * 0.3;
        else p.act *= 0.978;
        p.x += p.vx; p.y += p.vy;
        p.vx *= 0.96; p.vy *= 0.96;
        p.vx += (Math.random() - 0.5) * 0.012;
        p.vy += (Math.random() - 0.5) * 0.012;
        if (p.x < -20) p.x = w + 20; else if (p.x > w + 20) p.x = -20;
        if (p.y < -20) p.y = h + 20; else if (p.y > h + 20) p.y = -20;
      }

      links = [];
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < LINK) links.push([i, j, d]);
        }
      }
      if (links.length) {
        for (let i = 0; i < nodes.length; i++) {
          if (nodes[i].act > 0.65 && pulses.length < 40 && Math.random() < 0.09) {
            const mine = links.filter((L) => L[0] === i || L[1] === i);
            if (mine.length) {
              const pick = mine[Math.floor(Math.random() * mine.length)];
              pulses.push({ from: pick[0] === i ? pick[0] : pick[1], to: pick[0] === i ? pick[1] : pick[0], t: 0, speed: 0.018 + Math.random() * 0.02 });
            }
          }
        }
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].t += pulses[i].speed;
        if (pulses[i].t >= 1) {
          const target = nodes[pulses[i].to];
          if (target) target.act = Math.min(1, target.act + 0.6);
          pulses.splice(i, 1);
        }
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < links.length; i++) {
        const L = links[i];
        const a = nodes[L[0]], b = nodes[L[1]];
        const heat = (a.act + b.act) / 2;
        const al = (1 - L[2] / LINK) * (lineBase + 0.45 * heat);
        ctx.strokeStyle = "rgba(" + glowCol + "," + al + ")";
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }
      if (pointer.active) {
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          const cd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (cd < 160) {
            ctx.strokeStyle = "rgba(" + glowCol + "," + ((1 - cd / 160) * 0.35) + ")";
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
          }
        }
      }
      for (let i = 0; i < pulses.length; i++) {
        const pu = pulses[i];
        const pa = nodes[pu.from], pb = nodes[pu.to];
        if (!pa || !pb) continue;
        const px = pa.x + (pb.x - pa.x) * pu.t;
        const py = pa.y + (pb.y - pa.y) * pu.t;
        const glow = Math.sin(Math.PI * pu.t);
        ctx.beginPath(); ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(" + glowCol + "," + (0.5 + 0.5 * glow) + ")";
        ctx.fill();
      }
      rings = rings.filter((ring) => ring.r < ring.max);
      rings.forEach((ring) => {
        ring.r += 6.5 * (dt / 16);
        ring.power *= 0.982;
        ctx.globalAlpha = Math.max(0, 0.3 * (1 - ring.r / ring.max));
        ctx.strokeStyle = lineCol;
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.arc(ring.x, ring.y, Math.max(0, ring.r), 0, Math.PI * 2); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      for (let k = 0; k < nodes.length; k++) {
        const p = nodes[k];
        const breathe = 0.5 + 0.5 * Math.sin(p.phase);
        if (p.act > 0.12) {
          const hr = p.r * (4 + 7 * p.act) + 4;
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, hr);
          g.addColorStop(0, "rgba(" + glowCol + "," + (0.08 + 0.3 * p.act) + ")");
          g.addColorStop(1, "rgba(" + glowCol + ",0)");
          ctx.fillStyle = g;
          ctx.fillRect(p.x - hr, p.y - hr, hr * 2, hr * 2);
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (1 + 0.85 * p.act), 0, Math.PI * 2);
        ctx.fillStyle = p.act > 0.3
          ? "rgba(" + glowCol + "," + (0.8 + 0.2 * p.act) + ")"
          : nodeCol;
        ctx.globalAlpha = p.act > 0.3 ? 1 : nodeBase * (0.7 + 0.3 * breathe);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      if (!reduced) raf = requestAnimationFrame(draw);
    }

    function onMove(e) {
      const r = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.ty = e.clientY - r.top;
      if (!pointer.active) { pointer.x = pointer.tx; pointer.y = pointer.ty; }
      pointer.active = true;
    }
    function onLeave() { pointer.active = false; pointer.x = -9999; pointer.y = -9999; }
    function onTap(e) {
      const r = canvas.getBoundingClientRect();
      rings.push({ x: e.clientX - r.left, y: e.clientY - r.top, r: 0, max: 260, power: 3 });
      if (rings.length > 5) rings.shift();
    }
    function onVisibility() {
      running = !document.hidden;
      if (running && !reduced) { last = performance.now(); raf = requestAnimationFrame(draw); }
      else cancelAnimationFrame(raf);
    }
    function onResize() { resize(); if (reduced) draw(performance.now()); }

    readTheme();
    resize();
    if (reduced) draw(performance.now());
    else raf = requestAnimationFrame(draw);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onTap, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    document.addEventListener("pointerleave", onLeave);

    const burstTimer = setInterval(() => {
      if (burst.current !== seenBurst) {
        seenBurst = burst.current;
        rings.push({ x: w / 2, y: h * 0.4, r: 0, max: 340, power: 1.8 });
      }
    }, 300);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(burstTimer);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onTap);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [theme]);

  return <canvas ref={ref} className="bg-motion" aria-hidden="true" />;
}

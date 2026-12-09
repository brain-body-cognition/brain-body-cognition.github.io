(function () {
  const canvas = document.getElementById("bridge-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let physState = "rest";
  let sighTriggerT = -100;
  let simTime = 14.2;
  let lastTs = performance.now();
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("[data-state]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      physState = btn.dataset.state;
      if (physState === "sigh") sighTriggerT = simTime;
      document.querySelectorAll("[data-state]").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
    });
  });

  function sample(t) {
    const period = physState === "load" ? 3.25 : physState === "sigh" ? 4.55 : 4.28;
    const sigh = physState === "sigh" ? Math.exp(-Math.pow((((t - sighTriggerT) % 13) + 13) % 13 - 2.0, 2) / 1.25) : 0;
    const amp = (physState === "load" ? 0.78 : 1.0) * (1 + 0.85 * sigh);
    const phi = (((t % period) + period) % period) / period;

    let vol = 0;
    if (phi < 0.38) vol = 0.5 * (1 - Math.cos(Math.PI * (phi / 0.38)));
    else if (phi < 0.90) vol = 0.5 * (1 + Math.cos(Math.PI * ((phi - 0.38) / 0.52)));
    vol *= amp;

    let co2 = 0.03;
    if (phi >= 0.40 && phi < 0.90) {
      const s = (phi - 0.40) / 0.50;
      const rise = 1 / (1 + Math.exp(-(s - 0.08) * 34));
      const fall = 1 / (1 + Math.exp((s - 0.93) * 38));
      co2 = (0.80 + 0.16 * s) * rise * fall * (1 - 0.12 * sigh);
    }

    const env = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(2 * Math.PI * (phi - 0.18)), 2) * Math.min(1.45, amp);
    const osc = Math.sin(2 * Math.PI * t * 3.1) * env;
    return { vol: vol, co2: co2, osc: osc };
  }

  function drawWave(W, H, x0, x1, cy, ampPx, color, fn, lineWidth) {
    const grad = ctx.createLinearGradient(x0, 0, x1, 0);
    grad.addColorStop(0.0, "rgba(255,255,255,0)");
    grad.addColorStop(0.10, color);
    grad.addColorStop(0.90, color);
    grad.addColorStop(1.0, "rgba(255,255,255,0)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    const N = 260;
    const winSec = 14.5;
    for (let i = 0; i <= N; i++) {
      const frac = i / N;
      const x = x0 + frac * (x1 - x0);
      const y = cy - fn(sample(simTime - (1 - frac) * winSec)) * ampPx;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    if (!reduceMotion) simTime += dt;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      const cw = Math.round(rect.width * dpr);
      const ch = Math.round(rect.height * dpr);
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, rect.width, rect.height);
      const W = rect.width, H = rect.height;
      drawWave(W, H, W * 0.25, W * 0.72, H * 0.425, H * 0.044, "#1d4ed8", function (s) { return s.vol - 0.45; }, 2.2);
      drawWave(W, H, W * 0.19, W * 0.68, H * 0.525, H * 0.048, "#007a70", function (s) { return s.co2 - 0.45; }, 2.1);
      drawWave(W, H, W * 0.15, W * 0.65, H * 0.615, H * 0.040, "#c84b31", function (s) { return s.osc; }, 1.85);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

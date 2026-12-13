// O crachá: cai do alto preso num cordão, balança quando é arrastado e vira com um clique.
// Física simples de corda (Verlet): o cordão é uma fila de pontos, e o crachá é o último ponto, mais pesado.
(function () {
  const stage = document.getElementById("stage");
  const badge = document.getElementById("badge");
  if (!stage || !badge) return;

  const path = document.getElementById("strapPath");
  const svg = document.getElementById("strap");
  const front = document.getElementById("badgeFront");
  const back = document.getElementById("badgeBack");
  const flipBtn = document.getElementById("flipBtn");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SEGMENTS = 14;
  const GRAVITY = 0.55;
  const DAMPING = 0.985;
  const ITERATIONS = 18;

  let W, H, anchor, segLen, pts, bw, bh;
  let angle = 0, angVel = 0;
  let drag = null;
  let flipped = false;

  function measure() {
    const r = stage.getBoundingClientRect();
    W = r.width;
    H = r.height;
    bw = badge.offsetWidth;
    bh = badge.offsetHeight;
    anchor = { x: W * 0.5, y: -30 };
    const ropeLen = Math.max(140, Math.min(H * 0.34, H - bh - 110));
    segLen = ropeLen / SEGMENTS;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  }

  function init(fromAbove) {
    measure();
    pts = [];
    for (let i = 0; i <= SEGMENTS; i++) {
      // começa esticado para cima e um pouco de lado: o crachá cai e balança
      const x = anchor.x + (fromAbove ? i * segLen * 0.55 : 0);
      const y = fromAbove ? anchor.y - i * segLen * 0.85 : anchor.y + i * segLen;
      pts.push({ x, y, px: x, py: y, inv: i === 0 ? 0 : i === SEGMENTS ? 0.25 : 1 });
    }
  }

  function step() {
    for (const p of pts) {
      if (p.inv === 0) continue;
      if (drag && p === pts[SEGMENTS]) continue;
      const vx = (p.x - p.px) * DAMPING;
      const vy = (p.y - p.py) * DAMPING;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + GRAVITY;
    }
    for (let k = 0; k < ITERATIONS; k++) {
      for (let i = 0; i < SEGMENTS; i++) {
        const a = pts[i], b = pts[i + 1];
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.0001;
        const diff = (d - segLen) / d;
        const ia = a.inv, ib = drag && i + 1 === SEGMENTS ? 0 : b.inv;
        const sum = ia + ib;
        if (!sum) continue;
        a.x += dx * diff * (ia / sum);
        a.y += dy * diff * (ia / sum);
        b.x -= dx * diff * (ib / sum);
        b.y -= dy * diff * (ib / sum);
      }
    }
    // não deixa o crachá sair do palco
    const end = pts[SEGMENTS];
    end.x = Math.max(bw * 0.5, Math.min(W - bw * 0.5, end.x));
    end.y = Math.min(H - bh - 10, end.y);

    // o crachá acompanha a direção do cordão, com um pouco de atraso
    const prev = pts[SEGMENTS - 2];
    const target = -Math.atan2(end.x - prev.x, end.y - prev.y);
    angVel += (target - angle) * 0.12;
    angVel *= 0.82;
    angle += angVel;
  }

  function render() {
    const end = pts[SEGMENTS];
    badge.style.transform = `translate(${end.x - bw / 2}px, ${end.y}px) rotate(${angle}rad)`;
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < SEGMENTS; i++) {
      const mx = (pts[i].x + pts[i + 1].x) / 2;
      const my = (pts[i].y + pts[i + 1].y) / 2;
      d += ` Q ${pts[i].x} ${pts[i].y} ${mx} ${my}`;
    }
    d += ` L ${end.x} ${end.y + 4}`;
    path.setAttribute("d", d);
  }

  let last = 0, acc = 0;
  function loop(t) {
    const dt = Math.min(50, t - (last || t));
    last = t;
    acc += dt;
    while (acc >= 16.67) {
      step();
      acc -= 16.67;
    }
    render();
    requestAnimationFrame(loop);
  }

  function setFlipped(v) {
    flipped = v;
    badge.classList.toggle("flipped", v);
    front.inert = v;
    back.inert = !v;
    flipBtn.setAttribute("aria-pressed", String(v));
    flipBtn.textContent = v ? flipBtn.dataset.back : flipBtn.dataset.front;
  }

  function local(e) {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  badge.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a")) return;
    const p = local(e);
    const end = pts[SEGMENTS];
    drag = { ox: p.x - end.x, oy: p.y - end.y, sx: p.x, sy: p.y, moved: false };
    badge.setPointerCapture(e.pointerId);
    badge.classList.add("dragging");
  });

  badge.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const p = local(e);
    if (Math.hypot(p.x - drag.sx, p.y - drag.sy) > 6) drag.moved = true;
    const end = pts[SEGMENTS];
    end.px = end.x;
    end.py = end.y;
    // o cordão estica só um pouco além do tamanho dele
    let tx = p.x - drag.ox, ty = p.y - drag.oy;
    const dx = tx - anchor.x, dy = ty - anchor.y;
    const max = segLen * SEGMENTS * 1.12;
    const d = Math.hypot(dx, dy);
    if (d > max) {
      tx = anchor.x + (dx / d) * max;
      ty = anchor.y + (dy / d) * max;
    }
    end.x = tx;
    end.y = ty;
  });

  function release(e) {
    if (!drag) return;
    const wasClick = !drag.moved;
    drag = null;
    badge.classList.remove("dragging");
    if (e.type === "pointerup" && wasClick) setFlipped(!flipped);
  }
  badge.addEventListener("pointerup", release);
  badge.addEventListener("pointercancel", release);

  flipBtn.addEventListener("click", () => {
    setFlipped(!flipped);
    // um empurrãozinho para o crachá balançar quando vira pelo botão
    if (!reduce) pts[SEGMENTS].px -= 6;
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => init(false), 150);
  });

  setFlipped(false);
  if (reduce) {
    init(false);
    for (let i = 0; i < 400; i++) step();
    render();
    window.addEventListener("resize", () => setTimeout(render, 200));
    // sem animação: arrastar ainda funciona, mas sem o loop contínuo só atualiza ao mover
    badge.addEventListener("pointermove", () => { for (let i = 0; i < 4; i++) step(); render(); });
    badge.addEventListener("pointerup", () => { for (let i = 0; i < 400; i++) step(); render(); });
  } else {
    init(true);
    requestAnimationFrame(loop);
  }
})();

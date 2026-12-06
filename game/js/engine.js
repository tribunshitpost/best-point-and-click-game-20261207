// engine.js — click-to-walk movement, hotspot hit-testing, hover labels.
// Rara walks to the hotspot first; the action only runs when she arrives,
// so every click answers at once with movement, never with a wait.
export function pointInRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function hotspotAt(hotspots, x, y) {
  for (let i = hotspots.length - 1; i >= 0; i--) {
    if (pointInRect(x, y, hotspots[i])) return hotspots[i];
  }
  return null;
}

// Begin walking toward a floor position; onArrive runs when Rara gets there.
export function walkTo(state, floorX, onArrive) {
  const rara = state.rara;
  rara.targetX = Math.max(60, Math.min(1220, floorX));
  rara.dir = rara.targetX >= rara.x ? 1 : -1;
  rara.walking = true;
  rara.onArrive = onArrive || null;
}

// Advance the walk. dt is seconds since the last frame.
export function updateWalk(state, dt) {
  const rara = state.rara;
  if (!rara.walking || rara.targetX === null) return;
  const speed = 260;
  const dx = rara.targetX - rara.x;
  const step = speed * dt;
  if (Math.abs(dx) <= step) {
    rara.x = rara.targetX;
    rara.targetX = null;
    rara.walking = false;
    rara.bob = 0;
    if (rara.onArrive) { const f = rara.onArrive; rara.onArrive = null; f(); }
    return;
  }
  rara.x += Math.sign(dx) * step;
  rara.dir = Math.sign(dx);
  rara.bob += dt * 14;
}

export function canvasPos(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height),
  };
}

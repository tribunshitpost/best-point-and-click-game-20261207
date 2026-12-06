// main.js — boot, game loop, input wiring, and the night's state machine
// (title -> play -> ending). All game state lives in one object, S.
import { createAudio } from './audio.js';
import { createDialogue } from './dialogue.js';
import { createInventory } from './inventory.js';
import { createArt } from './art.js';
import { getHotspots, ghostName, sceneName } from './scenes.js';
import { handleHotspot, combineItems, currentOrder } from './story.js';
import { hotspotAt, walkTo, updateWalk, canvasPos } from './engine.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx2d = canvas.getContext('2d');
const hoverLabel = document.getElementById('hover-label');
const progressEl = document.getElementById('progress');
const toastEl = document.getElementById('toast');

const audio = createAudio();
const dialogue = createDialogue();
const art = createArt();

const S = {
  screen: 'title',           // title | play | ending
  scene: 'stall',
  guest: 0,                  // 0 Darma, 1 Lastri, 2 Dimas, 3 done
  served: 0,
  flags: {
    stoveOn: false, kettleBoiled: false, photoMoved: false,
    boxOpen: false, radioTuned: false, mistakes: [], oyenPurr: false,
  },
  inventory: [
    { id: 'kopi', name: 'Kopi Tubruk', icon: '☕', desc: 'Toples kopi tubruk warung. Harumnya pekat.' },
    { id: 'korek', name: 'Korek Api', icon: '🔥', desc: 'Korek kayu. Sekali gesek, api menyala.' },
  ],
  selected: null,
  rara: { x: 640, y: 472, targetX: null, walking: false, dir: 1, bob: 0, onArrive: null },
  hover: null,
  time: 0,
  rain: [],
  endingFade: 1,
  onInventoryClick: null,
};

for (let i = 0; i < 90; i++) {
  S.rain.push({ x: Math.random() * 1280, y: Math.random() * 720, v: 260 + Math.random() * 160 });
}

const inventory = createInventory(S);

const gameCtx = {
  S, dialogue, inventory, audio,
  goEnding,
  updateProgress,
  toast: showToast,
};

S.onInventoryClick = (id) => {
  audio.ensure();
  if (S.selected && S.selected !== id) {
    const first = S.selected;
    S.selected = null;
    inventory.render();
    combineItems(gameCtx, first, id);
    return;
  }
  S.selected = S.selected === id ? null : id;
  inventory.render();
  if (S.selected) {
    const it = inventory.get(id);
    showToast(it.name + ' dipilih — klik tempat untuk memakainya');
  }
};

function showToast(text, ms) {
  toastEl.textContent = text;
  toastEl.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.add('hidden'), ms || 2600);
}

function updateProgress() {
  const phase = S.guest >= 3 ? 'Fajar' : ['Tengah Malam', 'Menjelang Subuh', 'Hampir Fajar'][S.guest];
  progressEl.textContent = 'Tamu ' + S.served + '/3 · ' + phase + ' · ' + sceneName(S.scene);
}

function goEnding() {
  S.scene = 'rooftop';
  S.screen = 'ending';
  S.endingFade = 1;
  S.rara.x = 300;
  updateProgress();
  setTimeout(() => {
    document.getElementById('ending-text').textContent =
      'Tiga hantu pergi dengan tenang. Oyen mendengkur di pangkuanmu. Warung Senja tutup sampai tengah malam berikutnya. — Terima kasih, Rara.';
    document.getElementById('ending-screen').classList.remove('hidden');
  }, 2600);
}

function resetGame() {
  S.screen = 'play';
  S.scene = 'stall';
  S.guest = 0;
  S.served = 0;
  S.flags = { stoveOn: false, kettleBoiled: false, photoMoved: false, boxOpen: false, radioTuned: false, mistakes: [], oyenPurr: false };
  S.inventory = [
    { id: 'kopi', name: 'Kopi Tubruk', icon: '☕', desc: 'Toples kopi tubruk warung. Harumnya pekat.' },
    { id: 'korek', name: 'Korek Api', icon: '🔥', desc: 'Korek kayu. Sekali gesek, api menyala.' },
  ];
  S.selected = null;
  S.rara = { x: 640, y: 472, targetX: null, walking: false, dir: 1, bob: 0, onArrive: null };
  S.endingFade = 1;
  inventory.render();
  updateProgress();
  dialogue.say([
    { speaker: 'Rara', text: 'Tengah malam. Lampu warung menyala, hujan gerimis. Tamu pertama pasti segera datang…' },
    { speaker: 'Oyen', text: 'Oyen naik ke konter dan duduk manis. Dia tahu malam ini akan panjang.' },
  ], () => {
    dialogue.sayOne(ghostName(0), '“Permisi… masih buka? Aku Pak Darma. Kopi pahit, seperti dulu, waktu becakku masih jalan.”');
  });
}

// ---- input ----
canvas.addEventListener('click', (ev) => {
  if (S.screen !== 'play') return;
  audio.ensure();
  if (dialogue.isOpen()) return; // dialogue box handles its own clicks
  const p = canvasPos(canvas, ev.clientX, ev.clientY);
  const hotspots = getHotspots(S);
  const h = hotspotAt(hotspots, p.x, p.y);
  if (!h) {
    walkTo(S, p.x, null);
    S.selected = null;
    inventory.render();
    return;
  }
  const used = S.selected;
  S.selected = null;
  inventory.render();
  walkTo(S, h.walkX, () => handleHotspot(gameCtx, h.id, used));
});

canvas.addEventListener('mousemove', (ev) => {
  if (S.screen !== 'play') { hoverLabel.style.display = 'none'; return; }
  const p = canvasPos(canvas, ev.clientX, ev.clientY);
  const hotspots = getHotspots(S);
  const h = hotspotAt(hotspots, p.x, p.y);
  hotspots.forEach((hs) => { hs.hovered = hs === h; });
  S.hover = h;
  if (h) {
    hoverLabel.textContent = h.label + (S.selected ? ' — pakai ' + (inventory.get(S.selected) || {}).name : '');
    hoverLabel.style.display = 'block';
    hoverLabel.style.left = (p.x + 16) + 'px';
    hoverLabel.style.top = (p.y + 14) + 'px';
    canvas.style.cursor = 'pointer';
  } else {
    hoverLabel.style.display = 'none';
    canvas.style.cursor = S.selected ? 'crosshair' : 'pointer';
  }
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') dialogue.close();
  if (ev.key === 'm' || ev.key === 'M') toggleMute();
  if (ev.key === 'h' || ev.key === 'H') listHotspots();
});

function toggleMute() {
  const m = audio.toggleMute();
  document.getElementById('btn-mute').classList.toggle('muted', m);
  showToast(m ? 'Suara dimatikan' : 'Suara dinyalakan');
}

function listHotspots() {
  const names = getHotspots(S).map((h) => h.label).join(' · ');
  showToast('Tempat di sini: ' + names, 5000);
}

document.getElementById('btn-mute').addEventListener('click', toggleMute);
document.getElementById('btn-help').addEventListener('click', listHotspots);

document.getElementById('btn-start').addEventListener('click', () => {
  audio.ensure();
  document.getElementById('title-screen').classList.add('hidden');
  resetGame();
});

document.getElementById('btn-how').addEventListener('click', () => {
  document.getElementById('howto').classList.toggle('hidden');
});

document.getElementById('btn-again').addEventListener('click', () => {
  document.getElementById('ending-screen').classList.add('hidden');
  resetGame();
});

// ---- loop ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  S.time += dt;
  for (const d of S.rain) {
    d.y += d.v * dt;
    d.x -= 40 * dt;
    if (d.y > 720) { d.y = -16; d.x = Math.random() * 1280; }
  }
  if (S.screen === 'ending' && S.endingFade > 0.55) S.endingFade -= dt * 0.12;
  if (S.screen !== 'title') updateWalk(S, dt);
  const hotspots = S.screen === 'play' ? getHotspots(S) : [];
  art.draw(ctx2d, S, hotspots);
  requestAnimationFrame(frame);
}

inventory.render();
updateProgress();

// Screenshot staging (?shot=1..4) runs instead of the title screen.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(gameCtx, S, inventory, dialogue, shot);
}
requestAnimationFrame(frame);
export { S, gameCtx };

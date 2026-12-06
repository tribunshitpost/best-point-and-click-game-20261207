// scenes.js — the three scenes and their hotspots. Each hotspot is a
// rectangle on the canvas with a label, an icon (drawn as a glow marker),
// a floor position Rara walks to, and an action id story.js understands.
export function getHotspots(S) {
  if (S.scene === 'stall') return stallHotspots(S);
  if (S.scene === 'kitchen') return kitchenHotspots(S);
  return [];
}

function stallHotspots(S) {
  const list = [
    { id: 'stove',   x: 210, y: 400, w: 130, h: 70,  label: 'Kompor — nyalakan dengan korek', icon: '🔥', walkX: 275 },
    { id: 'kettle',  x: 232, y: 352, w: 90,  h: 60,  label: 'Ketel kuningan — air panas', icon: '♨', walkX: 275 },
    { id: 'coffee',  x: 376, y: 408, w: 130, h: 62,  label: 'Toples kopi tubruk', icon: '☕', walkX: 440 },
    { id: 'radio',   x: 896, y: 380, w: 140, h: 92,  label: 'Radio tua — putar lagu', icon: '♪', walkX: 960 },
    { id: 'menu',    x: 560, y: 190, w: 210, h: 130, label: 'Papan menu malam ini', icon: '≡', walkX: 640 },
    { id: 'door',    x: 1100, y: 240, w: 86,  h: 230, label: 'Pintu ke dapur', icon: '→', walkX: 1100 },
    { id: 'drawer',  x: 1076, y: 464, w: 58,  h: 30,  label: 'Laci konter', icon: '▣', walkX: 1080 },
    { id: 'oyen',    x: 520, y: 420, w: 90,  h: 56,  label: 'Oyen — si kucing oranye', icon: '🐱', walkX: 560 },
  ];
  if (S.guest < 3) {
    list.push({ id: 'ghost', x: 740, y: 300, w: 120, h: 175, label: ghostName(S.guest) + ' — tamu malam ini', icon: '👻', walkX: 700, hot: true });
  }
  return list;
}

function kitchenHotspots(S) {
  const list = [
    { id: 'shelves', x: 180, y: 180, w: 420, h: 200, label: 'Rak bahan — gula, jahe, susu, pandan', icon: '▤', walkX: 390 },
    { id: 'photo',   x: 752, y: 162, w: 132, h: 146, label: S.flags.photoMoved ? 'Foto lama — sudah digeser' : 'Foto lama di dinding', icon: '🖼', walkX: 810 },
    { id: 'box',     x: 700, y: 390, w: 150, h: 85,  label: S.flags.boxOpen ? 'Kotak terbuka — gula aren' : 'Kotak terkunci', icon: '▣', walkX: 775 },
    { id: 'backdoor', x: 1100, y: 240, w: 86, h: 230, label: 'Kembali ke warung', icon: '←', walkX: 1100 },
    { id: 'oyen',    x: 940, y: 420, w: 90,  h: 56,  label: 'Oyen — ikut ke dapur juga', icon: '🐱', walkX: 960 },
  ];
  return list;
}

export function ghostName(i) {
  return ['Pak Darma', 'Bu Lastri', 'Dimas'][i] || 'Hantu';
}

export function sceneName(s) {
  return { stall: 'Warung Senja', kitchen: 'Dapur Belakang', rooftop: 'Ujung Gang — Fajar' }[s] || s;
}

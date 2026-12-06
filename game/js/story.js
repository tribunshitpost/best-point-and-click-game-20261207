// story.js — the night's puzzle chain, the ghosts' orders, and the NPCs'
// memory. Every wrong serve is remembered and quoted back; nothing dead-ends.
import { ghostName } from './scenes.js';

const ORDERS = [
  { guest: 0, need: 'kopiPanas', needName: 'Kopi Tubruk panas',
    order: '“Kopi pahit. Seperti dulu, waktu becakku masih jalan.”' },
  { guest: 1, need: 'kopiManis', needName: 'Kopi Gula Aren',
    order: '“Yang manis, Nak. Manis seperti jamu jualanku dulu.”' },
  { guest: 2, need: 'kopiSusu', needName: 'Kopi Susu',
    order: '“Kopi susu, seperti yang Ibu buat. Dan putar lagunya… aku rindu senandung itu.”' },
];

export function currentOrder(S) {
  return ORDERS[S.guest] || null;
}

// Called when Rara arrives at a hotspot (or uses an item on it).
export function handleHotspot(ctx, hotspotId, usedItem) {
  const { S, dialogue, inventory, audio } = ctx;
  const say = (lines, done) => dialogue.say(lines, done);

  // ---- using an inventory item on a hotspot ----
  if (usedItem) {
    if (hotspotId === 'stove' && usedItem === 'korek') return lightStove(ctx);
    if (hotspotId === 'kettle' && usedItem === 'kopi') return brewCoffee(ctx);
    if (hotspotId === 'box' && usedItem === 'kunci') return openBox(ctx);
    if (hotspotId === 'ghost') return serveGhost(ctx, usedItem);
    if (hotspotId === 'oyen') return oyenReject(ctx, usedItem);
    return sayOne(ctx, 'Rara', usedItemName(ctx, usedItem) + ' tidak cocok dipakai di situ.');
  }

  switch (hotspotId) {
    case 'stove':
      if (S.flags.stoveOn) return sayOne(ctx, 'Rara', 'Kompor sudah menyala. Apinya biru, tenang.');
      return sayOne(ctx, 'Rara', 'Kompornya dingin. Butuh api — korek ada di tasku.');
    case 'kettle':
      if (!S.flags.stoveOn) return sayOne(ctx, 'Rara', 'Air di ketel masih dingin. Nyalakan dulu kompornya.');
      if (S.flags.kettleBoiled) return sayOne(ctx, 'Rara', 'Ketel sudah mendidih, uapnya mengepul. Tinggal diseduh.');
      return boilKettle(ctx);
    case 'coffee':
      return sayOne(ctx, 'Rara', 'Toples kopi tubruk. Kalau ketel sudah mendidih, seduh di sini — klik Kopi Tubruk di tas, lalu ketelnya.');
    case 'radio':
      return tuneRadio(ctx);
    case 'menu':
      return sayOne(ctx, 'Rara', 'Menu malam ini: Kopi Tubruk yang pahit, Kopi Gula Aren yang manis, Kopi Susu yang rindu. Tiga rasa, tiga hantu.');
    case 'door':
      return goScene(ctx, 'kitchen');
    case 'backdoor':
      return goScene(ctx, 'stall');
    case 'drawer':
      return sayOne(ctx, 'Rara', 'Laci konter — isinya sendok, korek cadangan, dan struk-struk lama. Korekku sudah di tas.');
    case 'photo':
      return movePhoto(ctx);
    case 'box':
      if (S.flags.boxOpen) return takeSugar(ctx);
      return sayOne(ctx, 'Rara', 'Kotak kayu terkunci. Kuncinya pasti di dekat sini… mungkin di balik sesuatu.');
    case 'shelves':
      return takeMilk(ctx);
    case 'oyen':
      return oyenTalk(ctx);
    case 'ghost':
      return talkToGhost(ctx);
    default:
      return null;
  }
}

function sayOne(ctx, speaker, text, done) {
  ctx.dialogue.sayOne(speaker, text, done);
}

function usedItemName(ctx, id) {
  const it = ctx.inventory.get(id);
  return it ? it.name : id;
}

function lightStove(ctx) {
  const { S, dialogue, audio } = ctx;
  if (S.flags.stoveOn) { sayOne(ctx, 'Rara', 'Kompor sudah menyala.'); return; }
  S.flags.stoveOn = true;
  audio.pour();
  dialogue.say([
    { speaker: 'Rara', text: 'Gesek korek… api menyala. Kompor mendesis pelan.' },
    { speaker: 'Oyen', text: 'Meong. (Artinya: hati-hati, kumismu hampir kena api.)' },
  ]);
}

function boilKettle(ctx) {
  const { S, dialogue, audio } = ctx;
  S.flags.kettleBoiled = true;
  audio.whistle();
  dialogue.say([
    { speaker: 'Rara', text: 'Ketel mendidih! Siulannya nyaring sampai ke ujung gang.' },
    { speaker: 'Oyen', text: 'Oyen mengangkat telinga. Air panas berarti kopi sebentar lagi.' },
  ]);
}

function brewCoffee(ctx) {
  const { S, dialogue, inventory, audio } = ctx;
  if (!S.flags.stoveOn) { sayOne(ctx, 'Rara', 'Ketelnya dingin. Nyalakan dulu kompornya dengan korek.'); return; }
  if (!S.flags.kettleBoiled) {
    sayOne(ctx, 'Rara', 'Airnya belum mendidih. Tunggu ketel bersiul dulu — klik ketelnya.');
    return;
  }
  if (inventory.has('kopiPanas')) { sayOne(ctx, 'Rara', 'Sudah ada secangkir kopi panas di tas. Sajikan dulu.'); return; }
  inventory.add('kopiPanas');
  audio.pour();
  audio.clink();
  dialogue.say([
    { speaker: 'Rara', text: 'Tuang air panas ke kopi tubruk… ampasnya berputar, harumnya naik.' },
    { speaker: 'Oyen', text: 'Oyen mencium-cium uapnya. Kopi tubruk yang benar.' },
  ]);
}

function movePhoto(ctx) {
  const { S, dialogue, inventory } = ctx;
  if (S.flags.photoMoved) {
    if (!inventory.has('kunci')) {
      inventory.add('kunci');
      dialogue.say([
        { speaker: 'Rara', text: 'Di balik foto ada kunci kuningan kecil. Ini pasti kunci kotaknya.' },
      ]);
    } else {
      sayOne(ctx, 'Rara', 'Foto lama Warung Senja, 1987. Di baliknya dulu ada kunci — sudah kuambil.');
    }
    return;
  }
  S.flags.photoMoved = true;
  dialogue.say([
    { speaker: 'Rara', text: 'Foto lama ini… digeser sedikit. Ada sesuatu di baliknya — kunci kuningan!' },
    { speaker: 'Oyen', text: 'Oyen menatap foto itu. Dia ingat wajah-wajah di dalamnya.' },
  ]);
}

function openBox(ctx) {
  const { S, dialogue, inventory, audio } = ctx;
  if (S.flags.boxOpen) { takeSugar(ctx); return; }
  S.flags.boxOpen = true;
  inventory.remove('kunci');
  audio.clink();
  dialogue.say([
    { speaker: 'Rara', text: 'Klik! Kotak terbuka. Di dalamnya: gula aren, masih terbungkus daun.' },
    { speaker: 'Oyen', text: 'Oyen mengendus gula aren itu. Manis. Seperti dulu.' },
  ]);
}

function takeSugar(ctx) {
  const { inventory, dialogue } = ctx;
  if (inventory.has('gula')) { sayOne(ctx, 'Rara', 'Gula aren sudah di tasku.'); return; }
  inventory.add('gula');
  dialogue.sayOne('Rara', 'Gula aren masuk tas. Bu Lastri pasti senang.');
}

function takeMilk(ctx) {
  const { S, inventory, dialogue } = ctx;
  if (S.guest < 2) {
    sayOne(ctx, 'Rara', 'Rak bahan: gula aren, jahe, susu kental, pandan. Belum ada yang pesan pakai ini… kecuali nanti.');
    return;
  }
  if (inventory.has('susu')) { sayOne(ctx, 'Rara', 'Susu kental sudah di tasku.'); return; }
  inventory.add('susu');
  dialogue.say([
    { speaker: 'Rara', text: 'Susu kental manis. Dimas kecil dulu minum ini tiap pulang mengamen.' },
    { speaker: 'Oyen', text: 'Oyen menjilat bibirnya. Susu itu bukan untuk kucing.' },
  ]);
}

function tuneRadio(ctx) {
  const { S, dialogue, audio } = ctx;
  if (S.flags.radioTuned) {
    sayOne(ctx, 'Radio', '♪ Keroncong senja mengalun pelan… Dimas tersenyum dari kursinya. ♪');
    return;
  }
  dialogue.say([{
    speaker: 'Radio Tua',
    text: 'Jarumnya berderak di antara stasiun. Suara apa yang Dimas rindukan?',
    choices: [
      { label: '♪ Keroncong Senja — senandung lama', onPick: () => {
        S.flags.radioTuned = true;
        audio.clink();
        dialogue.say([
          { speaker: 'Radio', text: '♪ Keroncong senja mengalun… petikan gitarnya persis seperti dulu. ♪' },
          { speaker: 'Dimas', text: 'Itu dia… lagu itu. Ibu selalu menyenandungkannya sambil menyeduh kopi.' },
        ]);
      } },
      { label: '♪ Dangdut koplo — yang ramai', onPick: () => {
        S.flags.mistakes.push('lagu koplo');
        dialogue.say([
          { speaker: 'Dimas', text: 'Bukan yang ini… yang ini terlalu ramai untuk kenangan.' },
          { speaker: 'Oyen', text: 'Oyen menutup telinga dengan cakarnya. Salah stasiun.' },
        ]);
      } },
      { label: '♪ Berita tengah malam — yang serius', onPick: () => {
        S.flags.mistakes.push('lagu berita');
        dialogue.say([
          { speaker: 'Dimas', text: 'Berita? Aku sudah cukup mendengar kabar buruk seumur hidup.' },
          { speaker: 'Oyen', text: 'Oyen menguap lebar. Bukan itu lagunya.' },
        ]);
      } },
    ],
  }]);
}

function talkToGhost(ctx) {
  const { S, dialogue } = ctx;
  const order = currentOrder(S);
  if (!order) return;
  const lines = [{ speaker: ghostName(S.guest), text: order.order }];
  if (S.flags.mistakes.length > 0) {
    lines.push({ speaker: ghostName(S.guest), text: '“Aku masih ingat tadi… tapi tidak apa. Coba lagi, Nak. Rasa yang benar itu ada.”' });
  }
  if (S.guest === 0) lines.push({ speaker: 'Rara', text: 'Kopi pahit, ya, Pak. Kopi tubruk + air panas dari ketel. Kompor dulu dinyalakan pakai korek.' });
  if (S.guest === 1) lines.push({ speaker: 'Rara', text: 'Yang manis, Bu. Gula arennya tersimpan di dapur — di balik foto lama, di dalam kotak terkunci.' });
  if (S.guest === 2) lines.push({ speaker: 'Rara', text: 'Kopi susu dan lagu keroncong. Susu kental ada di rak dapur, radio tua di konter.' });
  dialogue.say(lines);
}

function serveGhost(ctx, itemId) {
  const { S, dialogue, inventory, audio } = ctx;
  const order = currentOrder(S);
  if (!order) return;
  const servedName = usedItemName(ctx, itemId);
  if (itemId !== order.need) {
    S.flags.mistakes.push(itemId + ' untuk ' + ghostName(S.guest));
    audio.meow();
    dialogue.say([
      { speaker: ghostName(S.guest), text: '“Bukan ini, Nak… ini bukan rasa yang kucari.”' },
      { speaker: 'Oyen', text: 'Oyen menatapmu. Itu bukan resep, itu kejahatan. Coba yang ' + order.needName + '.' },
    ]);
    return;
  }
  if (S.guest === 2 && !S.flags.radioTuned) {
    S.flags.mistakes.push('kopi tanpa lagu');
    dialogue.say([
      { speaker: 'Dimas', text: '“Kopinya benar… tapi lagunya belum. Putar dulu keroncongnya, baru rasanya lengkap.”' },
      { speaker: 'Oyen', text: 'Oyen menunjuk radio dengan ekornya. Lagu dulu, baru pergi.' },
    ]);
    return;
  }
  inventory.remove(itemId);
  audio.clink();
  S.served += 1;
  const done = S.guest;
  S.guest += 1;
  const farewell = [
    '“Ah… persis seperti dulu. Terima kasih, Nak Rara.”',
    '“Manisnya… seperti jamu jualanku. Aku bisa pergi dengan tenang sekarang.”',
    '“Kopi susu dan keroncong… Ibu pasti tersenyum. Terima kasih, Rara.”',
  ];
  dialogue.say([
    { speaker: ghostName(done), text: farewell[done] },
    { speaker: 'Oyen', text: done === 2
      ? 'Oyen mendengkur pelan. Malam hampir selesai.'
      : 'Oyen mengangguk puas. Satu tamu pergi dengan tenang.' },
  ], () => {
    if (S.guest >= 3) {
      ctx.goEnding();
    } else {
      ctx.updateProgress();
      ctx.toast(ghostName(S.guest) + ' datang…');
    }
  });
}

function oyenTalk(ctx) {
  const { S, dialogue, audio } = ctx;
  audio.meow();
  const lines = [
    'Meong. (Artinya: aku sudah di sini sebelum warung ini ada.)',
    'Oyen mengibaskan ekor. Dia mengingat semua tamu — dan semua kesalahanmu.',
    '“Meong.” (Artinya: kopinya jangan sampai salah lagi.)',
  ];
  const pick = lines[S.served % lines.length];
  dialogue.sayOne('Oyen', pick);
}

function oyenReject(ctx, itemId) {
  const { audio } = ctx;
  audio.meow();
  sayOne(ctx, 'Oyen', 'Oyen menatap ' + usedItemName(ctx, itemId) + ' itu, lalu menatapmu. “Meong.” (Artinya: bukan untuk kucing.)');
}

function goScene(ctx, scene) {
  const { S, dialogue } = ctx;
  S.scene = scene;
  S.rara.x = scene === 'kitchen' ? 1080 : 220;
  S.rara.y = scene === 'kitchen' ? 470 : 472;
  S.rara.targetX = null;
  S.rara.walking = false;
  ctx.updateProgress();
  if (scene === 'kitchen') {
    dialogue.sayOne('Rara', 'Dapur belakang. Rak bahan, foto lama, dan kotak terkunci. Pasti ada yang tersimpan di sini.');
  } else {
    dialogue.sayOne('Rara', 'Kembali ke warung. Tamu menunggu di kursinya.');
  }
}

export function combineItems(ctx, firstId, secondId) {
  const { inventory, dialogue, audio } = ctx;
  const pair = [firstId, secondId].sort().join('+');
  if (pair === 'gula+kopiPanas') {
    inventory.remove('kopiPanas');
    inventory.remove('gula');
    inventory.add('kopiManis');
    audio.pour();
    dialogue.sayOne('Rara', 'Gula aren larut ke kopi panas… manisnya persis seperti jamu Bu Lastri.');
    return true;
  }
  if (pair === 'kopiPanas+susu') {
    inventory.remove('kopiPanas');
    inventory.remove('susu');
    inventory.add('kopiSusu');
    audio.pour();
    dialogue.sayOne('Rara', 'Susu kental dituang pelan… kopi susu, seperti yang Ibu buat.');
    return true;
  }
  audio.meow();
  dialogue.sayOne('Oyen', 'Oyen menatapmu. Itu bukan resep, itu kejahatan.');
  return false;
}

// shots.js — stages the game into a fixed, fully-rendered state for each
// screenshot (?shot=1..4). These are real renders of the game's own code,
// never composited: the state is set, then the normal loop draws it.
import { ghostName } from './scenes.js';

export function stageShot(ctx, S, inventory, dialogue, shot) {
  document.getElementById('title-screen').classList.add('hidden');
  document.getElementById('ending-screen').classList.add('hidden');
  dialogue.setInstant(true);
  S.screen = 'play';
  S.rara.x = 660;
  S.rara.y = 472;
  S.rara.walking = false;

  if (shot === '1') {
    // Cover: the stall, Pak Darma at his chair, his order in dialogue,
    // inventory holding exactly Kopi Tubruk + Korek Api.
    S.scene = 'stall';
    S.guest = 0;
    S.served = 0;
    ctx.updateProgress();
    dialogue.sayOne(ghostName(0), '“Permisi… masih buka? Aku Pak Darma. Kopi pahit, seperti dulu, waktu becakku masih jalan.”');
  } else if (shot === '2') {
    // Kitchen: the old photo slid aside, the brass key revealed.
    S.scene = 'kitchen';
    S.guest = 0;
    S.served = 0;
    S.flags.photoMoved = true;
    S.rara.x = 620;
    S.rara.y = 470;
    ctx.updateProgress();
    dialogue.sayOne('Rara', 'Foto lama ini… digeser sedikit. Ada sesuatu di baliknya — kunci kuningan!');
  } else if (shot === '3') {
    // Serving Bu Lastri: sweet coffee brewed, gula aren collected.
    S.scene = 'stall';
    S.guest = 1;
    S.served = 1;
    S.flags.stoveOn = true;
    S.flags.kettleBoiled = true;
    inventory.add('gula');
    inventory.add('kopiManis');
    ctx.updateProgress();
    dialogue.sayOne('Bu Lastri', '“Yang manis, Nak. Manis seperti jamu jualanku dulu.”');
  } else if (shot === '4') {
    // Ending: dawn on the rooftop, ghosts fading with a smile.
    S.scene = 'rooftop';
    S.screen = 'ending';
    S.guest = 3;
    S.served = 3;
    S.endingFade = 0.8;
    ctx.updateProgress();
    dialogue.sayOne('Hantu-hantu', '“Terima kasih, Rara.”');
  }
}

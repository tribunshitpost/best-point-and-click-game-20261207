// inventory.js — the strip at the bottom of the screen. Items are picked up,
// selected with a click, and used on hotspots or combined with each other.
// The two starting items (Kopi Tubruk + Korek Api) are always visible.
export const ITEM_DEFS = {
  kopi:       { id: 'kopi',       name: 'Kopi Tubruk', icon: '☕', desc: 'Toples kopi tubruk warung. Harumnya pekat.' },
  korek:      { id: 'korek',      name: 'Korek Api',   icon: '🔥', desc: 'Korek kayu. Sekali gesek, api menyala.' },
  kunci:      { id: 'kunci',      name: 'Kunci Kecil', icon: '🗝', desc: 'Kunci kuningan dari balik foto lama.' },
  gula:       { id: 'gula',       name: 'Gula Aren',   icon: '🍯', desc: 'Gula aren Bu Lastri. Manisnya seperti dulu.' },
  susu:       { id: 'susu',       name: 'Susu Kental', icon: '🥛', desc: 'Susu kental manis, kesukaan Dimas kecil.' },
  kopiPanas:  { id: 'kopiPanas',  name: 'Kopi Panas',  icon: '♨', desc: 'Kopi tubruk baru diseduh, masih mengepul.' },
  kopiManis:  { id: 'kopiManis',  name: 'Kopi Manis',  icon: '☕', desc: 'Kopi tubruk + gula aren. Manis, hangat.' },
  kopiSusu:   { id: 'kopiSusu',   name: 'Kopi Susu',   icon: '🥛', desc: 'Kopi tubruk + susu kental. Seperti buatan Ibu.' },
};

export function createInventory(state) {
  const strip = document.getElementById('inv-items');

  function has(id) { return state.inventory.some((it) => it.id === id); }
  function get(id) { return state.inventory.find((it) => it.id === id); }

  function add(id) {
    if (has(id)) return false;
    state.inventory.push({ ...ITEM_DEFS[id] });
    render();
    return true;
  }

  function remove(id) {
    const i = state.inventory.findIndex((it) => it.id === id);
    if (i < 0) return false;
    state.inventory.splice(i, 1);
    if (state.selected === id) state.selected = null;
    render();
    return true;
  }

  function render() {
    strip.innerHTML = '';
    state.inventory.forEach((it) => {
      const el = document.createElement('div');
      el.className = 'inv-item' + (state.selected === it.id ? ' selected' : '');
      el.title = it.name + ' — ' + it.desc;
      const icon = document.createElement('div');
      icon.textContent = it.icon;
      const label = document.createElement('span');
      label.textContent = it.name;
      el.appendChild(icon);
      el.appendChild(label);
      el.addEventListener('click', (ev) => {
        ev.stopPropagation();
        state.onInventoryClick(it.id);
      });
      strip.appendChild(el);
    });
  }

  return { has, get, add, remove, render };
}

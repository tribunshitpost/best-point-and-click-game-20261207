// dialogue.js — bottom dialogue box with a typewriter effect, a queue of
// lines, and optional multiple-choice replies. Click advances; Esc closes.
export function createDialogue() {
  const box = document.getElementById('dialogue');
  const speakerEl = document.getElementById('speaker');
  const textEl = document.getElementById('dlg-text');
  const choicesEl = document.getElementById('choices');
  const hintEl = document.getElementById('dlg-hint');

  let queue = [];          // [{speaker, text, choices}]
  let current = null;
  let timer = null;
  let shown = 0;
  let onDone = null;
  let instant = false;     // shots mode: show full text at once

  function setInstant(v) { instant = v; }

  function render() {
    if (!current) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    speakerEl.textContent = current.speaker;
    textEl.textContent = current.text.slice(0, shown);
    if (current.choices && shown >= current.text.length) {
      choicesEl.innerHTML = '';
      current.choices.forEach((c) => {
        const b = document.createElement('button');
        b.textContent = c.label;
        b.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const cb = c.onPick;
          queue = [];
          current = null;
          box.classList.add('hidden');
          if (cb) cb();
          if (onDone) { const f = onDone; onDone = null; f(); }
        });
        choicesEl.appendChild(b);
      });
      hintEl.textContent = 'pilih jawabanmu';
    } else {
      choicesEl.innerHTML = '';
      hintEl.textContent = 'klik untuk lanjut · Esc tutup';
    }
  }

  function typeStep() {
    if (!current) return;
    if (instant || shown >= current.text.length) {
      shown = current.text.length;
      render();
      return;
    }
    shown += 2;
    render();
    timer = setTimeout(typeStep, 22);
  }

  function next() {
    clearTimeout(timer);
    if (current && shown < current.text.length) {
      shown = current.text.length;
      render();
      return;
    }
    current = queue.shift() || null;
    shown = 0;
    if (!current) {
      box.classList.add('hidden');
      if (onDone) { const f = onDone; onDone = null; f(); }
      return;
    }
    render();
    typeStep();
  }

  // Show one line, or a sequence. done fires after the last line is dismissed.
  function say(lines, done) {
    queue = lines.slice();
    onDone = done || null;
    next();
  }

  function sayOne(speaker, text, done) {
    say([{ speaker, text }], done);
  }

  function isOpen() { return current !== null || queue.length > 0; }

  function close() {
    clearTimeout(timer);
    queue = [];
    current = null;
    box.classList.add('hidden');
    if (onDone) { const f = onDone; onDone = null; f(); }
  }

  box.addEventListener('click', () => {
    if (current && current.choices && shown >= current.text.length) return;
    next();
  });

  return { say, sayOne, isOpen, close, setInstant };
}

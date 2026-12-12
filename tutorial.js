// How to play slideshow. Shows the first time a puzzle starts and can be
// reopened with the "?" buttons on the start screen and the game screen.

const SEEN_KEY = 'sudokube_tutorial_seen';

const cell = (value, kind = '') => `<div class="tut-cell ${kind}">${value || ''}</div>`;
const grid = cells => `<div class="tut-grid">${cells.join('')}</div>`;

const SLIDES = [
  {
    title: 'The goal',
    text: 'The cube is 3 × 3 × 3. Every cell sits in three flat 3 × 3 shapes, one for each direction. Fill every shape with the numbers 1 to 9, each exactly once.',
    visual: grid([1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => cell(n, 'solved'))),
  },
  {
    title: 'Move around the cube',
    text: 'Use the arrow buttons around the cube to turn it to another face. Outer, Center and Inner pick which layer of that face you are looking at.',
    visual: `
      <div class="tut-arrows"><span>↑</span><span>←</span><span>→</span><span>↓</span></div>
      <div class="tut-row"><span class="tut-pill active">Outer</span><span class="tut-pill">Center</span><span class="tut-pill">Inner</span></div>`,
  },
  {
    title: 'Fill in cells',
    text: 'Blue cells are clues and cannot change. Click a gray cell to select it, then type 1 to 9 or use the number pad. Delete clears your number.',
    visual: grid([cell(5, 'clue'), cell(''), cell(1, 'clue'), cell('', 'selected'), cell(7, 'clue'), cell(''), cell(''), cell(3), cell(9, 'clue')])
      + '<div class="tut-row"><span class="tut-pill">1</span><span class="tut-pill">2</span><span class="tut-pill">3</span><span class="tut-pill">Delete</span></div>',
  },
  {
    title: 'Read the colors',
    text: 'A number that repeats in a shape turns red and shakes. When a whole shape is correct it turns green. Turn every shape green to finish the puzzle.',
    visual: `<div class="tut-row">
        ${grid([cell(4, 'clue'), cell(4, 'conflict'), cell(''), cell(''), cell(2, 'clue'), cell(''), cell(8, 'clue'), cell(''), cell('')])}
        ${grid([6, 1, 8, 7, 5, 3, 2, 9, 4].map(n => cell(n, 'solved')))}
      </div>`,
  },
  {
    title: 'Stuck? Get help',
    text: 'Guide shows the answers for the layer you are on. Hint fills one random empty cell on that layer in a darker green. Using either one tags the puzzle as a Cheated Puzzle.',
    visual: `<div class="tut-row"><span class="tut-pill">Guide</span><span class="tut-pill">Hint</span></div>
      ${grid([cell(3, 'clue'), cell(6, 'hinted'), cell(''), cell(''), cell(1, 'clue'), cell(''), cell(9, 'hinted'), cell(''), cell(4, 'clue')])}
      <div class="tut-tag">Easy · #001 · Cheated Puzzle</div>`,
  },
  {
    title: 'You are ready',
    text: 'Solve all nine shapes to complete the cube. Your played and completed puzzles are saved in this browser. Open this guide again any time with the ? button.',
    visual: grid([2, 7, 6, 9, 5, 1, 4, 3, 8].map(n => cell(n, 'solved'))),
  },
];

const STYLES = `
  .tut-overlay {
    position: fixed; inset: 0; z-index: 1000;
    display: none; align-items: center; justify-content: center;
    background: rgba(7,7,15,0.88);
    font-family: 'Space Mono', monospace; color: #efefef;
  }
  .tut-overlay.show { display: flex; }
  .tut-card {
    position: relative; width: min(440px, 92vw);
    padding: 26px 26px 20px;
    border: 1px solid rgba(255,255,255,0.16); border-radius: 4px;
    background: #0d0d18;
  }
  .tut-heading { font-family: 'Bebas Neue', sans-serif; font-size: 30px; letter-spacing: 0.08em; }
  .tut-step { display: flex; align-items: center; gap: 10px; margin-top: 14px; }
  .tut-num {
    width: 26px; height: 26px; border-radius: 50%;
    display: grid; place-items: center; flex: none;
    background: #e8ff47; color: #07070f; font-weight: 700; font-size: 13px;
  }
  .tut-title { font-family: 'Bebas Neue', sans-serif; font-size: 22px; letter-spacing: 0.06em; }
  .tut-visual {
    min-height: 150px; margin: 16px 0;
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  }
  .tut-text { font-size: 12px; line-height: 1.6; color: rgba(255,255,255,0.72); min-height: 76px; }
  .tut-grid { display: grid; grid-template-columns: repeat(3, 32px); gap: 4px; }
  .tut-cell {
    height: 32px; display: grid; place-items: center;
    border-radius: 3px; background: #20242c; font-weight: 700; font-size: 13px;
  }
  .tut-cell.clue { background: #1188d8; color: #07070f; }
  .tut-cell.solved { background: #2fb865; color: #07070f; }
  .tut-cell.hinted { background: #228a4a; color: #07070f; }
  .tut-cell.conflict { background: #d83a3a; }
  .tut-cell.selected { box-shadow: inset 0 0 0 2px #e8ff47; }
  .tut-row { display: flex; gap: 8px; align-items: center; justify-content: center; }
  .tut-pill {
    padding: 6px 10px; border: 1px solid rgba(255,255,255,0.16); border-radius: 2px;
    font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(255,255,255,0.7);
  }
  .tut-pill.active { background: #e8ff47; border-color: #e8ff47; color: #07070f; font-weight: 700; }
  .tut-arrows { display: grid; grid-template-columns: repeat(4, 34px); gap: 6px; }
  .tut-arrows span {
    height: 34px; display: grid; place-items: center;
    border: 1px solid rgba(255,255,255,0.16); border-radius: 50%; font-size: 16px;
  }
  .tut-tag { font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: #e8ff47; }
  .tut-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; }
  .tut-dots { display: flex; gap: 6px; }
  .tut-dot { width: 7px; height: 7px; border-radius: 50%; background: rgba(255,255,255,0.18); }
  .tut-dot.active { background: #e8ff47; }
  .tut-btn {
    padding: 8px 14px; border: 1px solid rgba(255,255,255,0.16); border-radius: 2px;
    background: rgba(255,255,255,0.04); color: #efefef; cursor: pointer;
    font-family: 'Space Mono', monospace; font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase;
  }
  .tut-btn.primary { background: #e8ff47; border-color: #e8ff47; color: #07070f; font-weight: 700; }
  .tut-btn:disabled { opacity: 0.3; cursor: default; }
  .tut-skip { position: absolute; top: 14px; right: 14px; }
  .tut-help {
    width: 31px; height: 31px; padding: 0; margin-left: 4px;
    border-radius: 50%; letter-spacing: 0; font-size: 13px; font-weight: 700;
  }
  .tut-help-front {
    width: 42px; padding: 0; justify-content: center;
    border-radius: 50%; letter-spacing: 0; font-size: 15px; font-weight: 700;
  }
`;

let current = 0;
let overlay;

function build() {
  const style = document.createElement('style');
  style.textContent = STYLES;
  document.head.appendChild(style);

  overlay = document.createElement('div');
  overlay.className = 'tut-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'How to play');
  overlay.innerHTML = `
    <div class="tut-card">
      <button class="tut-btn tut-skip" data-tut="skip">Skip</button>
      <div class="tut-heading">How to play</div>
      <div class="tut-step"><div class="tut-num"></div><div class="tut-title"></div></div>
      <div class="tut-visual"></div>
      <div class="tut-text"></div>
      <div class="tut-footer">
        <button class="tut-btn" data-tut="back">Back</button>
        <div class="tut-dots">${SLIDES.map(() => '<div class="tut-dot"></div>').join('')}</div>
        <button class="tut-btn primary" data-tut="next">Next</button>
      </div>
    </div>`;
  document.body.appendChild(overlay);

  overlay.addEventListener('click', e => {
    const action = e.target.closest('[data-tut]')?.dataset.tut;
    if (action === 'skip') close();
    if (action === 'back') show(current - 1);
    if (action === 'next') current === SLIDES.length - 1 ? close() : show(current + 1);
  });
}

function show(index) {
  current = Math.max(0, Math.min(SLIDES.length - 1, index));
  const slide = SLIDES[current];
  overlay.querySelector('.tut-num').textContent = current + 1;
  overlay.querySelector('.tut-title').textContent = slide.title;
  overlay.querySelector('.tut-visual').innerHTML = slide.visual;
  overlay.querySelector('.tut-text').textContent = slide.text;
  overlay.querySelector('[data-tut="back"]').disabled = current === 0;
  overlay.querySelector('[data-tut="next"]').textContent = current === SLIDES.length - 1 ? 'Start playing' : 'Next';
  overlay.querySelectorAll('.tut-dot').forEach((dot, i) => dot.classList.toggle('active', i === current));
}

function open() {
  show(0);
  overlay.classList.add('show');
}

function close() {
  overlay.classList.remove('show');
  try { localStorage.setItem(SEEN_KEY, '1'); } catch {}
}

function isOpen() {
  return overlay.classList.contains('show');
}

function hasSeen() {
  try { return localStorage.getItem(SEEN_KEY) === '1'; } catch { return true; }
}

build();

// Keys go to the slideshow while it is open, so they don't move the game behind it.
window.addEventListener('keydown', e => {
  if (!isOpen()) return;
  e.stopImmediatePropagation();
  e.preventDefault();
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowRight' || e.key === 'Enter') current === SLIDES.length - 1 ? close() : show(current + 1);
  if (e.key === 'ArrowLeft') show(current - 1);
}, true);

function addHelpButton(anchor, id, className) {
  if (!anchor) return;
  const btn = document.createElement('button');
  btn.className = className;
  btn.id = id;
  btn.textContent = '?';
  btn.title = 'How to play';
  btn.setAttribute('aria-label', 'How to play');
  btn.addEventListener('click', open);
  anchor.insertAdjacentElement('afterend', btn);
}

addHelpButton(document.getElementById('hint-btn'), 'how-to-play-btn', 'back-btn tut-help');
addHelpButton(document.getElementById('btn-choose'), 'how-to-play-front-btn', 'btn btn-outline tut-help-front');

const gameHud = document.getElementById('game-hud');
if (gameHud) {
  new MutationObserver(() => {
    if (gameHud.classList.contains('active') && !hasSeen() && !isOpen()) open();
  }).observe(gameHud, { attributes: true, attributeFilter: ['class'] });
}

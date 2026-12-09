// dice.js - rolling dice, and the animated die at the bottom of the Combat page.
// rollDie() is also used by the battle (calc.js and combat.js).

// A whole number from 1 to sides, like a real die.
function rollDie(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

const HISTORY_LIMIT = 5;
const ROLL_DURATION = 900; // ms, the same length as the "toss" animation in styles.css
const FLICKER_END = 700; // ms, when the die lands and the number stops changing
const EDGE_LAYERS = 8; // copies of the outline stacked behind the face to give the die thickness

// Each die as seen from the front, drawn in a 100 x 100 box.
// outline: the silhouette, inner: the front face, facets: edge lines [x1, y1, x2, y2],
// textY: where the number sits.
const DIE_SHAPES = {
  4: {
    outline: '50,6 95,88 5,88',
    inner: '',
    facets: [[50, 6, 50, 62], [50, 62, 95, 88], [50, 62, 5, 88]],
    textY: 74,
  },
  6: {
    outline: '10,10 90,10 90,90 10,90',
    inner: '20,20 80,20 80,80 20,80',
    facets: [[10, 10, 20, 20], [90, 10, 80, 20], [90, 90, 80, 80], [10, 90, 20, 80]],
    textY: 61,
  },
  8: {
    outline: '50,3 94,50 50,97 6,50',
    inner: '50,12 84,64 16,64',
    facets: [[50, 3, 50, 12], [16, 64, 50, 97], [84, 64, 50, 97], [16, 64, 6, 50], [84, 64, 94, 50]],
    textY: 54,
  },
  10: {
    outline: '50,3 95,45 50,97 5,45',
    inner: '50,3 76,52 50,66 24,52',
    facets: [[24, 52, 5, 45], [76, 52, 95, 45], [50, 66, 50, 97]],
    textY: 50,
  },
  12: {
    outline: '50,3 96,37 78,95 22,95 4,37',
    inner: '50,24 75,43 66,73 34,73 25,43',
    facets: [[50, 24, 50, 3], [75, 43, 96, 37], [66, 73, 78, 95], [34, 73, 22, 95], [25, 43, 4, 37]],
    textY: 58,
  },
  20: {
    outline: '50,2 93,26 93,74 50,98 7,74 7,26',
    inner: '50,22 80,72 20,72',
    facets: [
      [50, 22, 50, 2], [50, 22, 7, 26], [50, 22, 93, 26],
      [80, 72, 93, 26], [80, 72, 93, 74], [80, 72, 50, 98],
      [20, 72, 7, 26], [20, 72, 7, 74], [20, 72, 50, 98],
    ],
    textY: 60,
  },
};

// The SVG for one die showing value. Only numbers go in here, never visitor text.
function buildDieSvg(sides, value) {
  const shape = DIE_SHAPES[sides];
  const lines = shape.facets
    .map((f) => `<line x1="${f[0]}" y1="${f[1]}" x2="${f[2]}" y2="${f[3]}" />`)
    .join('');
  const innerFace = shape.inner ? `<polygon class="die-inner" points="${shape.inner}" />` : '';
  // Two-digit numbers need a smaller font on the narrow d4 and d8.
  const fontSize = sides === 4 || sides === 8 ? 22 : 28;

  let edges = '';
  for (let depth = 1; depth <= EDGE_LAYERS; depth++) {
    edges += `
      <svg class="die-layer" viewBox="0 0 100 100" style="--z: ${-depth * 2}px" aria-hidden="true">
        <polygon class="die-edge" points="${shape.outline}" />
      </svg>`;
  }

  return `
    <span class="die-3d">
      ${edges}
      <svg class="die-svg" viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <linearGradient id="dieGradient" x1="0" y1="0" x2="1" y2="1">
            <stop class="die-stop-light" offset="0" />
            <stop class="die-stop-dark" offset="1" />
          </linearGradient>
        </defs>
        <polygon class="die-outline" points="${shape.outline}" />
        ${innerFace}
        <g class="die-facets">${lines}</g>
        <text class="die-number" x="50" y="${shape.textY}" font-size="${fontSize}">${value}</text>
      </svg>
    </span>`;
}

// Random numbers while the die tumbles. Every change waits a bit longer than
// the one before, so the numbers slow down as the die lands.
function flickerNumbers(numberElement, sides, finalValue) {
  let elapsed = 0;
  let delay = 35;

  function step() {
    if (elapsed + delay >= FLICKER_END) {
      numberElement.textContent = finalValue;
      return;
    }
    numberElement.textContent = rollDie(sides);
    elapsed += delay;
    delay = delay * 1.2;
    setTimeout(step, delay);
  }
  step();
}

// Sparks fly out of the die; each one removes itself when its animation ends.
function burstSparks(stage, count, colorClass) {
  for (let i = 0; i < count; i++) {
    const spark = document.createElement('span');
    spark.className = `spark ${colorClass}`;
    spark.style.setProperty('--angle', `${(360 / count) * i + Math.random() * 20}deg`);
    spark.style.setProperty('--distance', `${70 + Math.random() * 60}px`);
    spark.addEventListener('animationend', () => spark.remove());
    stage.append(spark);
  }
}

// To play a CSS animation again the class is removed, the browser is made to
// notice (reading offsetWidth), and the class is added back.
function restartClass(element, className) {
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function describeRoll(sides, value) {
  if (sides === 20 && value === 20) return 'Natural 20! Critical hit!';
  if (sides === 20 && value === 1) return 'Natural 1... critical miss.';
  return `d${sides} rolled ${value}`;
}

function initDiceWidget(tray) {
  const picker = tray.querySelector('.die-picker');
  const radios = tray.querySelectorAll('input[name="dieType"]');
  const stage = tray.querySelector('.die-stage');
  const ring = tray.querySelector('.die-ring');
  const dieButton = tray.querySelector('.die');
  const dieBody = tray.querySelector('.die-body');
  const result = document.getElementById('dieResult');
  const historyList = document.getElementById('rollHistory');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const history = [];
  let sides = Number(tray.querySelector('input[name="dieType"]:checked').value);
  let isRolling = false;

  function showDie(value) {
    dieButton.dataset.sides = sides;
    dieButton.setAttribute('aria-label', `Roll a d${sides}`);
    dieBody.innerHTML = buildDieSvg(sides, value);
  }

  function renderHistory() {
    historyList.innerHTML = '';
    history.forEach((entry) => {
      const item = document.createElement('li');
      item.className = entry.tone;
      item.textContent = `d${entry.sides}: ${entry.value}`;
      historyList.append(item);
    });
  }

  function finishRoll(value) {
    const isCrit = sides === 20 && value === 20;
    const isFumble = sides === 20 && value === 1;

    dieButton.classList.remove('is-rolling');
    stage.classList.remove('is-rolling');
    dieButton.classList.toggle('is-crit', isCrit);
    dieButton.classList.toggle('is-fumble', isFumble);
    result.textContent = describeRoll(sides, value);

    if (!reducedMotion.matches) {
      restartClass(dieButton, 'is-landed');
      if (isCrit) {
        burstSparks(stage, 18, 'spark-gold');
        restartClass(ring, 'is-active');
      } else if (isFumble) {
        burstSparks(stage, 8, 'spark-red');
      }
    }

    let tone = '';
    if (isCrit) tone = 'crit';
    if (isFumble) tone = 'fumble';
    history.push({ sides: sides, value: value, tone: tone });
    if (history.length > HISTORY_LIMIT) {
      history.shift();
    }
    renderHistory();

    isRolling = false;
    picker.disabled = false;
    dieButton.removeAttribute('aria-busy');
  }

  function roll() {
    if (isRolling) {
      return;
    }
    isRolling = true;
    picker.disabled = true; // the die type cannot change in the middle of a throw
    dieButton.setAttribute('aria-busy', 'true');
    dieButton.classList.remove('is-crit', 'is-fumble', 'is-landed');
    result.textContent = 'Rolling...';

    const value = rollDie(sides);

    if (reducedMotion.matches) {
      showDie(value);
      finishRoll(value);
      return;
    }

    // Whole turns on each axis in a random direction: every throw tumbles
    // differently but always ends with the front face towards the visitor.
    function randomTurns() {
      const turns = 2 + Math.floor(Math.random() * 3);
      const direction = Math.random() < 0.5 ? -1 : 1;
      return turns * 360 * direction;
    }
    dieButton.style.setProperty('--spin-x', `${randomTurns()}deg`);
    dieButton.style.setProperty('--spin-y', `${randomTurns()}deg`);
    dieButton.style.setProperty('--spin-z', `${randomTurns() / 2}deg`);

    showDie(rollDie(sides));
    restartClass(dieButton, 'is-rolling');
    restartClass(stage, 'is-rolling');
    flickerNumbers(dieBody.querySelector('.die-number'), sides, value);
    setTimeout(() => finishRoll(value), ROLL_DURATION);
  }

  radios.forEach((radio) => {
    radio.addEventListener('change', () => {
      sides = Number(radio.value);
      dieButton.classList.remove('is-crit', 'is-fumble');
      showDie(sides);
      result.textContent = `d${sides} ready, click it to roll`;
    });
  });

  dieButton.addEventListener('click', roll);
  showDie(sides);
}

const diceTray = document.getElementById('diceTray');
if (diceTray) {
  initDiceWidget(diceTray);
}

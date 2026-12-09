// combat.js - the Combat page: checks that there is someone to fight, lets the
// visitor pick one hero and one enemy, and runs the turn-based battle.

// Uses loadCharacters (storage.js), createCharacterCard (cards.js), rollDie (dice.js)
// and the rule functions in calc.js. combat.html loads those first.

const notice = document.getElementById('combatNotice');
const picker = document.getElementById('fighterPicker');
const heroSelect = document.getElementById('heroSelect');
const enemySelect = document.getElementById('enemySelect');
const startButton = document.getElementById('startBattle');
const battleSection = document.getElementById('battleSection');
const turnLine = document.getElementById('turnLine');
const nextButton = document.getElementById('nextTurn');
const restartButton = document.getElementById('restartBattle');
const battleLog = document.getElementById('battleLog');
const fightersSection = document.getElementById('fightersSection');
const fighterCards = document.getElementById('fighterCards');

const characters = loadCharacters();
const heroes = characters.filter((c) => c.type === 'hero');
const enemies = characters.filter((c) => c.type === 'enemy');

// The battle in progress, or null before "Start battle".
// fighters: the two fighters in turn order, each { character, hp, initiative }
// turnIndex: whose turn it is (0 or 1), round: the round number, isOver: true when someone is at 0 HP
let battle = null;

// Says what is missing and links to the page where it can be made.
function showMissing() {
  let text;
  if (heroes.length === 0 && enemies.length === 0) {
    text = 'No heroes and no enemies yet.';
  } else if (enemies.length === 0) {
    text = 'No enemies yet.';
  } else {
    text = 'No heroes yet.';
  }
  notice.innerHTML = `${text} <a href="characters.html">Create them on the Characters page.</a>`;
  notice.hidden = false;
}

function fillSelect(select, list) {
  list.forEach((character) => {
    const option = document.createElement('option');
    option.value = character.id;
    if (character.type === 'hero') {
      option.textContent = `${character.name} (${character.className})`;
    } else {
      option.textContent = character.name;
    }
    select.append(option);
  });
}

function selectedHero() {
  return heroes.find((c) => c.id === heroSelect.value);
}

function selectedEnemy() {
  return enemies.find((c) => c.id === enemySelect.value);
}

// Before the battle: full-HP cards of the two chosen fighters.
function renderChosenFighters() {
  fighterCards.innerHTML = '';
  fighterCards.append(createCharacterCard(selectedHero()), createCharacterCard(selectedEnemy()));
}

// During the battle: cards with current HP, the active fighter and the loser marked.
function renderBattleCards() {
  fighterCards.innerHTML = '';
  battle.fighters.forEach((fighter, index) => {
    const card = createCharacterCard(fighter.character, { currentHp: fighter.hp });
    if (fighter.hp === 0) {
      card.classList.add('is-defeated');
    } else if (!battle.isOver && index === battle.turnIndex) {
      card.classList.add('is-active');
    }
    fighterCards.append(card);
  });
}

// Adds one line with the time to the battle log, like the log in the restaurant order lab.
function log(text) {
  const time = new Date().toLocaleTimeString();
  battleLog.textContent += `[${time}] ${text}\n`;
  battleLog.scrollTop = battleLog.scrollHeight;
}

function showTurnLine() {
  const attacker = battle.fighters[battle.turnIndex];
  turnLine.textContent = `Round ${battle.round}, ${attacker.character.name}'s turn`;
}

function startBattle() {
  const fighters = [selectedHero(), selectedEnemy()].map((character) => ({
    character: character,
    hp: character.maxHp,
    initiative: rollInitiative(character.dex),
  }));

  // Higher initiative goes first. On a tie the higher Dexterity score wins,
  // and if that is equal too the hero (first in the list) keeps going first.
  fighters.sort((a, b) => {
    if (b.initiative.total !== a.initiative.total) {
      return b.initiative.total - a.initiative.total;
    }
    return b.character.dex - a.character.dex;
  });

  battle = { fighters: fighters, turnIndex: 0, round: 1, isOver: false };

  heroSelect.disabled = true;
  enemySelect.disabled = true;
  startButton.disabled = true;
  nextButton.disabled = false;
  battleSection.hidden = false;
  battleLog.textContent = '';

  fighters.forEach((fighter) => {
    log(`${fighter.character.name} rolls initiative: ${fighter.initiative.d20} on the d20, total ${fighter.initiative.total}.`);
  });
  log(`${fighters[0].character.name} goes first.`);

  showTurnLine();
  renderBattleCards();
  nextButton.focus();
}

// One attack by the fighter whose turn it is.
function nextTurn() {
  const attacker = battle.fighters[battle.turnIndex];
  const target = battle.fighters[1 - battle.turnIndex];
  const attackerName = attacker.character.name;
  const targetName = target.character.name;

  const d20 = rollDie(20);
  const total = d20 + attacker.character.attackBonus;

  if (!attackHits(d20, attacker.character.attackBonus, target.character.ac)) {
    if (d20 === 1) {
      log(`${attackerName} rolls a natural 1 and misses ${targetName}.`);
    } else {
      log(`${attackerName} attacks ${targetName}: ${d20} + ${attacker.character.attackBonus} = ${total} against AC ${target.character.ac}. Miss.`);
    }
  } else {
    const isCritical = d20 === 20;
    const damage = rollDamage(attacker.character.damageDie, attacker.character.damageBonus, isCritical);
    target.hp = applyDamage(target.hp, damage);
    if (isCritical) {
      log(`${attackerName} rolls a natural 20! Critical hit on ${targetName} for ${damage} damage.`);
    } else {
      log(`${attackerName} attacks ${targetName}: ${d20} + ${attacker.character.attackBonus} = ${total} against AC ${target.character.ac}. Hit for ${damage} damage.`);
    }
  }

  if (target.hp === 0) {
    battle.isOver = true;
    log(`${targetName} drops to 0 HP. ${attackerName} wins!`);
    turnLine.textContent = `${attackerName} wins in round ${battle.round}!`;
    nextButton.disabled = true;
    renderBattleCards();
    restartButton.focus();
    return;
  }

  // Next fighter; when the turn comes back to the first one a new round starts.
  battle.turnIndex = 1 - battle.turnIndex;
  if (battle.turnIndex === 0) {
    battle.round++;
  }
  showTurnLine();
  renderBattleCards();
}

// Ends the battle and goes back to choosing fighters, all at full HP.
function restartBattle() {
  battle = null;
  heroSelect.disabled = false;
  enemySelect.disabled = false;
  startButton.disabled = false;
  battleSection.hidden = true;
  battleLog.textContent = '';
  turnLine.textContent = '';
  renderChosenFighters();
  startButton.focus();
}

if (heroes.length === 0 || enemies.length === 0) {
  showMissing();
} else {
  fillSelect(heroSelect, heroes);
  fillSelect(enemySelect, enemies);
  picker.hidden = false;
  fightersSection.hidden = false;
  heroSelect.addEventListener('change', renderChosenFighters);
  enemySelect.addEventListener('change', renderChosenFighters);
  startButton.addEventListener('click', startBattle);
  nextButton.addEventListener('click', nextTurn);
  restartButton.addEventListener('click', restartBattle);
  renderChosenFighters();
}

// combat.js - the Combat page: checks that there is someone to fight and lets
// the visitor pick one hero and one enemy from the saved characters.

// Uses loadCharacters (storage.js) and createCharacterCard (cards.js).
// combat.html loads those first.

const notice = document.getElementById('combatNotice');
const picker = document.getElementById('fighterPicker');
const heroSelect = document.getElementById('heroSelect');
const enemySelect = document.getElementById('enemySelect');
const fightersSection = document.getElementById('fightersSection');
const fighterCards = document.getElementById('fighterCards');

const characters = loadCharacters();
const heroes = characters.filter((c) => c.type === 'hero');
const enemies = characters.filter((c) => c.type === 'enemy');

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

// Shows the cards of the two chosen fighters side by side.
function renderFighters() {
  const hero = heroes.find((c) => c.id === heroSelect.value);
  const enemy = enemies.find((c) => c.id === enemySelect.value);
  fighterCards.innerHTML = '';
  fighterCards.append(createCharacterCard(hero), createCharacterCard(enemy));
}

if (heroes.length === 0 || enemies.length === 0) {
  showMissing();
} else {
  fillSelect(heroSelect, heroes);
  fillSelect(enemySelect, enemies);
  picker.hidden = false;
  fightersSection.hidden = false;
  heroSelect.addEventListener('change', renderFighters);
  enemySelect.addEventListener('change', renderFighters);
  renderFighters();
}

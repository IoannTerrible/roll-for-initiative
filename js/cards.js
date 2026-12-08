// cards.js - builds a character card for the Characters and Combat pages.
// Names are typed by the visitor, so they go in with textContent, not innerHTML.

const DEFAULT_PORTRAITS = {
  hero: 'images/hero-default.svg',
  enemy: 'images/enemy-default.svg',
};

// "+4", "0" or "-1", the way a bonus is written on a character sheet.
function formatBonus(value) {
  return value > 0 ? `+${value}` : String(value);
}

// "1d4+3", "1d8" or "1d6-1".
function formatDamage(character) {
  if (character.damageBonus === 0) {
    return `1d${character.damageDie}`;
  }
  return `1d${character.damageDie}${formatBonus(character.damageBonus)}`;
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

// options.currentHp - HP shown on the bar, full HP if not given
// options.onDelete - if given, the card gets a Delete button that calls it
export function createCharacterCard(character, options = {}) {
  const currentHp = options.currentHp ?? character.maxHp;
  const card = makeElement('article', `character-card is-${character.type}`);

  // Portrait, name and role
  const top = makeElement('div', 'card-top');
  const portrait = makeElement('img', 'portrait');
  portrait.src = character.image || DEFAULT_PORTRAITS[character.type];
  if (character.imageAlt) {
    portrait.alt = character.imageAlt;
  } else if (character.type === 'hero') {
    portrait.alt = `Portrait of ${character.name}, a hero`;
  } else {
    portrait.alt = `Portrait of ${character.name}, an enemy`;
  }
  portrait.width = 88;
  portrait.height = 88;

  const titles = document.createElement('div');
  const role = character.type === 'hero' ? `${character.className} · Hero` : 'Enemy';
  titles.append(makeElement('h3', 'card-name', character.name));
  titles.append(makeElement('p', 'card-role', role));
  top.append(portrait, titles);

  // AC, attack, damage and DEX
  const stats = makeElement('dl', 'card-stats');
  const statList = [
    { label: 'AC', value: character.ac },
    { label: 'Attack', value: formatBonus(character.attackBonus) },
    { label: 'Damage', value: formatDamage(character) },
    { label: 'DEX', value: character.dex },
  ];
  statList.forEach((stat) => {
    const box = document.createElement('div');
    box.append(makeElement('dt', '', stat.label), makeElement('dd', '', stat.value));
    stats.append(box);
  });

  // HP bar: the fill width is the current HP as a percentage of max HP
  const hp = makeElement('div', 'hp');
  hp.append(makeElement('span', 'hp-label', `HP ${currentHp} / ${character.maxHp}`));
  const bar = makeElement('div', 'hp-bar');
  bar.setAttribute('aria-hidden', 'true');
  const fill = makeElement('div', 'hp-fill');
  fill.style.width = `${(currentHp / character.maxHp) * 100}%`;
  bar.append(fill);
  hp.append(bar);

  card.append(top, stats, hp);

  if (options.onDelete) {
    const button = makeElement('button', 'btn btn-secondary card-delete', `Delete ${character.name}`);
    button.type = 'button';
    button.addEventListener('click', options.onDelete);
    card.append(button);
  }
  return card;
}

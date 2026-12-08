// characters.js - the Characters page: the create form, the two card rows,
// deleting characters and the Load example button.

import { loadCharacters, saveCharacters } from './storage.js';
import { validateCharacter, enemyDisplayName } from './validation.js';
import { createCharacterCard } from './cards.js';

// The two example characters. The Giant Rat stats come from the SRD 5.2.1.
const EXAMPLE_CHARACTERS = [
  {
    type: 'hero', name: 'Merlin', className: 'Wizard',
    maxHp: 8, ac: 12, dex: 14, attackBonus: 4, damageDie: 4, damageBonus: 2,
    image: 'images/wizard.svg',
    imageAlt: 'Portrait of a wizard with a pointed blue hat and a long white beard',
  },
  {
    type: 'enemy', name: 'Giant Rat',
    maxHp: 7, ac: 13, dex: 16, attackBonus: 5, damageDie: 4, damageBonus: 3,
    image: 'images/giant-rat.svg',
    imageAlt: 'Portrait of a grey giant rat with red eyes',
  },
];

const form = document.getElementById('characterForm');
const typeRadios = document.querySelectorAll('input[name="type"]');
const nameInput = document.getElementById('name');
const classField = document.getElementById('classField');
const classSelect = document.getElementById('className');
const message = document.getElementById('formMessage');
const heroCards = document.getElementById('heroCards');
const enemyCards = document.getElementById('enemyCards');
const exampleButton = document.getElementById('loadExample');

let characters = loadCharacters();

function selectedType() {
  return document.querySelector('input[name="type"]:checked').value;
}

// The class field is only for heroes: hide and switch it off for enemies.
function syncTypeFields() {
  const isHero = selectedType() === 'hero';
  classField.hidden = !isHero;
  classSelect.required = isHero;
  classSelect.disabled = !isHero;
}

function showMessage(text, kind) {
  message.textContent = text;
  message.className = `form-message ${kind}`;
}

function clearMessage() {
  message.textContent = '';
  message.className = 'form-message';
}

// Load example adds two characters in the same millisecond,
// so the list length is added to Date.now() to keep the ids different.
function makeId() {
  return `${Date.now()}-${characters.length}`;
}

function numberValue(id) {
  return Number(document.getElementById(id).value);
}

function readForm() {
  const type = selectedType();
  return {
    type: type,
    name: nameInput.value.trim(),
    className: type === 'hero' ? classSelect.value : '',
    maxHp: numberValue('maxHp'),
    ac: numberValue('ac'),
    dex: numberValue('dex'),
    attackBonus: numberValue('attackBonus'),
    damageDie: numberValue('damageDie'),
    damageBonus: numberValue('damageBonus'),
  };
}

function renderRow(container, list, emptyText) {
  container.innerHTML = '';
  if (list.length === 0) {
    container.innerHTML = `<p class="empty-note">${emptyText}</p>`;
    return;
  }
  list.forEach((character) => {
    const card = createCharacterCard(character, {
      onDelete: () => deleteCharacter(character.id),
    });
    container.append(card);
  });
}

function renderLists() {
  const heroes = characters.filter((c) => c.type === 'hero');
  const enemies = characters.filter((c) => c.type === 'enemy');
  renderRow(heroCards, heroes, 'No heroes yet. Create one with the form above.');
  renderRow(enemyCards, enemies, 'No enemies yet. Create one with the form above.');
}

function addCharacter(character) {
  if (character.type === 'enemy') {
    character.name = enemyDisplayName(character.name, characters);
  }
  character.id = makeId();
  characters.push(character);
  saveCharacters(characters);
}

function deleteCharacter(id) {
  const removed = characters.find((c) => c.id === id);
  characters = characters.filter((c) => c.id !== id);
  saveCharacters(characters);
  renderLists();
  showMessage(`${removed.name} deleted.`, 'success');
}

function handleSubmit(event) {
  event.preventDefault();
  clearMessage();
  // If a field is invalid the browser shows its own message on it.
  if (!form.reportValidity()) {
    return;
  }

  const character = readForm();
  const error = validateCharacter(character, characters);
  if (error) {
    showMessage(error, 'error');
    nameInput.focus();
    return;
  }

  addCharacter(character);
  renderLists();
  form.reset();
  syncTypeFields();
  const label = character.type === 'hero' ? character.className : 'Enemy';
  showMessage(`${label} ${character.name} added.`, 'success');
  nameInput.focus();
}

function loadExample() {
  const added = [];
  EXAMPLE_CHARACTERS.forEach((example) => {
    const copy = { ...example };
    // Skip Merlin if he is already saved; the rat just gets the next number.
    if (validateCharacter(copy, characters)) {
      return;
    }
    addCharacter(copy);
    added.push(copy.name);
  });
  renderLists();
  showMessage(`Added ${added.join(' and ')}.`, 'success');
}

typeRadios.forEach((radio) => radio.addEventListener('change', syncTypeFields));
form.addEventListener('submit', handleSubmit);
exampleButton.addEventListener('click', loadExample);

syncTypeFields();
renderLists();

// validation.js - rules the form cannot check with HTML attributes.

// Two heroes cannot have the same name. Returns an error message or null.
export function validateCharacter(character, savedCharacters) {
  if (character.type !== 'hero') {
    return null;
  }
  const newName = character.name.toLowerCase();
  for (const saved of savedCharacters) {
    if (saved.type === 'hero' && saved.name.toLowerCase() === newName) {
      return `There is already a hero called ${character.name}. Please choose another name.`;
    }
  }
  return null;
}

// Enemies may share a name, so the third "Goblin" becomes "Goblin 3".
export function enemyDisplayName(name, savedCharacters) {
  const enemyNames = savedCharacters
    .filter((saved) => saved.type === 'enemy')
    .map((saved) => saved.name.toLowerCase());

  if (!enemyNames.includes(name.toLowerCase())) {
    return name;
  }
  let number = 2;
  while (enemyNames.includes(`${name} ${number}`.toLowerCase())) {
    number++;
  }
  return `${name} ${number}`;
}

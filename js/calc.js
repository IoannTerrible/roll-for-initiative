// calc.js - the fifth edition combat rules. No DOM code here.

// rollDie() comes from dice.js, which the page loads before this file.

// 10-11 gives 0, 16 gives +3, 8 gives -1.
function abilityModifier(score) {
  return Math.floor((score - 10) / 2);
}

function rollInitiative(dexterityScore) {
  const d20 = rollDie(20);
  return { d20: d20, total: d20 + abilityModifier(dexterityScore) };
}

// A natural 20 always hits and a natural 1 always misses.
// Otherwise the total has to reach the target's Armor Class.
function attackHits(d20, attackBonus, armorClass) {
  if (d20 === 20) return true;
  if (d20 === 1) return false;
  return d20 + attackBonus >= armorClass;
}

// On a critical hit the damage die is rolled twice, the bonus is added once.
function rollDamage(damageDie, damageBonus, isCritical) {
  let total = damageBonus + rollDie(damageDie);
  if (isCritical) {
    total += rollDie(damageDie);
  }
  return Math.max(0, total);
}

function applyDamage(hitPoints, damage) {
  return Math.max(0, hitPoints - damage);
}

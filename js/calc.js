// calc.js - the fifth edition combat rules. No DOM code here.

import { rollDie } from './dice.js';

// 10-11 gives 0, 16 gives +3, 8 gives -1.
export function abilityModifier(score) {
  return Math.floor((score - 10) / 2);
}

export function rollInitiative(dexterityScore) {
  const d20 = rollDie(20);
  return { d20: d20, total: d20 + abilityModifier(dexterityScore) };
}

// A natural 20 always hits and a natural 1 always misses.
// Otherwise the total has to reach the target's Armor Class.
export function attackHits(d20, attackBonus, armorClass) {
  if (d20 === 20) return true;
  if (d20 === 1) return false;
  return d20 + attackBonus >= armorClass;
}

// On a critical hit the damage die is rolled twice, the bonus is added once.
export function rollDamage(damageDie, damageBonus, isCritical) {
  let total = damageBonus + rollDie(damageDie);
  if (isCritical) {
    total += rollDie(damageDie);
  }
  return Math.max(0, total);
}

export function applyDamage(hitPoints, damage) {
  return Math.max(0, hitPoints - damage);
}

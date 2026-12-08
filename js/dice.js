// dice.js - rolling dice.

// A whole number from 1 to sides, like a real die.
export function rollDie(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

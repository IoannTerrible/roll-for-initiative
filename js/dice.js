// dice.js - rolling dice.

// A whole number from 1 to sides, like a real die.
function rollDie(sides) {
  return Math.floor(Math.random() * sides) + 1;
}

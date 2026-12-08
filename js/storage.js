// storage.js - saving and loading characters in localStorage.
// All characters are kept as one array under one key.

export const STORAGE_KEY = 'rfi.characters';

export function loadCharacters() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) {
    return [];
  }
  // A broken entry (for example edited by hand) counts as an empty list.
  try {
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCharacters(characters) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(characters));
}

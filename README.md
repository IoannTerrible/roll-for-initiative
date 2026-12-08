# Roll for Initiative

A small helper site for fifth edition Dungeons & Dragons, built with plain HTML, CSS and JavaScript (no frameworks). Visitors create heroes and enemies, then pick one of each and play out a fight by the 5e rules for initiative, attack rolls against Armor Class and damage.

Final project for Web Programming I.

## Pages

| Page | What it does |
| --- | --- |
| `index.html` | Intro, how a 5e fight works, links to the other pages and to the SRD |
| `characters.html` | Create, list and delete heroes and enemies |
| `combat.html` | Pick a hero and an enemy and run the fight |

## Running it

The JavaScript uses ES modules, so the pages have to be served over `http://`, not opened with a double click. Use the VS Code Live Server extension, or from this folder:

```
python -m http.server 8000
```

and open http://localhost:8000.

## Rules content

This work includes material from the System Reference Document 5.2.1 ("SRD 5.2.1") by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.

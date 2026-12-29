# solitaire-freecell

Klondike solitaire and FreeCell in a single web page, with illustrated cards and animated scenery. There is no build step and nothing to install: open `index.html` in a browser.

## Playing

- Drag cards, or click a card and then where it should go.
- Double-click a card to send it up to its ace pile.
- In solitaire, click the deck to deal. Choose draw one or draw three at the top.
- Click the deal number to choose a deal from 1 to 1,000,000. FreeCell uses the classic Windows numbering.
- "Random deals: winnable only" limits random solitaire deals to ones a solver has won.

| Key | Action |
| --- | --- |
| Ctrl/Cmd+Z or U | Undo |
| Ctrl/Cmd+Shift+Z or Ctrl/Cmd+Y | Redo |
| D | Deal from the deck (solitaire) |
| H | Hint |
| N | New game |

Games, settings and win counts are saved in your browser. The fonts come from Google Fonts, so offline the page falls back to your system's fonts.

## Winnable deals

`tools/find-winnable.js` (Node.js, no dependencies) produced the list of winnable solitaire deals stored in `index.html`:

```bash
node tools/find-winnable.js 1 8000 3000 winnable.json
```

It searches each deal playing draw three and replays every win through the page's own rules. A deal missing from the list isn't necessarily unwinnable, because the search stops early on hard ones.

## License

[MIT](LICENSE)

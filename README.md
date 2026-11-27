# heymahesh

A portfolio that builds itself. When the page opens, a small swarm of agent cursors lays out the page, types the headlines and places the photo, in about 30 seconds.

- **Live:** https://m6646430-jpg.github.io/heymahesh/?play
- **Blank template, live:** https://m6646430-jpg.github.io/heymahesh/template/?play

Plain HTML, CSS and JavaScript. No framework and no build step. It works on a phone and on a laptop.

The cursors are an animation coded into the site. It is a scripted replay, not live AI.

## Use the template

Everything you need is in the [`template/`](template) folder.

1. Download this repo (Code → Download ZIP) and open the `template` folder.
2. Open `index.html` in any editor. Replace the placeholder text with yours. Comments in the file show which blocks to copy for more projects or roles.
3. Replace `photo.svg` with your own photo. A PNG with the background removed looks best. Update the `src` in `index.html` to match.
4. Open `index.html` in a browser to check it.
5. Put it online free: create a GitHub repo, upload the files, then Settings → Pages → Deploy from branch → `main`.

## Change the look

At the top of `styles.css`:

```css
:root{
  --bg:#0e1013;      /* page background */
  --accent:#f4b740;  /* highlight colour */
  --wire:#5fa8ff;    /* the blue build boxes */
}
```

## How the build animation works

- Every element marked `data-b` starts hidden.
- `build.js` moves the cursors to each element in order, draws a box with its size, then reveals it.
- Elements marked `data-b="type"` are typed out letter by letter.
- At the top of `build.js`: `AGENTS` is how many cursors, `ACTIVE` is how many work at once, `ROLES` are their labels.

Useful links while you work:

- `index.html?play` always plays the animation.
- `index.html?static` skips it.
- Visitors who have "reduce motion" switched on see the finished page, with a Replay button.

## Files

| File | What it is |
|---|---|
| `index.html`, `styles.css`, `build.js` | The live portfolio |
| `template/` | The same site with placeholder content, ready to fill in |

## Licence

MIT. Use it, change it, make it yours.

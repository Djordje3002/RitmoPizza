<div align="center">
  <img src="assets/mascot.webp" width="122" alt="Ritmo's running pizza slice">
  <h1>Ritmo Pizza Club</h1>
  <p>An interactive pizza shop with a folding box, six half-and-half combinations and a three-part kitchen story.</p>
  <p><a href="https://djordje3002.github.io/RitmoPizza/"><strong>Open the live demo →</strong></a></p>
</div>

![A pizza baking in the Ritmo oven](assets/oven.webp)

## Try the interaction

Choose a pie with the arrows, the keyboard or a horizontal swipe across the pizza. Scroll slowly. The pie you chose turns, splits into eight pieces, comes back together and drops into a checkered box. Scroll back up to reverse the sequence.

| Diavola | Margherita | Bosco | Verde |
|:--:|:--:|:--:|:--:|
| ![Spicy salami](assets/diavola.webp) | ![Tomato and basil](assets/margherita.webp) | ![Mushrooms](assets/bosco.webp) | ![Basil pesto](assets/verde.webp) |
| Chilli oil & salami | Tomato & fior di latte | Mushroom & sage | Pesto & courgette |

The menu and the opening carousel use the same four recipes. Click a menu name to preview its animation, or use the plus button to put the pizza in your bag. The bag stores quantities locally and calculates totals in euros. **Ritmo is a fictional pizzeria.** Checkout only runs a demonstration on your device. It collects no payment, personal information or real orders.

## Build your own order

| Section | What to try |
| --- | --- |
| [Half & half](https://djordje3002.github.io/RitmoPizza/#duo) | Tap a half or use its arrows. Each side skips the flavour on the other side. The total is half of each full pizza’s price. |
| [Club sodas](https://djordje3002.github.io/RitmoPizza/#sodas) | Tap a can, use the arrows or swipe. The foreground can is the one added to your bag. |
| [Our kitchen](https://djordje3002.github.io/RitmoPizza/#kitchen) | Scroll through the dough, sauce and oven scenes or jump to a step using the three chapter buttons. |

![A pizzaiolo working the dough](assets/dough.webp)

A Diavola and Verde split costs €15.50. Reversing those two halves increases the quantity of the same item. Refreshing restores quantities from local storage. The catalogue supplies the names, thumbnails and prices.

## How the motion works

- **Poster carousel** — Each name is measured against the viewport. Letters arrive in sequence as a pizza rotates into view. A separate layer moves the garnish with the pointer.
- **Slice choreography** — Eight CSS clip paths share one image. Each wedge moves along its own radial vector with a staggered start and a small amount of rotation. The intact pizza replaces the wedges when the cut is closed.
- **Packaging** — The open box, pie and lid use the same destination coordinates. The lid rotates around a hinge with CSS perspective and switches between the plain inside and the printed exterior.
- **Scroll timing** — A sticky stage maps normal page scrolling to a continuous timeline. An elapsed-time interpolation smooths changes in scroll position. The render loop stops when it catches up.
- **Accessibility** — Keyboard navigation, a native modal for the bag, focus indicators and a reduced-motion mode with discrete story scenes.
- **Split pizza** — Two independent image masks separate on scroll and meet at the centre. Each change updates just the chosen side.
- **Club sodas** — Three buttons share one WebP sprite. CSS transitions move cans between positions. A visibility observer pauses the floating cans and carbonation off screen.
- **Kitchen** — A sticky viewport keeps the three images aligned while two diagonal masks reveal them. The scroll distance controls the zoom, typography and chapter indicators. Reduced motion switches between still shots.

## Run locally

There is no build step. Clone the project and serve the repository root.

```sh
git clone https://github.com/Djordje3002/RitmoPizza.git
cd RitmoPizza
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000) in a recent browser.

## Project layout

| Path | Purpose |
| --- | --- |
| [index.html](index.html) | Page structure, sticky animation stage, menu and order dialog |
| [style.css](style.css) | Responsive art direction, animation layers, layout and type |
| [app.js](app.js) | Pizza catalogue, motion timeline, menu and local bag state |
| [club.js](club.js) and [club.css](club.css) | Half-and-half builder, soda carousel, kitchen and closing animation |
| [tests/smoke.cjs](tests/smoke.cjs) | Playwright browser checks for normal and reduced motion |
| [assets](assets/) | Local WebP artwork, fonts and type licenses |
| [ARTWORK.md](ARTWORK.md) | Image sources, generation prompts and file mapping |

## Browser checks

With the local server still running, use a second terminal in the project root. The website itself has no package dependencies. The following commands install the test tooling.

```sh
npm install --no-save --no-package-lock playwright@1.56.1
npx playwright install chromium webkit
node tests/smoke.cjs
```

The checks cover the carousel, scroll stages, pizza combinations, drinks, totals, demo checkout, kitchen navigation and horizontal overflow at desktop and phone widths. To point them at a separate test deployment, set `RITMO_URL` to its root URL. Each case uses an isolated browser context.

## Customization

Edit the `pizzas` array at the top of [app.js](app.js) to change the four recipes, background colours, copy or prices. The `drinks` array holds the three drink labels, colours and prices. Update the visible drink price in the button if changing the flat €4 rate. Keep each image square, transparent and centered so the radial cuts line up. For a new deployment, update the Open Graph image and live link to match its URL.

## Deployment and credits

GitHub Pages serves the root of `main`. All runtime resources use relative paths, so the site works under a project subdirectory. The site uses native HTML, CSS, Canvas for the grain texture, and JavaScript with the Web Animations API.

The food, cans, kitchen photographs, box, garnish and mascot were generated for this project. [Anton](assets/anton-OFL.txt) and [Damion](assets/damion-OFL.txt) are distributed with their SIL Open Font Licenses.

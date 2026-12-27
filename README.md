<div align="center">
  <img src="assets/mascot.webp" width="122" alt="Ritmo's running pizza slice">
  <h1>Ritmo Pizza Club</h1>
  <p>Four pizzas, eight animated slices and a takeaway box that folds as you scroll.</p>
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

## How the motion works

- **Poster carousel** — Each name is measured against the viewport. Letters arrive in sequence as a pizza rotates into view. A separate layer moves the garnish with the pointer.
- **Slice choreography** — Eight CSS clip paths share one image. Each wedge moves along its own radial vector with a staggered start and a small amount of rotation. The intact pizza replaces the wedges when the cut is closed.
- **Packaging** — The open box, pie and lid use the same destination coordinates. The lid rotates around a hinge with CSS perspective and switches between the plain inside and the printed exterior.
- **Scroll timing** — A sticky stage maps normal page scrolling to a continuous timeline. An elapsed-time interpolation smooths changes in scroll position. The render loop stops when it catches up.
- **Accessibility** — Keyboard navigation, a native modal for the bag, focus indicators and a reduced-motion mode with discrete story scenes.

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
| [assets](assets/) | Local WebP artwork, fonts and type licenses |
| [ARTWORK.md](ARTWORK.md) | Image sources, generation prompts and file mapping |

## Customization

Edit the `pizzas` array at the top of [app.js](app.js) to change the four recipes, background colours, copy or prices. Keep each image square, transparent and centered so the radial cuts line up. For a new deployment, update the Open Graph image and live link to match its URL.

## Deployment and credits

GitHub Pages serves the root of `main`. All runtime resources use relative paths, so the site works under a project subdirectory. The site uses native HTML, CSS, Canvas for the grain texture, and JavaScript with the Web Animations API.

The food, box, garnish and mascot were generated for this project. [Anton](assets/anton-OFL.txt) and [Damion](assets/damion-OFL.txt) are distributed with their SIL Open Font Licenses.

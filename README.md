<div align="center">

<a href="https://portfolio.luca-tam04.workers.dev"><img src="docs/ride.webp" width="840" alt="A bedroom at sunset. A tabby cat pushes a PC over on a desk that holds a miniature Rome, then a scooter rides through its streets and breaks everything it meets." /></a>

# Hi, I’m Luca Tam

**AI Engineer in Rome.** I build AI agents at Martes AI and measure what they cost.

This is my portfolio. It’s a small Rome built on my desk: you cross it on a scooter,<br />looking for the eight pieces of a PC my cat has knocked over.

### [▶ Play it](https://portfolio.luca-tam04.workers.dev)

[Read it as a page](https://portfolio.luca-tam04.workers.dev/#work) · [LinkedIn](https://www.linkedin.com/in/luca-tam) · [X](https://x.com/LucaTam4) · [Email](mailto:luca.tam04@gmail.com)

</div>

## Selected work

| Project | What it does |
|---|---|
| [**glance**](https://github.com/LucaTamSapienza/glance) | A Markdown reader in C that doubles as memory for AI agents. |
| [**injection-check**](https://github.com/LucaTamSapienza/injection-check) | Checks files for hidden instructions before an agent reads them. |
| [**skill-scanner-bench**](https://github.com/LucaTamSapienza/skill-scanner-bench) | How often do scanners catch a few bad lines in a real agent skill? |
| [**my-agents-wrapped**](https://github.com/LucaTamSapienza/my-agents-wrapped) | A year of coding agents, pieced together from local logs. |
| [**torch_adapter**](https://github.com/LucaTamSapienza/torch_adapter) | Run PyTorch code with OpenVINO by changing an import. |
| [**Hyperreal Rome**](https://github.com/LucaTamSapienza/portfolio-app) | The other Rome: same scooter, same cat, as close to a photograph as a coding agent could get it. |

## Along the way

- **Martes AI**, since June 2025. I joined before it was a company. We build AI agents.
- **Babelscape**, October 2025 to July 2026. As an NLP Engineer Intern I worked on web retrieval for Minerva, and trained and evaluated models on Leonardo at CINECA.
- **Google Summer of Code 2024**, with OpenVINO. [Eleven pull requests merged](https://github.com/openvinotoolkit/openvino/pulls?q=is%3Apr+author%3ALucaTamSapienza+is%3Amerged).
- **Sapienza University of Rome.** Computer Engineering, 110/110 cum laude. Now a master’s in Computer Science and AI.
- **Two podiums.** Second at BESTech Rome in 2025, third at Hackathon24 in 2024.
- **At home.** I built my first PC at twelve. Lulù is the cat.

## A tour of the desk

Eight spots on the desk hold a piece of the PC, and each piece says something true about me. Any order works.

<table>
  <tr>
    <td width="50%"><img src="docs/casa.jpg" alt="The silver scooter passes a red-roofed house with a striped awning." /><br /><b>Casa.</b> Get on the scooter and ride through a crate. Most things on the street break, and it all goes on Lulù’s bill.</td>
    <td width="50%"><img src="docs/sapienza.jpg" alt="The university square with a clock tower and a statue of Minerva in a fountain." /><br /><b>Sapienza.</b> Cross the square while Minerva isn’t looking, then bring her a source. Finding sources is what I worked on as an intern.</td>
  </tr>
  <tr>
    <td><img src="docs/san-lorenzo.jpg" alt="A workshop at dusk with a row of parked scooters." /><br /><b>San Lorenzo.</b> Swap one import on the orange machine. It’s the idea behind <code>torch_adapter</code>, from my Summer of Code.</td>
    <td><img src="docs/martes.jpg" alt="The Martes AI office from above, with a basketball hoop, desks and someone on a red phone." /><br /><b>Martes AI.</b> Meet my teammates, score a basket, draw on the whiteboard and keep the GPU cool. They all agreed to be in it.</td>
  </tr>
  <tr>
    <td><img src="docs/colosseum.jpg" alt="Inside the Colosseum, the scooter’s headlight reveals a marked crate." /><br /><b>Colosseum.</b> Twenty-four crates, four with a hidden line. Find them with the headlight. That’s <code>injection-check</code>.</td>
    <td><img src="docs/keyboard.jpg" alt="The scooter rides between giant keys. The green ones spell GLANCE." /><br /><b>Keyboard.</b> The keys are bigger than the scooter. Cross the green ones to type <code>GLANCE</code>.</td>
  </tr>
  <tr>
    <td><img src="docs/lulu.jpg" alt="A giant tabby cat opens one green eye over a tiny scooter." /><br /><b>Lulù.</b> Asleep, and as big as a hill. You can honk. You’ve been warned.</td>
    <td><img src="docs/map.jpg" alt="The whole desk from above, with a pin on every place." /><br /><b>The map.</b> There’s also an espresso, a garage, a cannon on the Gianicolo and a company that still sends faxes.</td>
  </tr>
</table>

It works on a phone too. Hold anywhere and slide to move.

<img src="docs/phone.jpg" alt="Four phone screens: the street, the Colosseum, the map and the office." />

## How it’s built

No game engine, no bundler, no 3D models to download. The game is about 7,300 lines of plain JavaScript and one dependency, [three.js](https://threejs.org). The whole site is 51 files and 2.7 MB.

```mermaid
flowchart LR
  K["Keyboard, touch, gamepad"] --> I["input.js"]
  I --> R["ride.js<br/>movement and collisions,<br/>120 steps a second"]
  R --> S["set.js<br/>one scene, one clock,<br/>places and actions"]
  P["Places<br/>rome, campus, office,<br/>arena, workshop, keys"] --> S
  C["Characters<br/>people, stride, lulu"] --> S
  S --> ST["story.js<br/>eight pieces, one ending"]
  S --> V["view.js<br/>camera, sun, last pass"]
  S --> A["sound.js<br/>Web Audio"]
  V --> GL["WebGL 2 canvas"]
  H["index.html"] --> W["Text edition<br/>works without scripts or 3D"]
```

| Layer | What’s there |
|---|---|
| **3D** | three.js r188 on WebGL 2. Every model is made in code from simple shapes. Signs are drawn on a canvas. |
| **Speed** | Still scenery is merged into instanced draws, tile by tile. |
| **Physics** | Written for this game. It moves in fixed steps, 120 a second, and the picture is interpolated between them. |
| **Sound** | Engine, purring, bells and piano are synthesized while you play. There are no recordings. |
| **Page** | Plain HTML and CSS. No framework, account or tracking. |
| **Hosting** | Static files on Cloudflare Workers. |
| **Checks** | 13 tests with Node’s own test runner. |

A few things I’m fond of:

- **The camera sees where you’re going.** It works out how wide the shot must be to keep the next second and a half of road in frame. The tests check it at every degree of the compass, at five speeds and on five screen shapes.
- **You don’t lose yourself behind a building.** The hidden part of the rider is drawn over it as a gold outline with hatching.
- **Feet stay where they land.** Each shoe is planted during a step and doesn’t slide. So are the cat’s paws.
- **You can miss.** The basketball gets its speed when you let go. After that it’s gravity, rim and backboard.

### Who wrote it

The idea, the places, the story and the final say are mine. The code was written by coding agents. GPT-6.3 Astra built the game in Codex over three rounds, and between rounds I played it and sent back notes. Claude Opus 5.6 takes care of small changes and releases. The [whole history](https://github.com/LucaTamSapienza/tiny-rome/commits/main) is here.

## Run it

You need Node.js 22 or newer.

```sh
npm ci && npm start
```

On macOS it opens Safari. Elsewhere, open the address printed in the terminal.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the same server without opening a browser, on port 5179. |
| `npm run phone` | Serves the game to a phone on the same Wi-Fi, over plain HTTP. Use a network you trust. |
| `npm run build` | Writes the static site into `dist`. |
| `npm test` | Builds, then checks camera, steps, steering, characters and shots. |

The public address is `homepage` in `package.json`. The build copies it into the link preview, so a new domain is a one-line change.

<details>
<summary><b>All the controls</b></summary>

<br />

| Action | Keyboard | Touch | Gamepad |
|---|---|---|---|
| Move | WASD or arrows | Hold anywhere and slide | Left stick |
| Run or boost | Shift | Slide all the way | Right trigger |
| Jump or brake | Space | Jump or Brake | A |
| Ride, get off, interact | E | Action button | X |
| Use the vehicle even near an activity | F | Move away from the activity | Left bumper |
| Wheelie | Q | Hold Wheelie | Right bumper |
| Horn | H | Tap the scooter | B |
| Map | M, then arrows and Enter | Map, then a place | Y, then D-pad and X |
| Open a visible LinkedIn profile | L | LinkedIn ↗ | Press the right stick |
| Pass the ball back | Q | Pass back | B |
| Go home | R | Reset, if stuck | Left trigger |

On the map, drag to pan and scroll or pinch to zoom. The keys are +, − and 0. Your best lap around the Colosseum stays in your browser. Reload to start a new game.

</details>

## Thanks

To [Bruno Simon](https://bruno-simon.com), whose portfolio showed me that you can explore someone’s work by driving through it. No code or models come from it. Everything else is in the [credits](CREDITS.md).

Code under the [MIT licence](LICENSE).

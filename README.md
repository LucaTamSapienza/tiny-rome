# Tiny Rome

A city on Luca Tam’s desk, a silver scooter, and a cat who took a PC apart. Find eight components in any order, or just see how much damage you can get away with.

## Play

Use Node.js 22 or newer and npm. From this directory run

```sh
npm ci && npm start
```

On macOS this opens Safari. Elsewhere open the loopback address printed in the terminal. Stop with Ctrl+C. For a server without a browser launch, use `npm run dev`. The default port is 5179.

For a phone preview, connect both devices to the same trusted Wi-Fi network. Run `npm run phone` and open the printed address in Safari on the phone. This separate command serves the game to devices on that network over HTTP on port 5180. Press Ctrl+C when finished.

**See my work** opens the text edition with project links and contact details. It also works without JavaScript or WebGL 2.

## Controls

| Action | Keyboard | Touch | Standard gamepad |
|---|---|---|---|
| Move relative to the screen | WASD or arrows | Hold anywhere and slide | Left stick |
| Run or boost | Shift | Full deflection | Right trigger |
| Jump or drift | Space | Jump or Brake | A |
| Ride, dismount or interact | E | Action button | X |
| Use the vehicle even near an activity | F | Move clear of the activity | Left bumper |
| Hold a wheelie on either scooter | Q | Hold Wheelie | Right bumper |
| Horn | H | Tap the scooter | B |
| Visit a place | M, then arrows and Enter | Map, then a place | Y, then D-pad and X |
| Open a visible LinkedIn profile | L | LinkedIn ↗ | Press the right stick |
| Pass the ball back | Q | Pass back | B |
| Return home | R | Reset if stuck | Left trigger |

On the map drag to pan, scroll or pinch to zoom, and use the corners button to see the whole desk again. The keyboard equivalents for zoom and overview are +, − and 0. Select a pin or open **Places** to travel. Press M again to return to the same spot.

At Martes, greet the six people with diamonds, draw something and make a basket. A green diamond means you are close enough to say hello. The visiting trainers and camera operator at Fax & Figli are optional. A profile opens in a new tab only when you choose it.

Greet the coach, choose **Take ball** and walk to a spot in front of the hoop. Hold E, X on a controller or **Aim** on screen. Release in the green zone. You can also tap once to aim and again to shoot. The window narrows as you step back. The ball comes back to you on a miss.

On the office whiteboard, draw with a mouse, touch or the left stick. Choose **Hang it up** or press X on a controller. The best lap stays in this browser. Reload to start a new game.

## Build and check

`npm run build` writes a self-contained static site into `dist`. Serve that directory over HTTP. The game uses local ES modules, with no asset service, account or API key. The server serves only the game files, the credits and the three.js distribution.

The public address is `homepage` in `package.json`. The build writes it into the canonical link and the social preview, so a new domain is a one-line change.

`npm test` builds and runs the camera, foot contact, handlebar alignment, movement, character and shot checks. The world uses seed 160 and a 120 Hz physics step. The tests project the ground ahead at five speeds, five viewport shapes, seven camera offsets and every integer bearing. They use a local ground plane. Check scenery occlusion, the intro, all eight tasks, the ending and touch input in a real browser as well.

## Thanks

Bruno Simon’s portfolio inspired the camera and the idea of exploring someone’s work by driving. See [credits](CREDITS.md).

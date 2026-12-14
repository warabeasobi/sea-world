# Into the Deep

A scroll-driven journey from the surface to Challenger Deep. Open `index.html` in a modern browser or serve this directory on a static host. No build, package installation, account, or API key is required. For local development with Python installed, run `python3 -m http.server 3000` from this directory.

Scroll, swipe, press the up and down arrows, or use the dive menu to jump to a stop. Tap a creature or the portraits in the bottom corner to inspect the 19 animals. Select numbered markers, hold and drag the magnifying lens, or use the left and right arrows to change species. **Field notes** includes sources. Try switching off the light at 550 m and 1,200 m, or trigger the Atolla jellyfish’s flash at 800 m. **Field guide** lists animals, milestones and zones. Sound is optional and synthesized in the browser.

## How the dive works

- `expedition.js` defines the stops. The scale varies between them to give even short depth intervals room to read. The gauge interpolates depths and pauses at the anchors.
- This is a composite profile across different oceans. Animal placements are representative, including bottom dwellers shown on continental slopes or the seafloor. Zone boundaries are approximate. The artwork is AI-generated, lit for clarity and not to scale.
- `references.js` supplies the source list shown for each topic. External links require Internet access. The dive itself only uses local resources.
- `species.js` places two selectable features on each illustration in the creature explorer. Their coordinates are percentages of the source artwork.
- `ocean.js` renders the shoals, light shafts and marine snow with Three.js. Move the pointer near the fish or tap the water for a simulated burst of bioluminescence. The reading experience works without WebGL2 and respects reduced motion. `app.js` handles scroll, navigation, notes and audio.
- `vendor/` contains a bundled subset of Three.js r180 (MIT), DM Sans and Newsreader (OFL), with their licenses.

## Smoke check

1. At 0 m, select **Humpback whale**. Confirm the notes and source appear, then close the panel.
2. From the dive menu, select **USS Johnston**. The gauge should read 6,456 m in the Hadal Zone.
3. Press End. Check for **Challenger Deep** at 10,935 m, then select **Back to surface** to return to 0 m.

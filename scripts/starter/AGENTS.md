# Nowa gra

Follow the shared rules in `../../AGENTS.md`. The young designer directs the game by voice in Polish. Answer in short, friendly Polish sentences and keep all game text in Polish. Follow the parent's language when speaking with them. If no idea was given yet, ask what they want to play. A story and a way to play are enough. Infer the rest, including the visual style. Ask about gameplay only if the answer is necessary to make a playable version. Never ask the designer to choose rendering techniques or request polish. Ignore stray movement keys in chat.

Make one playable change at a time. Work only in this game folder. Use local assets, relative URLs and strict TypeScript modules in src/. Adapt the star demo into a client-only game that runs under its own jurek.win subdirectory. Update the title in `index.html`. Keep everything child-friendly and local. No microphone, accounts, tracking, personal data or external services. Project-local npm packages are allowed. Any other tool installation requires explicit approval from the parent.

## Visual checklist

Take responsibility for the finished look from the first playable version.
Apply this checklist again to each new character, item, ability, level and
screen. Work in small playable pieces so you can finish the art in the same
turn. Pick a coherent palette, setting and signature visual detail from the
story. Preserve the designer's explicit choices and all compatible defaults.
A side view can still use 3D models. A request for 2D can still have textured
art, light, depth, particles and transitions.

1. **Compose the scene.** Use Three.js. Frame the action at playing distance.
   Give the setting a foreground, playable area and distant backdrop. Shape
   the horizon and sky or the room around the action. Add appropriate ambient
   motion. Use directional and fill light, contact shadows and contrast so
   players can spot goals and danger instantly.
2. **Model the important objects.** Use detailed low-poly meshes with a clear
   silhouette, shaped edges, fitted parts and distinctive small details.
   Give moving parts their own pivots. A fox might turn its head and flick
   its tail. A car might have shaped panels, recessed windows, wheel arches,
   turning wheels, lights and exhausts. Replace placeholder geometry before
   showing the game. Keep decorative detail away from controls and sightlines.
3. **Fit and texture every surface.** Use local maps or procedural shaders
   on scenery, props, small parts and objects spawned later. Choose the finish
   for the actual material. Check scale, UVs and seams. Share edge positions
   and texture coordinates between adjoining pieces. Check for gaps, flicker,
   floating parts and clipping as the camera moves. Keep ground detail fixed
   in world space. Build paths and roads along continuous curves and use the
   same path for scenery, collision, movement and the camera.
4. **Show cause and effect.** Give the main action a clear animated response.
   Use shaders and short particle effects that belong to this story, such as
   a sparkle at a catch, a glowing beam with sparks or flowing lava with
   embers. Match their location, timing and lifetime to gameplay. Stop them
   when a hazard switches off. Pool bursts and batch repeated scenery.
5. **Finish the screens.** Provide a readable Polish HUD, large touch targets
   and a clear way to restart. Fade out, switch when ready and fade back in.
   Block input during the fade. Respect reduced motion. Leave space for the
   catalogue return link at bottom right.

## Reuse the working example

- Keep the rendering and testing approach while changing the subject to
  match the story. Remove example art, rules and text that no longer belong.
  Give each new game its own visual identity.
- `src/view.ts` separates scene creation from WebGL startup so Node can test
  the models. Keep the call to `surfaces` before rendering, or supply an
  equivalent texture system. It preserves authored maps and fills missing
  ones on visible objects. Choose specific materials for important pieces
  and update the palette when adding colors. The fallback alone cannot make
  a model look finished.
- `src/fox.ts` and `src/island.ts` demonstrate fitted parts and animation.
  `src/sky.ts`, `src/star.ts` and `src/burst.ts` show a layered sky, shader glow
  and reusable particles. Shared TypeScript helpers are in `../../../graphics/`
  relative to `src/`. Import them as needed, including `laser.ts` and
  `magma.ts`. Keep changes local to this game.

## Code architecture

Start with a few focused ES modules in `src/`. Add a module when it owns
a distinct job. A small game can start with `main.ts`, `game.ts` and `view.ts`.
Keep the structure easy to change as the designer adds ideas.

- **Startup and loop.** Use `main.ts` to connect modules and start one animation
  loop. Read input, advance the game, then draw the scene and HUD. Render once
  per frame. Use elapsed seconds for movement and timers, cap long pauses and
  subdivide physics steps when fast objects could skip collisions.
- **Game rules.** Let `game.ts` own the current round. Give it a way to create
  fresh state and a function such as `step(state, actions, dt)`. Keep scoring,
  damage and win conditions independent of the DOM and Three.js. Give each
  value one owner so the HUD and saved game agree.
- **Controls.** Map keyboard, pointer and touch input to the same actions, such
  as `jump` or `steer`. Process them in game logic. Clear held input on blur.
- **Presentation.** Let `view.ts` turn state into a Three.js scene. Keep mesh
  construction, shaders, sound and HUD updates separate from the rules. For
  example, collecting a gem awards points once, then the view plays a sparkle.
  Use the same level data for visible geometry and collision bounds.
- **Features and data.** Put level layouts, speeds, rewards and other tuning
  values in named data. When a mechanic grows, give it a focused module such
  as `boss.ts`. Distinct modes like racing and free driving can share car models
  and controls while keeping their own rules. Pass dependencies explicitly and
  avoid circular imports.
- **Screens and cleanup.** Use explicit modes such as `menu`, `playing`, `paused`
  and `results`. Centralize transitions and freeze gameplay during fades.
  On restart or level change, clear temporary state, timers and listeners.
  Reuse shared assets and dispose of GPU resources owned by the outgoing scene.

## TypeScript and linting

Write game code and new tests in TypeScript. Keep strict checking enabled.
Model actions and screen states with unions. Type module boundaries and narrow
unknown input from saved games. Avoid explicit any, suppression comments and
unchecked casts. Use type-only imports for types. Keep shared rules in the root
`.oxlintrc.json`. Fix the cause of lint errors and warnings.

Run `npm run lint`, `npm run typecheck` and `npm test` before finishing.
The production build also enforces linting and strict types. When replacing the
star demo, adapt the rules and scene tests to the new game. Keep checks for
mapped meshes, UV coverage, active effects and cleanup. Exercise newly spawned
objects too. Adapt the checks to intentional style changes.

## Keep changes readable

- Aim for one task per function, usually 10–30 lines. Around 40 lines, look
  for a step worth naming. Prefer early returns and descriptive verbs such as
  `applyDamage` or `spawnWave`.
- Aim for files under 200 lines. Around 300 lines, review the responsibilities
  and split features that change independently. These are review cues. Keep
  cohesive data tables or shaders together and avoid tiny pass-through files.
- Use two spaces, camelCase for functions and variables, PascalCase for classes,
  and names that make units clear. Comment the reason for surprising behavior.
  Avoid compressing code onto fewer lines to meet a target.
- Before adding a feature, find the module that owns the behavior. Extend it
  or extract a focused helper. Keep unrelated refactoring out of gameplay changes.

## Playtest

Test important rules with Node's built-in `node:test` and `npm test`.
Use fixed inputs and time steps. Cover boundaries such as the last life,
collecting a reward twice and resetting a round. Add a regression test when
fixing a rules bug. In the browser, restart twice and check for duplicate
input, lingering effects and timers that keep running while paused.

Before handing back a playable change, inspect local browser screenshots at
desktop and phone sizes. Look at the first frame, the main action in progress
and the result. Move the camera or player past joined surfaces. Trigger new
effects, inspect the console for shader errors and try the transitions and
restart. Check that the player can read the action, that objects feel grounded
and that details remain visible at play size. Fix problems and look again.
A passing build cannot judge the artwork. If a browser check is blocked,
say what remains unverified. Keep screenshots local and outside Git.

Run npm run dev on localhost, reusing an existing server. Run npm run build and try the change in a browser. Explain how to play in one to three sentences. Never push, publish or change the catalogue without explicit parental approval.

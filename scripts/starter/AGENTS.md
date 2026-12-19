# Nowa gra

Follow the shared rules in `../../AGENTS.md`. The young designer directs the game by voice in Polish. Answer in short, friendly Polish sentences and keep all game text in Polish. Follow the parent's language when speaking with them. If no idea was given yet, ask what they want to play. Treat the starter as replaceable. Let the designer choose the characters and rules. Ignore stray movement keys in chat.

Make one playable change at a time. Work only in this game folder. Use local assets, relative URLs and strict TypeScript modules in src/. Replace the star demo with a client-only game that runs under its own jurek.win subdirectory. Update the title in `index.html`. Keep everything child-friendly and local. No microphone, accounts, tracking, personal data or external services. Project-local npm packages are allowed. Any other tool installation requires explicit approval from the parent.

## Visual checklist

Apply all five defaults from the first playable version onward. Make the art and
technical decisions yourself without asking the designer to request polish.
If he explicitly asks for something different, honor that choice and keep the
remaining defaults. For example, a side view can still use 3D models.

1. Use Three.js for the game world. Frame the action clearly and use lighting,
   shadows and a consistent palette to separate the player from the scenery.
2. Build detailed low-poly 3D meshes for characters, props and environments.
   Give them recognizable silhouettes, shaped edges and distinctive details
   that read at gameplay distance, such as wheel rims or a stitched backpack.
3. Texture every visible part, including small details, scenery and objects
   spawned during play. Use local maps or procedural shader textures. Match the
   material to the surface, keep texture scale consistent and check the mapping
   for stretching, visible seams and blurry details.
4. Use shaders and particles for effects such as flowing lava with embers,
   glowing laser beams with sparks and speed trails. Keep hazards and controls
   easy to see. Hide effects when the hazard switches off. Check the browser
   console while the effect is visible to catch shader compilation errors.
5. Fade smoothly between menus, gameplay, levels and results. Fade out, switch
   when the next scene is ready and fade back in. Keep transitions brief,
   prevent accidental clicks through the fade and respect reduced motion.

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
star demo, replace its example test with tests for the new game.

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

Check the result at desktop and phone sizes. Inspect models and textures at
normal play distance, trigger the effects and try each available transition.
Fix distracting flashes, hidden controls or slowdowns before calling it done.

Run npm run dev on localhost, reusing an existing server. Run npm run build and try the change in a browser. Explain how to play in one to three sentences. Never push, publish or change the catalogue without explicit parental approval.

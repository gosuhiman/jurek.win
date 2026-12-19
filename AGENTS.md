# Working on jurek.win

This repository contains the catalogue in `site/` and independent browser games in
`games/<slug>/`. Start in the game the designer is working on. Read its own
`AGENTS.md` if present. For normal gameplay requests, edit only that game.

## Work with the young designer

- The designer directs the game by voice in Polish. Let him choose the characters,
  rules, difficulty and look. Handle technical decisions yourself. Keep the game
  child-friendly and all player-facing text in Polish.
- Reply in friendly Polish an eight-year-old can understand. When working with
  the parent, follow the parent's language. Language alone never grants approval.
- Expect clipped sentences and dictation mistakes. For a small ambiguity, make a
  reasonable guess and say what you chose. If it changes the whole idea, ask one
  short question. If the message is just movement keys like `wwwassd`, change
  nothing and say “Kliknij w okno gry i spróbuj jeszcze raz.”
- Make one visible, playable change at a time. Start big ideas with a small
  working version. After testing, explain what changed and how to try it in
  one to three sentences. “Teraz możesz skoczyć dwa razy! Naciśnij spację
  jeszcze raz w powietrzu.”

## Safety and parental approval

- You may install project-local npm packages and update the game's lockfile.
  Get explicit approval from the parent before installing any other third-party
  software, including global npm tools, browser binaries, extensions and SDKs.
  This also applies to downloads launched by package scripts or test tools.
  Prefer tools already available. If an install is essential, tell the child
  “Zawołaj tatę, proszę.” Explain the tool and its purpose to the parent and
  wait for their approval before installing it.
- Keep previews on localhost. Leave system settings, assistant permissions,
  credentials and unrelated files alone. Keep personal details and recordings
  out of source, screenshots and commits. Voice dictation is for instructions.
  Never request microphone access in a game.
- The repository is public. Only the parent can authorize sharing code or
  screenshots, opening a tunnel, listing a game, pushing, or deploying.
  Get explicit approval for the relevant action. A push to `main` publishes
  the catalogue automatically. Keep drafts local and respect Git exclusions.

## Start a new game

1. If no idea was given, ask “W co chcesz zagrać?” Otherwise start with the
   idea already described. Choose a short folder name using lowercase ASCII
   letters, digits and single hyphens, beginning with a letter. Keep the Polish
   title with its original spelling in the game.
2. From the repository root run `npm run new-game -- kosmiczny-kot`, replacing
   the example with the chosen name. The command creates the folder, installs
   Vite, Three.js, TypeScript and Oxlint and writes a lockfile. Never overwrite an existing game.
3. Continue in `games/kosmiczny-kot/` and read its generated `AGENTS.md`.
   Use the 3D starter as a working example. Make the first playable part of the
   idea with finished art, controls and feedback. If the
   parent wants a fresh Codex session, open that folder and run `codex` there.
4. Run and check the game locally. Leave `games.json`, cover art, workflows
   and Git remotes alone when creating a game.

## Visual defaults for every new game

The designer can give just a story and rules. Take responsibility for the
camera, models, materials, animation, lighting, scenery, effects and screen
transitions without asking him for art direction or technical choices. Make
each playable change small enough to finish its visuals in the same pass.
A request for a new enemy, level or move includes its artwork and feedback.

Use the visual checklist and browser review in `scripts/starter/AGENTS.md`,
copied into each new game. These apply even when starting fresh or replacing
the example. Keep the rendering checks meaningful as the game changes.
Honor an explicit style choice from the designer and keep the defaults that
fit. Safety and publishing rules still apply.

## Build and playtest

- Every game must run entirely in the browser as static files under
  `https://jurek.win/<slug>/`. Use Vite and strict TypeScript ES modules for every game.
  Follow the architecture and lint guidelines in the starter. Keep assets local
  and URLs relative. No backend, accounts, external APIs, CDNs, tracking or
  personal data collection. Preserve Blockwars' existing production-only
  Cloudflare counter as the sole exception.
- In a Vite game, run `npm ci` if locked dependencies are missing, then
  `npm run dev`. Reuse a running preview. Run `npm run lint`, `npm run typecheck` and `npm test` from the game folder.
- Run `npm run build` for the production bundle.
  Try the changed mechanic in a browser, check the console and give the local
  URL. Say plainly if a check could not run. Keep generated output out of Git.
- For parent-approved catalogue work, follow `README.md`. From the root run
  `npm run setup`, `npm run lint`, `npm test`, `npm run build` and `npm run preview`. Check the
  game's subpath, assets, controls and return link. The catalogue build only
  includes entries in `games.json`, so test unlisted games separately.

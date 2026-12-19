# Repository Guidelines

## Working with the designers

The designers describe their game to Codex by voice in Polish. Answer in plain Polish and keep the interface in Polish. Make one visible change at a time and explain how to try it. If speech recognition makes the idea unclear, ask one short question. Voice is for directing development. Keep microphone access out of the game.

## Safety and sharing

Keep the server on localhost. Never deploy, publish, push remotely, or open a public tunnel without explicit parental approval for that action. Project-local npm packages are allowed. Any other tool installation requires explicit parental approval. Keep names, voice recordings, and credentials out of the project.

## Structure and commands

Use `index.html` for the interface and styles and `src/main.ts` to connect the scene, simulation and input modules. Generate crystals with geometry. Put future original assets in `public/`.

Run `npm install` for dependencies, `npm run dev` for local play, and `npm run build` to check the build in `dist/`. Keep generated files out of Git.

## Style and tests

Use strict TypeScript modules, two spaces, camelCase functions and PascalCase classes. Run npm test and npm run build for rules, lint, types and packaging. Test with mouse and touch. Start a round, mine a block, shoot at a zombie and open the shop. Resize the browser and check for console errors.

## Commits and review

Use short imperative subjects such as `Add green crystals`. For parent-approved pull requests, explain what changed, link related issues, list checks, and include a game-only screenshot for visual changes.

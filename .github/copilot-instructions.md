# Copilot instructions for TS-Discord-Bot

This project is a TypeScript-based Discord bot run with `bun` and organized into small modules (application, resources, modules, classes). Use these notes to make focused, safe edits.

- **Big picture:** The entrypoint is `start.ts` which calls `main(botIndex, debugging)` exported from the `application` module. `application/application.ts` initializes `client`, `cli`, and `database` and performs startup tasks (auto-update of `eventTypes`, DB auth, bot login).

- **Runtime & developer commands:** The project uses `bun` as runtime. Helpful commands (preferred):
    - `bun .` or `npm run start` — start the bot (`start` script in `package.json`).
    - `bun install` — install dependencies.
    - `bun test` or `bun run test:ci` — run the test suite (CI runs `bun run test:ci`).
    - `bun run typecheck` — run TypeScript checks (`tsc --noEmit`).
    - `bun run format` — run Prettier to auto-format the repo.
    - `bun run format:check` — check formatting (used by CI).
    - Legacy/alternate: `bun temp/test.ts` exists as a project-specific script (`bun run test` in `package.json` previously pointed here); prefer the Bun test runner (`bun test`) and the `test:ci` script for CI.

- **Important import aliases:** `package.json` defines several import aliases to simplify cross-module imports. Current aliases include: - `#application` → `./application/index.ts` - `#extensions` → `./extensions/index.ts` - `#classes` → `./classes/index.ts` - `#modules/*` → `./modules/*/index.ts` - `#types` → `./types/index.ts` - `#variables` → `./resources/variables.ts`

    When editing files, prefer these aliases (e.g. `import main from "#application"`) so bundling and runtime resolution remain consistent. If you add or move modules, update imports to use the aliases where appropriate rather than relative paths.

- **Configuration & secrets:** Configuration is assembled in `resources/variables.ts` from `configuration/*.json`. Tokens and regexes are stored in `configuration/discord.json` and compiled (e.g. `tokenRegex` → `RegExp`). Bot entries may be an array (`configuration.bot.botData`) or a single object; code supports rotation and iteration — be careful when changing token handling logic.

- **Database:** Database connection is optional. `application` initializes Sequelize only if `configuration.database` exists. See `configuration/database.json` and `application/application.ts` for DB lifecycle and authentication logic.

- **CLI & console commands:** The active CLI implementation now lives in `modules/cli` (preferred). The `modules/cli` handler provides a modern TUI built on `@opentui/core` with windowing, menus, and a typed command collection. Primary exports and files:

       - `modules/cli` — main module; default export is `ConsoleHandler` and named exports include `CLIView` and `ButtonRenderable`.
       - `modules/cli/classes/ConsoleHandler.ts` — the current console handler implementation (creates renderer, windows, menus, log storage, and command collection).
       - `modules/cli/classes/CLIView.ts`, `ButtonRenderable.ts`, `ButtonGroupRenderable.ts` — UI building blocks used by the handler.

    Notes and usage:

       - Initialization: create an instance with `new ConsoleHandler(overwriteConsole?: boolean)`; the constructor initializes the `CliRenderer`, loads windows from `configuration.paths.windows`, reads commands via `modules/fileReader/readFiles()`, and wires logging overrides if `overwriteConsole` is true.

       - Features: windowed TUI, context menus, persisted logs, built-in save/clear helpers, and a `commands` collection (`Collection<string, ConsoleCommand>`) that the application can access and update.

       - Commands & windows: windows are loaded from the path at `configuration.paths.windows`. Commands are loaded via `readFiles` from the configured `configuration.paths.consoleCommandsPath` and stored in the handler's `commands` collection; call the handler's `updateCommands()` to reload.

       - Logging: `ConsoleHandler.log/debug/info/error/warn` append styled, timestamped entries to the internal log store and can trigger saving to disk. The handler replaces global `console` methods only if requested.

    Deprecated/legacy code:

       - The `classes/cli` folder contains the older CLI implementation and debugging/line-mode logic (readline-based). It is no longer used by the application and should be considered legacy. Prefer modifying or extending `modules/cli` for CLI behavior.

- **Event & interaction update flow:** On startup the app calls `updateFiles(["eventTypes"])` from `modules/update`. Many runtime resources (event types, interaction types, application commands, components, modals) are stored under `resources/` and kept in memory collections exported from `resources/variables.ts`.

- **Logging & errors:** The project uses a `modules/notification` helper (`notify`) for logging and error reporting. Use that instead of ad-hoc console output to remain consistent.

- **File loading conventions:** The codebase uses `modules/fileReader/readFiles` for dynamic loading. When adding new command/event files, follow existing templates in `resources/*/templates/` so automatic loaders pick them up.

- **Patterns to preserve when editing:**
    - Avoid changing how `configuration.bot.botData` is checked/iterated — the codebase expects both array and single-object shapes.
    - Keep `tokenRegex` usage intact when validating login tokens.
    - Use the `notify` module for user-facing messages and errors.
    - Respect `imports` alias in `package.json` when adding or moving modules.

- **Quick file references (start here when exploring):**
    - `start.ts` — small entry wrapper that calls the main app
    - `application/application.ts` — main initialization, client/DB/CLI lifecycle
    - `resources/variables.ts` — assembled configuration and in-memory collections
    - `classes/cli/CommandHandler.ts` — console command parsing & validation
    - `configuration/discord.json` — token regex and Discord-related limits
    - `modules/update` and `modules/fileReader` — update/load workflow

If anything above is unclear or you want deeper examples (typical command file, an event handler template, or how to run the app with a local DB), tell me which area to expand and I'll update this file.

---

## CI & Testing (added)

- **Runtime & CI:** The project uses `bun` for runtime and CI. A GitHub Actions workflow lives at `.github/workflows/ci.yml` and performs the following on push/PR:
    - installs with `bun install`
    - runs `bun run typecheck` (TypeScript `tsc --noEmit`)
    - runs `bun run format:check` (Prettier)
    - runs tests with Bun's test runner via `bun run test:ci` (runs `bun test`).

- **Scripts added:** See `package.json` for the exact scripts. Useful ones:
    - `bun run typecheck` — run `tsc --noEmit` to type-check the workspace
    - `bun run format` — run Prettier to auto-format the repo
    - `bun run format:check` — check formatting (CI uses this)
    - `bun run test:ci` — run Bun's test runner (what CI runs)

- **Tests folder:** New tests live in `tests/` and use Bun's built-in test harness. When adding tests prefer small, deterministic unit tests that don't require the Discord client.

- **Local commands:** To run checks locally:

```
bun install
bun run typecheck
bun run format:check
bun run test:ci
```

If you'd like, I can add ESLint and a `lint` job, expand the test suite to cover more modules (e.g. `cooldownValidator` with mocked interactions), or run `bun run format` to apply formatting across the repo now.

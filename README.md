# uiEditor

Initial scaffold for the UI editor project.

## Project Structure

- `src/`: application source code by feature/module.
- `tests/`: unit/integration tests mirroring `src/` paths.
- `assets/`: static files (images, icons, sample data).
- `docs/`: architecture notes and contributor documentation.

## Commands

- `npm run dev`: run the TypeScript entrypoint in watch mode.
- `npm test`: run test suite with Vitest.
- `npm run lint`: run ESLint for the repository.
- `npm run build`: compile TypeScript into `dist/`.
- `npm run format`: apply Prettier formatting.
- `npm run format:check`: verify formatting without writing files.

## Setup

1. Install dependencies: `npm install`
2. Start development: `npm run dev`

## CI Contract

Keep CI commands identical to local commands:
- `npm run lint`
- `npm test`
- `npm run build`

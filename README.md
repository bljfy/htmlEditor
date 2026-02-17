# uiEditor

Initial scaffold for the UI editor project.

## Project Structure

- `src/`: application source code by feature/module.
- `tests/`: unit/integration tests mirroring `src/` paths.
- `assets/`: static files (images, icons, sample data).
- `docs/`: architecture notes and contributor documentation.

## Commands

- `npm install`: install dependencies.
- `npm run dev`: start Vite development server.
- `npm test`: run test suite with Vitest.
- `npm run lint`: run ESLint for the repository.
- `npm run typecheck`: run TypeScript type checks.
- `npm run build`: build production assets with Vite into `dist/`.
- `npm run format`: apply Prettier formatting.
- `npm run format:check`: verify formatting without writing files.

## Setup

1. Install dependencies: `npm install`.
2. Start development server: `npm run dev`.

## CI Contract

Keep CI commands identical to local commands:
- `npm run lint`
- `npm test`
- `npm run typecheck`
- `npm run build`

## GitHub Pages Deploy

1. Push this repository to GitHub.
2. In repository settings, open `Pages`.
3. Set `Build and deployment` source to `GitHub Actions`.
4. Push to `master` branch to trigger deploy workflow.

## MVP Status

Implemented:
- HTML source input and local file upload.
- Visual preview with clickable text/image targets.
- Text content editing and image `src` replacement.
- Deterministic unit and UI tests for all implemented features.

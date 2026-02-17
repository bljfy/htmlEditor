# Repository Guidelines
语言全程使用中文
# 设计综述:
本项目旨在构建一个基于web的可视化html编辑器,首先要求用户上传html的文件提供html文件的可视化预览和html文件上的文字/图片的编辑功能.用户通过点击相应的文字或者图片,然后就可以编辑文字的内容或者替换图片.
# 技术栈:
- 前端: React + TypeScript + Tailwind CSS
无需后端存储,所有功能都在前端实现,用户可以通过浏览器直接使用.
#实现原理:
-大概就只是通过搜索和替换文字或者图片的src属性来实现的,用户点击文字或者图片后,就会弹出一个输入框,用户输入新的内容或者选择新的图片后,就会更新html文件中的相应部分,然后重新渲染预览.
## Project Structure & Module Organization
This repository is currently a clean scaffold. As you add code, keep the layout predictable:
- `src/`: application source code, organized by feature/module.
- `tests/`: unit/integration tests mirroring `src/` paths.
- `assets/`: static files (images, icons, sample data).
- `docs/`: design notes, architecture decisions, and contributor docs.

Example:
- `src/editor/canvas.ts`
- `tests/editor/canvas.test.ts`

## Build, Test, and Development Commands
No build system is configured yet. When introducing one, expose a minimal, consistent command set (for example via `Makefile` or `package.json` scripts):
- `npm run dev` (or equivalent): start local development server.
- `npm test`: run all automated tests.
- `npm run lint`: run static analysis and style checks.
- `npm run build`: produce a production build.

Document any new command in `README.md` and keep CI commands identical to local commands.

## Coding Style & Naming Conventions
- Indentation: 2 spaces for JSON/YAML/Markdown; follow language defaults elsewhere.
- Naming: `kebab-case` for files/directories, `camelCase` for variables/functions, `PascalCase` for classes/components.
- Keep modules focused and small; avoid cross-module circular dependencies.
- Use automated formatters/linters once configured (for example, Prettier + ESLint for JS/TS).

## Testing Guidelines
- Place tests under `tests/` with paths matching `src/`.
- Test file patterns: `*.test.*` or `*.spec.*`.
- Prefer deterministic tests with explicit setup/teardown.
- Add regression tests for bug fixes before merging.

## Commit & Pull Request Guidelines
This workspace currently has no commit history, so use Conventional Commits moving forward:
- `feat: add canvas zoom controls`
- `fix: prevent null pointer in selection handler`
- `docs: add setup instructions`

PRs should include:
- Clear summary of what changed and why.
- Linked issue/ticket when applicable.
- Test evidence (command output or checklist).
- Screenshots/GIFs for UI changes.

## Security & Configuration Tips
- Never commit secrets; use `.env.local` and provide `.env.example`.
- Keep dependencies pinned and review updates regularly.
- Validate external input at module boundaries.

# Contributing to Typing FreeX Website

Thank you for helping improve the official Typing FreeX website.

## Coding Standards
- Read [`AGENTS.md`](AGENTS.md) before opening a pull request.
- Keep modules small, focused, and strictly typed in English.
- Keep static sections in `.astro` (zero client JS) and reserve Svelte 5 Runes for genuine interactive islands.

## Pre-PR Checklist
1. `pnpm license:check` passes (run `pnpm license:add` if you added new source files).
2. `pnpm check` passes with zero TypeScript or Astro errors.
3. `pnpm test` passes all unit tests.
4. `pnpm build` completes cleanly.

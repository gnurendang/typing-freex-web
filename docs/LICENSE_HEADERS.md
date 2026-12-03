# SPDX AGPL-3.0-only License Header Management

Every source file in this repository carries the canonical header defined in `license-header.txt`:

```text
Typing FreeX — Official Website
Copyright (C) 2026 Typing FreeX Contributors
SPDX-License-Identifier: AGPL-3.0-only
```

## Tooling
- **`google/addlicense@v1.2.0`**: Handles `.ts`, `.js`, `.mjs`, `.css`, `.sh`, `.yml`, `.yaml`, and `.toml` files while excluding `node_modules/`, `dist/`, `.astro/`, `.vercel/`, `.netlify/`, `*.json`, `*.md`, `*.txt`, and binary media (`*.webp`, `*.svg`, `*.png`).
- **`scripts/license-markup.mjs`**: Handles `.astro` (inside `---` frontmatter) and `.svelte` (HTML comment header) files cleanly without breaking compilers.

## Usage
```bash
# Install google/addlicense (requires Go)
go install github.com/google/addlicense@v1.2.0

# Audit all source files (fails with non-zero exit code if any header is missing)
pnpm license:check

# Automatically inject missing headers
pnpm license:add
```

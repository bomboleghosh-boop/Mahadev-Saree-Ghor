---
name: Object Storage Web Lib Build Fix
description: When using object-storage-web as a composite lib, the lib itself needs Uppy and React as devDependencies.
---

## Rule

When `lib/object-storage-web` is added as a composite lib (tsc --build) and referenced from a frontend artifact, the lib must have its own `devDependencies` for `@uppy/aws-s3`, `@uppy/core`, `@uppy/react`, `react`, and `@types/react`.

**Why:** `tsc --build` compiles the lib independently. Even though the consuming app (mahadev-store) has these packages installed, the lib's own compilation context doesn't see them. Without them installed in the lib's own node_modules, tsc reports TS2307 "Cannot find module" errors for every Uppy and React import.

**How to apply:** Run `pnpm --filter @workspace/object-storage-web add --save-dev @uppy/aws-s3@^5.0.0 @uppy/core@^5.0.0 @uppy/react@^5.0.0 react@catalog: @types/react@catalog:` after copying the lib template.

---
name: OpenAPI Response Schema Naming Collision
description: Schema names ending in Response for an operation collide with Orval's auto-generated response types.
---

## Rule

Avoid naming component schemas `<OperationIdPascal>Response` — Orval auto-generates a type with that exact name for every operation's response. Use a different suffix like `Result`, `Payload`, or `Data`.

Example: `adminLogin` operation → do NOT name the response schema `AdminLoginResponse` (collides). Use `AdminTokenResult` instead.

**Why:** Orval emits `<OperationIdPascal>Response` as a TypeScript type into `generated/types/`. The `api-zod` barrel re-exports both `generated/api` and `generated/types` with `export *`. If two files export the same name, TypeScript throws TS2308 "has already exported a member".

**How to apply:** For every operation response schema in `components/schemas`, check that the name doesn't match `<operationIdPascal>Response`. Rename to `Result`, `Payload`, or an entity-shaped name.

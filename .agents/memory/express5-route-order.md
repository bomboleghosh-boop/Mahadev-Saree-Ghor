---
name: Express 5 Route Ordering
description: Static named sub-paths must be declared before dynamic param routes in Express 5.
---

## Rule

In Express 5, always declare static sub-routes before dynamic param routes. For example:

```typescript
router.get("/products/stats", ...)     // ✅ static first
router.get("/products/featured", ...)  // ✅ static first
router.get("/products/:id", ...)       // param route last
```

**Why:** Express matches routes in declaration order. If `/products/:id` is declared first, a request to `/products/featured` will match with `req.params.id = "featured"`, causing 404s or wrong data.

**How to apply:** When writing product/entity routers, always put aggregate/collection sub-routes (stats, featured, search, export) before the `:id` param route.

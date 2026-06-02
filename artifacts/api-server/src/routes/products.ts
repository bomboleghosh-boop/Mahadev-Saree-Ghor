import { Router, type IRouter } from "express";
import { eq, ilike, and, sql, desc } from "drizzle-orm";
import { db, productsTable } from "@workspace/db";
import {
  CreateProductBody,
  UpdateProductBody,
  GetProductParams,
  UpdateProductParams,
  DeleteProductParams,
  ListProductsQueryParams,
  GetFeaturedProductsQueryParams,
} from "@workspace/api-zod";
import { verifyAdminToken } from "../lib/auth";

const router: IRouter = Router();

router.get("/products", async (req, res): Promise<void> => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { category, search, inStock } = parsed.data;

  const conditions = [];
  if (category) {
    conditions.push(eq(productsTable.category, category));
  }
  if (inStock !== undefined) {
    conditions.push(eq(productsTable.inStock, inStock));
  }
  if (search) {
    conditions.push(
      sql`(${ilike(productsTable.name, `%${search}%`)} OR ${ilike(productsTable.nameBn, `%${search}%`)} OR ${ilike(productsTable.description, `%${search}%`)})`,
    );
  }

  const products = await db
    .select()
    .from(productsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(desc(productsTable.createdAt));

  res.json(products);
});

router.get("/products/stats", async (_req, res): Promise<void> => {
  const total = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(productsTable);

  const inStock = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(productsTable)
    .where(eq(productsTable.inStock, true));

  const outOfStock = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(productsTable)
    .where(eq(productsTable.inStock, false));

  const byCategory = await db
    .select({
      category: productsTable.category,
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(productsTable)
    .groupBy(productsTable.category)
    .orderBy(productsTable.category);

  res.json({
    total: total[0]?.count ?? 0,
    inStock: inStock[0]?.count ?? 0,
    outOfStock: outOfStock[0]?.count ?? 0,
    byCategory,
  });
});

router.get("/products/featured", async (req, res): Promise<void> => {
  const parsed = GetFeaturedProductsQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 8) : 8;

  const products = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.inStock, true))
    .orderBy(desc(productsTable.createdAt))
    .limit(limit);

  res.json(products);
});

router.get("/products/:id", async (req, res): Promise<void> => {
  const params = GetProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [product] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.id, params.data.id));

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(product);
});

router.post("/products", async (req, res): Promise<void> => {
  const authError = verifyAdminToken(req);
  if (authError) {
    res.status(401).json({ error: authError });
    return;
  }

  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { price, ...rest } = parsed.data;
  const [product] = await db
    .insert(productsTable)
    .values({ ...rest, price: String(price), inStock: rest.inStock ?? true })
    .returning();

  res.status(201).json(product);
});

router.patch("/products/:id", async (req, res): Promise<void> => {
  const authError = verifyAdminToken(req);
  if (authError) {
    res.status(401).json({ error: authError });
    return;
  }

  const params = UpdateProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = { ...parsed.data, updatedAt: new Date() };
  if (parsed.data.price !== undefined) {
    updateData.price = String(parsed.data.price);
  }

  const [product] = await db
    .update(productsTable)
    .set(updateData)
    .where(eq(productsTable.id, params.data.id))
    .returning();

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(product);
});

router.delete("/products/:id", async (req, res): Promise<void> => {
  const authError = verifyAdminToken(req);
  if (authError) {
    res.status(401).json({ error: authError });
    return;
  }

  const params = DeleteProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [product] = await db
    .delete(productsTable)
    .where(eq(productsTable.id, params.data.id))
    .returning();

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;

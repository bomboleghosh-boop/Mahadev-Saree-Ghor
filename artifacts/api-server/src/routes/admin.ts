import { Router, type IRouter } from "express";
import { AdminLoginBody } from "@workspace/api-zod";
import { checkAdminPassword, generateAdminToken } from "../lib/auth";

const router: IRouter = Router();

router.post("/admin/login", async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (!checkAdminPassword(parsed.data.password)) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }

  const token = generateAdminToken();
  res.json({ token });
});

export default router;

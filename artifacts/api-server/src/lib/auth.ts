import jwt from "jsonwebtoken";
import type { Request } from "express";

const JWT_SECRET = process.env.SESSION_SECRET ?? "mahadev-saree-ghor-secret";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin123";

export function generateAdminToken(): string {
  return jwt.sign({ role: "admin" }, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyAdminToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return "Missing authorization token";
  }
  const token = authHeader.slice(7);
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { role: string };
    if (payload.role !== "admin") {
      return "Insufficient permissions";
    }
    return null;
  } catch {
    return "Invalid or expired token";
  }
}

export function checkAdminPassword(password: string): boolean {
  return password === ADMIN_PASSWORD;
}

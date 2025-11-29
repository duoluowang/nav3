import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "./config";

export type AuthUser = { id: string; username: string };

export function signToken(user: AuthUser) {
  return jwt.sign({ sub: user.id, username: user.username }, JWT_SECRET, { expiresIn: "365d" });
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.cookies?.token;
  if (!token) {
    res.status(401).json({ message: "unauthorized" });
    return;
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { sub: string; username: string };
    (req as any).user = { id: decoded.sub, username: decoded.username };
    next();
  } catch {
    res.status(401).json({ message: "unauthorized" });
  }
}

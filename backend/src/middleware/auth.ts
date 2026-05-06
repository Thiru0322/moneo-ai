import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { prisma } from "../lib/prisma.js";

export interface AuthenticatedRequest extends Request {
  userId: string;
}

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const devUserId = req.header("x-dev-user-id");
    if (env.NODE_ENV !== "production" && devUserId) {
      (req as AuthenticatedRequest).userId = devUserId;
      return next();
    }

    const token = req.header("authorization")?.replace("Bearer ", "");
    if (!token) return res.status(401).json({ message: "Missing bearer token" });

    const payload = jwt.verify(token, env.JWT_SECRET) as { sub: string };
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || user.deletedAt) return res.status(401).json({ message: "Invalid session" });

    (req as AuthenticatedRequest).userId = user.id;
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid bearer token" });
  }
}

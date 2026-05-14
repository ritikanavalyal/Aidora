import type { RequestHandler } from "express";
import type { AuthenticatedRequest, AuthUserPayload } from "./auth";

type UserRole = AuthUserPayload["role"];

const requireRole = (role: UserRole): RequestHandler => {
  return (req, res, next) => {
    const user = (req as AuthenticatedRequest).user;
    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (user.role !== role) {
      return res.status(403).json({ message: "Forbidden" });
    }

    return next();
  };
};

export const requireNeedy = requireRole("NEEDY");
export const requireDonor = requireRole("DONOR");
export const requireAdmin = requireRole("ADMIN");

import type { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { validationResult } from "express-validator";
import type { User } from "@prisma/client";
import prisma from "../utils/prisma";
import type { AuthenticatedRequest } from "../middleware/auth";

interface RegisterRequestBody {
	name: string;
	email: string;
	password: string;
	role: "NEEDY" | "DONOR";
}

interface LoginRequestBody {
	email: string;
	password: string;
}

interface AuthUserResponse {
	id: string;
	name: string;
	email: string;
	role: string;
}

interface AuthResponse {
	user: AuthUserResponse;
}

interface LogoutResponse {
	success: boolean;
}

interface ValidationIssue {
	field: string;
	message: string;
}

interface ErrorResponse {
	message: string;
	errors?: ValidationIssue[];
}

const cookieMaxAgeMs = 7 * 24 * 60 * 60 * 1000;

const buildUserResponse = (user: User): AuthUserResponse => ({
	id: user.id,
	name: user.name,
	email: user.email,
	role: user.role
});

const buildValidationErrors = (req: Request): ValidationIssue[] => {
	const results = validationResult(req);
	return results.array().map((error) => ({
		field: error.path,
		message: String(error.msg)
	}));
};

const getJwtSecret = () => {
	const secret = process.env.JWT_SECRET;
	if (!secret) {
		throw new Error("JWT_SECRET is not set");
	}
	return secret;
};

const getCookieOptions = () => ({
	httpOnly: true,
	maxAge: cookieMaxAgeMs,
	sameSite: "lax" as const,
	secure: process.env.NODE_ENV === "production"
});

const register = async (
	req: Request<{}, AuthResponse | ErrorResponse, RegisterRequestBody>,
	res: Response<AuthResponse | ErrorResponse>
) => {
	const results = validationResult(req);
	if (!results.isEmpty()) {
		return res.status(400).json({
			message: "Validation failed",
			errors: buildValidationErrors(req)
		});
	}

	const { name, email, password, role } = req.body;

	try {
		const existing = await prisma.user.findUnique({ where: { email } });
		if (existing) {
			return res.status(409).json({ message: "Email already in use" });
		}

		const passwordHash = await bcrypt.hash(password, 12);
		const user = await prisma.user.create({
			data: {
				name,
				email,
				password: passwordHash,
				role
			}
		});

		return res.status(201).json({ user: buildUserResponse(user) });
	} catch (error) {
		console.error("[auth] register failed", error);
		return res.status(500).json({ message: "Registration failed" });
	}
};

const login = async (
	req: Request<{}, AuthResponse | ErrorResponse, LoginRequestBody>,
	res: Response<AuthResponse | ErrorResponse>
) => {
	const results = validationResult(req);
	if (!results.isEmpty()) {
		return res.status(400).json({
			message: "Validation failed",
			errors: buildValidationErrors(req)
		});
	}

	const { email, password } = req.body;

	try {
		const user = await prisma.user.findUnique({ where: { email } });
		if (!user) {
			return res.status(401).json({ message: "Invalid credentials" });
		}

		const matches = await bcrypt.compare(password, user.password);
		if (!matches) {
			return res.status(401).json({ message: "Invalid credentials" });
		}

		let secret: string;
		try {
			secret = getJwtSecret();
		} catch {
			return res.status(500).json({ message: "Server misconfigured" });
		}

		const token = jwt.sign(
			{
				id: user.id,
				email: user.email,
				name: user.name,
				role: user.role
			},
			secret,
			{ expiresIn: process.env.JWT_EXPIRES_IN ?? "7d" }
		);

		res.cookie("token", token, getCookieOptions());

		return res.status(200).json({ user: buildUserResponse(user) });
	} catch (error) {
		console.error("[auth] login failed", error);
		return res.status(500).json({ message: "Login failed" });
	}
};

const logout = (_req: Request, res: Response<LogoutResponse>) => {
	res.clearCookie("token", {
		httpOnly: true,
		sameSite: "lax",
		secure: process.env.NODE_ENV === "production"
	});
	return res.status(200).json({ success: true });
};

const me = async (req: Request, res: Response<AuthResponse | ErrorResponse>) => {
	const { user } = req as AuthenticatedRequest;
	if (!user?.id) {
		return res.status(401).json({ message: "Unauthorized" });
	}

	try {
		const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
		if (!dbUser) {
			return res.status(401).json({ message: "Unauthorized" });
		}

		return res.status(200).json({ user: buildUserResponse(dbUser) });
	} catch (error) {
		console.error("[auth] session lookup failed", error);
		return res.status(500).json({ message: "Failed to load session" });
	}
};

export const authController = {
	register,
	login,
	logout,
	me
};

import { Router } from "express";
import { body } from "express-validator";
import rateLimit from "express-rate-limit";
import { authController } from "../controllers/authController";
import { requireAuth } from "../middleware/auth";

const router = Router();

const authLimiter = rateLimit({
	windowMs: 15 * 60 * 1000,
	max: 10,
	standardHeaders: true,
	legacyHeaders: false
});

router.use(authLimiter);

const registerValidators = [
	body("name")
		.trim()
		.isLength({ min: 2 })
		.withMessage("Name is required"),
	body("email")
		.trim()
		.isEmail()
		.withMessage("Valid email is required"),
	body("password")
		.isLength({ min: 8 })
		.withMessage("Password must be at least 8 characters"),
	body("role")
		.isIn(["NEEDY", "DONOR"])
		.withMessage("Role must be NEEDY or DONOR")
];

const loginValidators = [
	body("email")
		.trim()
		.isEmail()
		.withMessage("Valid email is required"),
	body("password").notEmpty().withMessage("Password is required")
];

router.post("/register", registerValidators, authController.register);
router.post("/login", loginValidators, authController.login);
router.post("/logout", authController.logout);
router.get("/me", requireAuth, authController.me);

export default router;

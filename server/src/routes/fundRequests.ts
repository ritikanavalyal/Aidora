import { Router } from "express";
import { body } from "express-validator";
import { fundRequestController } from "../controllers/fundRequestController";
import { requireAuth } from "../middleware/auth";
import { requireDonor, requireNeedy } from "../middleware/roleGuard";
import upload from "../middleware/upload";

const router = Router();

const createValidators = [
	body("title")
		.trim()
		.isLength({ min: 3 })
		.withMessage("Title is required")
		.escape(),
	body("reason")
		.trim()
		.isLength({ min: 100 })
		.withMessage("Reason must be at least 100 characters")
		.escape(),
	body("targetAmount")
		.isFloat({ gt: 0 })
		.withMessage("Target amount must be positive"),
	body("deadline")
		.isISO8601()
		.withMessage("Valid deadline is required")
		.custom((value) => {
			const date = new Date(value);
			if (Number.isNaN(date.getTime()) || date <= new Date()) {
				throw new Error("Deadline must be a future date");
			}
			return true;
		})
];

const updateValidators = [
	body("title")
		.optional()
		.trim()
		.isLength({ min: 3 })
		.withMessage("Title must be at least 3 characters")
		.escape(),
	body("reason")
		.optional()
		.trim()
		.isLength({ min: 100 })
		.withMessage("Reason must be at least 100 characters")
		.escape()
];

router.post(
	"/",
	requireAuth,
	requireNeedy,
	upload.array("photos", 5),
	createValidators,
	fundRequestController.create
);
router.get(
	"/mine",
	requireAuth,
	requireNeedy,
	fundRequestController.mine
);
router.patch(
	"/:id",
	requireAuth,
	requireNeedy,
	upload.array("photos", 5),
	updateValidators,
	fundRequestController.update
);
router.get(
	"/",
	requireAuth,
	requireDonor,
	fundRequestController.verified
);

export default router;

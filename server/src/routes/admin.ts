import { Router } from "express";
import { body } from "express-validator";
import { adminController } from "../controllers/adminController";
import { requireAuth } from "../middleware/auth";
import { requireAdmin } from "../middleware/roleGuard";

const router = Router();

const deleteValidators = [
	body("reason")
		.trim()
		.isLength({ min: 10 })
		.withMessage("Reason must be at least 10 characters")
		.escape()
];

router.get(
	"/fund-requests",
	requireAuth,
	requireAdmin,
	adminController.listRequests
);
router.patch(
	"/fund-requests/:id/verify",
	requireAuth,
	requireAdmin,
	adminController.verifyRequest
);
router.delete(
	"/fund-requests/:id",
	requireAuth,
	requireAdmin,
	deleteValidators,
	adminController.deleteRequest
);
router.get(
	"/deletion-logs",
	requireAuth,
	requireAdmin,
	adminController.deletionLogs
);

export default router;

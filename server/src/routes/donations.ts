import { Router } from "express";
import { body } from "express-validator";
import { donationController } from "../controllers/donationController";
import { requireAuth } from "../middleware/auth";
import { requireDonor } from "../middleware/roleGuard";

const router = Router();

const donationValidators = [
	body("fundRequestId")
		.trim()
		.isUUID()
		.withMessage("Valid fundRequestId is required"),
	body("amount")
		.isFloat({ gt: 0 })
		.withMessage("Amount must be positive")
];

router.post(
	"/",
	requireAuth,
	requireDonor,
	donationValidators,
	donationController.create
);
router.get("/mine", requireAuth, requireDonor, donationController.mine);

export default router;

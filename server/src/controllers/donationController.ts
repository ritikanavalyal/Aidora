import type { Request, Response } from "express";
import { validationResult } from "express-validator";
import prisma from "../utils/prisma";
import type { AuthenticatedRequest } from "../middleware/auth";
import { fundedCleanup } from "../utils/fundedCleanup";

interface CreateDonationBody {
	fundRequestId: string;
	amount: number;
}

interface DonationResponse {
	success: boolean;
	goalReached: boolean;
}

interface DonationHistoryItem {
	id: string;
	fundRequestId: string;
	fundRequestTitle: string;
	fundRequestStatus: string;
	amount: number;
	createdAt: Date;
}

interface DonationHistoryResponse {
	donations: DonationHistoryItem[];
}

interface ErrorResponse {
	message: string;
	errors?: { field: string; message: string }[];
}

const buildValidationErrors = (req: Request) => {
	const results = validationResult(req);
	return results.array().map((error) => ({
		field: error.path,
		message: String(error.msg)
	}));
};

const create = async (
	req: Request<{}, DonationResponse | ErrorResponse, CreateDonationBody>,
	res: Response<DonationResponse | ErrorResponse>
) => {
	const results = validationResult(req);
	if (!results.isEmpty()) {
		return res
			.status(400)
			.json({ message: "Validation failed", errors: buildValidationErrors(req) });
	}

	const { fundRequestId, amount } = req.body;
	const donorId = (req as AuthenticatedRequest).user.id;

	const fundRequest = await prisma.fundRequest.findUnique({
		where: { id: fundRequestId }
	});
	if (!fundRequest) {
		return res.status(404).json({ message: "Fund request not found" });
	}

	try {
		const [, updated] = await prisma.$transaction([
			prisma.donation.create({
				data: {
					donorId,
					fundRequestId,
					amount: Number(amount)
				}
			}),
			prisma.fundRequest.update({
				where: { id: fundRequestId },
				data: {
					raisedAmount: { increment: Number(amount) }
				}
			})
		]);

		const goalReached = updated.raisedAmount >= updated.targetAmount;
		if (goalReached) {
			await fundedCleanup(fundRequestId);
		}

		return res.status(201).json({ success: true, goalReached });
	} catch (error) {
		console.error("[donation] create failed", error);
		return res.status(500).json({ message: "Failed to create donation" });
	}
};

const mine = async (
	req: Request,
	res: Response<DonationHistoryResponse | ErrorResponse>
) => {
	const donorId = (req as AuthenticatedRequest).user.id;

	try {
		const donations = await prisma.donation.findMany({
			where: { donorId },
			include: {
				fundRequest: {
					select: {
						title: true,
						status: true
					}
				}
			},
			orderBy: { createdAt: "desc" }
		});

		const response: DonationHistoryItem[] = donations.map((donation) => ({
			id: donation.id,
			fundRequestId: donation.fundRequestId,
			fundRequestTitle: donation.fundRequest.title,
			fundRequestStatus: donation.fundRequest.status,
			amount: donation.amount,
			createdAt: donation.createdAt
		}));

		return res.status(200).json({ donations: response });
	} catch (error) {
		console.error("[donation] mine failed", error);
		return res.status(500).json({ message: "Failed to load donations" });
	}
};

export const donationController = {
	create,
	mine
};

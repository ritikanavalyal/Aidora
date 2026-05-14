import type { Request, Response } from "express";
import { validationResult } from "express-validator";
import prisma from "../utils/prisma";
import { deletePhotos } from "../utils/deletePhotos";
import type { AuthenticatedRequest } from "../middleware/auth";

interface FundRequestResponse {
	id: string;
	userId: string;
	title: string;
	reason: string;
	targetAmount: number;
	raisedAmount: number;
	photos: string[];
	deadline: string;
	status: string;
	createdAt: Date;
	updatedAt: Date;
}

interface FundRequestListResponse {
	requests: FundRequestResponse[];
}

interface DeletionLogResponseItem {
	id: string;
	fundRequestId: string;
	fundTitle: string;
	adminName: string;
	reason: string;
	deletedAt: Date;
}

interface DeletionLogResponse {
	logs: DeletionLogResponseItem[];
}

interface ErrorResponse {
	message: string;
	errors?: { field: string; message: string }[];
}

interface DeleteRequestBody {
	reason: string;
}

const buildValidationErrors = (req: Request) => {
	const results = validationResult(req);
	return results.array().map((error) => ({
		field: error.path,
		message: String(error.msg)
	}));
};

const listRequests = async (
	_req: Request,
	res: Response<FundRequestListResponse | ErrorResponse>
) => {
	try {
		const requests = await prisma.fundRequest.findMany({
			orderBy: { createdAt: "desc" }
		});

		const statusOrder = ["PENDING", "VERIFIED", "FUNDED", "DELETED"];
		requests.sort(
			(a, b) =>
				statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status) ||
				b.createdAt.getTime() - a.createdAt.getTime()
		);

		return res.status(200).json({ requests });
	} catch (error) {
		console.error("[admin] list requests failed", error);
		return res.status(500).json({ message: "Failed to load requests" });
	}
};

const verifyRequest = async (
	req: Request<{ id: string }>,
	res: Response<FundRequestResponse | ErrorResponse>
) => {
	const { id } = req.params;

	try {
		const updated = await prisma.fundRequest.update({
			where: { id },
			data: { status: "VERIFIED" }
		});
		return res.status(200).json(updated);
	} catch (error) {
		console.error("[admin] verify failed", error);
		return res.status(404).json({ message: "Fund request not found" });
	}
};

const deleteRequest = async (
	req: Request<{ id: string }, {}, DeleteRequestBody>,
	res: Response<{ success: boolean } | ErrorResponse>
) => {
	const results = validationResult(req);
	if (!results.isEmpty()) {
		return res
			.status(400)
			.json({ message: "Validation failed", errors: buildValidationErrors(req) });
	}

	const { id } = req.params;
	const { reason } = req.body;
	const adminId = (req as AuthenticatedRequest).user.id;

	const request = await prisma.fundRequest.findUnique({ where: { id } });
	if (!request) {
		return res.status(404).json({ message: "Fund request not found" });
	}

	try {
		await prisma.deletionLog.create({
			data: {
				fundRequestId: id,
				adminId,
				reason
			}
		});

		await deletePhotos(request.photos ?? []);

		await prisma.fundRequest.update({
			where: { id },
			data: { status: "DELETED" }
		});

		return res.status(200).json({ success: true });
	} catch (error) {
		console.error("[admin] delete failed", error);
		return res.status(500).json({ message: "Failed to delete fund request" });
	}
};

const deletionLogs = async (
	_req: Request,
	res: Response<DeletionLogResponse | ErrorResponse>
) => {
	try {
		const logs = await prisma.deletionLog.findMany({
			include: {
				admin: { select: { name: true } },
				fundRequest: { select: { title: true } }
			},
			orderBy: { deletedAt: "desc" }
		});

		const response: DeletionLogResponseItem[] = logs.map((log) => ({
			id: log.id,
			fundRequestId: log.fundRequestId,
			fundTitle: log.fundRequest.title,
			adminName: log.admin.name,
			reason: log.reason,
			deletedAt: log.deletedAt
		}));

		return res.status(200).json({ logs: response });
	} catch (error) {
		console.error("[admin] deletion logs failed", error);
		return res.status(500).json({ message: "Failed to load logs" });
	}
};

export const adminController = {
	listRequests,
	verifyRequest,
	deleteRequest,
	deletionLogs
};

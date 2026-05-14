import type { Request, Response } from "express";
import { validationResult } from "express-validator";
import prisma from "../utils/prisma";
import { deletePhotos } from "../utils/deletePhotos";
import type { AuthenticatedRequest } from "../middleware/auth";

interface CreateFundRequestBody {
	title: string;
	reason: string;
	targetAmount: number;
	deadline: string;
}

interface UpdateFundRequestBody {
	title?: string;
	reason?: string;
}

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

interface ErrorResponse {
	message: string;
	errors?: { field: string; message: string }[];
}

const mapRequest = (request: FundRequestResponse) => request;

const getFiles = (req: Request) =>
	(req.files as Express.Multer.File[] | undefined) ?? [];

const validatePhotos = async (files: Express.Multer.File[]) => {
	const allowed = ["image/jpeg", "image/png"];
	const invalid = files.find(
		(file) => !allowed.includes(file.mimetype) || file.size > 5 * 1024 * 1024
	);

	if (invalid) {
		await deletePhotos(files.map((file) => file.path));
		throw new Error("Invalid photo upload");
	}
};

const buildValidationErrors = (req: Request) => {
	const results = validationResult(req);
	return results.array().map((error) => ({
		field: error.path,
		message: String(error.msg)
	}));
};

const create = async (
	req: Request<{}, FundRequestResponse | ErrorResponse, CreateFundRequestBody>,
	res: Response<FundRequestResponse | ErrorResponse>
) => {
	const results = validationResult(req);
	const files = getFiles(req);
	if (!results.isEmpty()) {
		if (files.length) {
			await deletePhotos(files.map((file) => file.path));
		}
		return res
			.status(400)
			.json({ message: "Validation failed", errors: buildValidationErrors(req) });
	}

	try {
		await validatePhotos(files);
	} catch {
		return res.status(400).json({ message: "Invalid photo upload" });
	}

	const { title, reason, targetAmount, deadline } = req.body;
	const userId = (req as AuthenticatedRequest).user.id;
	const photoPaths = files.map((file) => file.path);

	try {
		const created = await prisma.fundRequest.create({
			data: {
				userId,
				title,
				reason,
				targetAmount: Number(targetAmount),
				deadline: new Date(deadline),
				photos: photoPaths,
				status: "PENDING"
			}
		});

		return res.status(201).json(mapRequest(created));
	} catch (error) {
		if (photoPaths.length) {
			await deletePhotos(photoPaths);
		}
		console.error("[fundRequest] create failed", error);
		return res.status(500).json({ message: "Failed to create fund request" });
	}
};

const mine = async (
	req: Request,
	res: Response<FundRequestListResponse | ErrorResponse>
) => {
	const userId = (req as AuthenticatedRequest).user.id;

	try {
		const requests = await prisma.fundRequest.findMany({
			where: { userId },
			orderBy: { createdAt: "desc" }
		});
		return res.status(200).json({ requests: requests.map(mapRequest) });
	} catch (error) {
		console.error("[fundRequest] mine failed", error);
		return res.status(500).json({ message: "Failed to load requests" });
	}
};

const update = async (
	req: Request<
		{ id: string },
		FundRequestResponse | ErrorResponse,
		UpdateFundRequestBody
	>,
	res: Response<FundRequestResponse | ErrorResponse>
) => {
	if ("targetAmount" in req.body || "deadline" in req.body) {
		return res
			.status(400)
			.json({ message: "targetAmount and deadline cannot be updated" });
	}

	const results = validationResult(req);
	const files = getFiles(req);
	if (!results.isEmpty()) {
		if (files.length) {
			await deletePhotos(files.map((file) => file.path));
		}
		return res
			.status(400)
			.json({ message: "Validation failed", errors: buildValidationErrors(req) });
	}

	try {
		await validatePhotos(files);
	} catch {
		return res.status(400).json({ message: "Invalid photo upload" });
	}

	const userId = (req as AuthenticatedRequest).user.id;
	const { id } = req.params;

	const request = await prisma.fundRequest.findUnique({ where: { id } });
	if (!request) {
		if (files.length) {
			await deletePhotos(files.map((file) => file.path));
		}
		return res.status(404).json({ message: "Fund request not found" });
	}

	if (request.userId !== userId) {
		if (files.length) {
			await deletePhotos(files.map((file) => file.path));
		}
		return res.status(403).json({ message: "Forbidden" });
	}

	if (request.status === "FUNDED" || request.status === "DELETED") {
		if (files.length) {
			await deletePhotos(files.map((file) => file.path));
		}
		return res
			.status(400)
			.json({ message: "Cannot edit funded or deleted requests" });
	}

	const updates: UpdateFundRequestBody & { photos?: string[] } = {};
	if (req.body.title) {
		updates.title = req.body.title;
	}
	if (req.body.reason) {
		updates.reason = req.body.reason;
	}

	if (files.length) {
		await deletePhotos(request.photos ?? []);
		updates.photos = files.map((file) => file.path);
	}

	try {
		const updated = await prisma.fundRequest.update({
			where: { id },
			data: updates
		});
		return res.status(200).json(mapRequest(updated));
	} catch (error) {
		console.error("[fundRequest] update failed", error);
		return res.status(500).json({ message: "Failed to update request" });
	}
};

const verified = async (
	_req: Request,
	res: Response<FundRequestListResponse | ErrorResponse>
) => {
	try {
		const requests = await prisma.fundRequest.findMany({
			where: { status: "VERIFIED" },
			select: {
				id: true,
				title: true,
				reason: true,
				photos: true,
				targetAmount: true,
				raisedAmount: true,
				deadline: true,
				status: true,
				createdAt: true,
				userId: true,
				updatedAt: true
			},
			orderBy: { createdAt: "desc" }
		});
		return res.status(200).json({ requests: requests.map(mapRequest) });
	} catch (error) {
		console.error("[fundRequest] verified failed", error);
		return res.status(500).json({ message: "Failed to load requests" });
	}
};

export const fundRequestController = {
	create,
	mine,
	update,
	verified
};

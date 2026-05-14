import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { adminApi } from "../api/adminApi";
import type { FundRequestSummary } from "../api/fundApi";

const AdminDashboard = () => {
  const [requests, setRequests] = useState<FundRequestSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<FundRequestSummary | null>(null);
  const [deleteReason, setDeleteReason] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const loadRequests = async () => {
    setIsLoading(true);
    try {
      const response = await adminApi.getRequests();
      setRequests(response.requests ?? []);
    } catch {
      toast.error("Failed to load fund requests.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const grouped = useMemo(() => {
    const groups: Record<string, FundRequestSummary[]> = {
      PENDING: [],
      VERIFIED: [],
      FUNDED: [],
      DELETED: []
    };
    for (const request of requests) {
      const key = request.status ?? "PENDING";
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(request);
    }
    return groups;
  }, [requests]);

  const toPhotoUrl = (value?: string) => {
    if (!value) {
      return undefined;
    }
    if (value.startsWith("http")) {
      return value;
    }
    const baseUrl = import.meta.env.VITE_API_URL ?? "http://localhost:5000";
    return `${baseUrl}/${value.replace(/\\/g, "/")}`;
  };

  const RequestPhoto = ({
    photo,
    title
  }: {
    photo?: string;
    title: string;
  }) => {
    const [failed, setFailed] = useState(false);
    if (!photo || failed) {
      return (
        <div className="flex h-full w-full items-center justify-center text-xs text-slate-500">
          No photo
        </div>
      );
    }

    return (
      <img
        src={toPhotoUrl(photo)}
        alt={title}
        className="h-full w-full object-cover"
        onError={() => setFailed(true)}
      />
    );
  };

  const handleVerify = async (id: string) => {
    try {
      await adminApi.verifyRequest(id);
      toast.success("Request verified.");
      loadRequests();
    } catch {
      toast.error("Failed to verify request.");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) {
      return;
    }
    if (deleteReason.trim().length < 10) {
      toast.error("Reason must be at least 10 characters.");
      return;
    }
    setIsDeleting(true);
    try {
      await adminApi.deleteRequest(deleteTarget.id, { reason: deleteReason });
      toast.success("Request deleted.");
      setDeleteTarget(null);
      setDeleteReason("");
      loadRequests();
    } catch {
      toast.error("Failed to delete request.");
    } finally {
      setIsDeleting(false);
    }
  };

  const renderSection = (status: string, items: FundRequestSummary[]) => (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-100">
        {status} ({items.length})
      </h2>
      {items.length === 0 ? (
        <p className="text-sm text-slate-400">No requests in this status.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((request) => (
            <div
              key={request.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4"
            >
              <div className="flex items-start gap-4">
                <div className="h-20 w-28 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
                  <RequestPhoto
                    photo={request.photos?.[0]}
                    title={request.title}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-slate-100">
                    {request.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-400 line-clamp-3 break-all">
                    {request.reason}
                  </p>
                  <p className="mt-2 text-xs text-slate-400">
                    ₹{new Intl.NumberFormat("en-IN").format(request.raisedAmount)} / ₹{new Intl.NumberFormat("en-IN").format(request.targetAmount)}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {request.status === "PENDING" ? (
                  <button
                    onClick={() => handleVerify(request.id)}
                    className="rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-900"
                  >
                    Verify
                  </button>
                ) : null}
                <button
                  onClick={() => setDeleteTarget(request)}
                  className="rounded-full border border-red-500/60 px-4 py-2 text-xs font-semibold text-red-200"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <section className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
          <h1 className="text-2xl font-semibold">Admin dashboard</h1>
          <p className="mt-2 text-sm text-slate-300">
            Review, verify, and remove fund requests.
          </p>
        </header>

        {isLoading ? (
          <p className="text-sm text-slate-300">Loading requests...</p>
        ) : (
          <div className="space-y-10">
            {renderSection("PENDING", grouped.PENDING)}
            {renderSection("VERIFIED", grouped.VERIFIED)}
            {renderSection("FUNDED", grouped.FUNDED)}
            {renderSection("DELETED", grouped.DELETED)}
          </div>
        )}
      </div>

      {deleteTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-6">
            <h3 className="text-lg font-semibold text-slate-100">Delete request</h3>
            <p className="mt-2 text-sm text-slate-300">
              Provide a reason for deletion (min 10 characters).
            </p>
            <textarea
              value={deleteReason}
              onChange={(event) => setDeleteReason(event.target.value)}
              className="mt-4 min-h-[120px] w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
            />
            <div className="mt-4 flex justify-end gap-3">
              <button
                onClick={() => {
                  setDeleteTarget(null);
                  setDeleteReason("");
                }}
                className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="rounded-full bg-red-500 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Confirm delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
};

export default AdminDashboard;

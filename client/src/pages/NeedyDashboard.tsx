import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import FundCard from "../components/FundCard";
import { fundApi, type FundRequestSummary } from "../api/fundApi";

const NeedyDashboard = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState<FundRequestSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadRequests = async () => {
    setIsLoading(true);
    try {
      const response = await fundApi.getMine();
      setRequests(response.requests ?? []);
    } catch {
      toast.error("Failed to load your requests.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const stats = useMemo(() => {
    const summary = { total: requests.length, pending: 0, verified: 0, funded: 0 };
    for (const request of requests) {
      if (request.status === "PENDING") {
        summary.pending += 1;
      } else if (request.status === "VERIFIED") {
        summary.verified += 1;
      } else if (request.status === "FUNDED") {
        summary.funded += 1;
      }
    }
    return summary;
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

  return (
    <section className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold">My fund requests</h1>
              <p className="mt-1 text-sm text-slate-300">
                Track your requests and update details before verification.
              </p>
            </div>
            <button
              onClick={() => navigate("/needy/create")}
              className="rounded-full bg-emerald-400 px-5 py-2 text-xs font-semibold text-slate-900"
            >
              Create new request
            </button>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs text-slate-400">Total</p>
              <p className="text-lg font-semibold">{stats.total}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs text-slate-400">Pending</p>
              <p className="text-lg font-semibold">{stats.pending}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs text-slate-400">Verified</p>
              <p className="text-lg font-semibold">{stats.verified}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-xs text-slate-400">Funded</p>
              <p className="text-lg font-semibold">{stats.funded}</p>
            </div>
          </div>
        </header>

        {isLoading ? (
          <p className="text-sm text-slate-300">Loading requests...</p>
        ) : requests.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-300">
            No requests yet. Create your first fundraiser to get started.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {requests.map((request) => {
              const canEdit = request.status === "PENDING" || request.status === "VERIFIED";
              return (
                <FundCard
                  key={request.id}
                  title={request.title}
                  reason={request.reason}
                  photoUrl={toPhotoUrl(request.photos?.[0])}
                  targetAmount={request.targetAmount}
                  raisedAmount={request.raisedAmount}
                  deadline={request.deadline}
                  status={request.status}
                  actionLabel={canEdit ? "Edit" : undefined}
                  onAction={
                    canEdit ? () => navigate(`/needy/edit/${request.id}`) : undefined
                  }
                />
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default NeedyDashboard;

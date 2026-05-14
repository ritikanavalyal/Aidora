import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import FundCard from "../components/FundCard";
import DonateModal from "./DonateModal";
import { fundApi, type FundRequestSummary } from "../api/fundApi";

const DonorListings = () => {
  const [requests, setRequests] = useState<FundRequestSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<FundRequestSummary | null>(null);

  const loadRequests = async () => {
    setIsLoading(true);
    try {
      const response = await fundApi.getVerified();
      setRequests(response.requests ?? []);
    } catch {
      toast.error("Failed to load verified requests.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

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

  const handleDonateSuccess = (goalReached: boolean) => {
    if (goalReached && selected) {
      setRequests((prev) => prev.filter((item) => item.id !== selected.id));
    } else {
      loadRequests();
    }
  };

  return (
    <section className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-8">
        <header className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
          <h1 className="text-2xl font-semibold">Verified requests</h1>
          <p className="mt-2 text-sm text-slate-300">
            Support verified needs and track your impact.
          </p>
        </header>

        {isLoading ? (
          <p className="text-sm text-slate-300">Loading requests...</p>
        ) : requests.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-300">
            No verified requests available right now.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {requests.map((request) => (
              <FundCard
                key={request.id}
                title={request.title}
                reason={request.reason}
                photoUrl={toPhotoUrl(request.photos?.[0])}
                targetAmount={request.targetAmount}
                raisedAmount={request.raisedAmount}
                deadline={request.deadline}
                status={request.status}
                actionLabel="Donate"
                onAction={() => setSelected(request)}
              />
            ))}
          </div>
        )}
      </div>

      <DonateModal
        open={Boolean(selected)}
        request={selected}
        onClose={() => setSelected(null)}
        onSuccess={handleDonateSuccess}
      />
    </section>
  );
};

export default DonorListings;

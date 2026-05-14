import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { donationApi, type DonationHistoryItem } from "../api/donationApi";

const DonorHistory = () => {
  const [donations, setDonations] = useState<DonationHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadHistory = async () => {
    setIsLoading(true);
    try {
      const response = await donationApi.mine();
      setDonations(response.donations ?? []);
    } catch {
      toast.error("Failed to load donation history.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <section className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
          <h1 className="text-2xl font-semibold">Donation history</h1>
          <p className="mt-2 text-sm text-slate-300">
            Track every donation and the status of each request.
          </p>
        </header>

        {isLoading ? (
          <p className="text-sm text-slate-300">Loading history...</p>
        ) : donations.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-300">
            You have not donated yet.
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-slate-800">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-900/80 text-slate-300">
                <tr>
                  <th className="px-4 py-3">Fund request</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-950/40">
                {donations.map((donation) => (
                  <tr key={donation.id}>
                    <td className="px-4 py-3 text-slate-100">
                      {donation.fundRequestTitle}
                    </td>
                    <td className="px-4 py-3 text-xs uppercase text-slate-400">
                      {donation.fundRequestStatus}
                    </td>
                    <td className="px-4 py-3 text-slate-100">
                      ₹{new Intl.NumberFormat("en-IN").format(donation.amount)}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {new Date(donation.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default DonorHistory;

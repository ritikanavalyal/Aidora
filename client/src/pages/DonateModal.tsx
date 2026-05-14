import { useState } from "react";
import { donationApi } from "../api/donationApi";
import type { FundRequestSummary } from "../api/fundApi";
import { toast } from "react-toastify";

interface DonateModalProps {
  open: boolean;
  request: FundRequestSummary | null;
  onClose: () => void;
  onSuccess: (goalReached: boolean) => void;
}

const DonateModal = ({ open, request, onClose, onSuccess }: DonateModalProps) => {
  const [amount, setAmount] = useState("1000");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!open || !request) {
    return null;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!request) {
      return;
    }
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      toast.error("Enter a valid donation amount.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await donationApi.create({
        fundRequestId: request.id,
        amount: numericAmount
      });
      if (response.goalReached) {
        toast.success("Goal reached! This listing will be removed.");
      } else {
        toast.success("Thank you for your donation.");
      }
      onSuccess(response.goalReached);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Donation failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-100">Donate</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-slate-400 hover:text-slate-100"
          >
            Close
          </button>
        </div>
        <p className="mt-2 text-sm text-slate-300">{request.title}</p>

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-semibold text-slate-200" htmlFor="donation">
            Amount (INR)
          </label>
          <div className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2">
            <span className="text-sm text-slate-400">₹</span>
            <input
              id="donation"
              type="number"
              min={1}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="w-full bg-transparent text-sm text-slate-100 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-slate-900 disabled:opacity-60"
          >
            {isSubmitting ? "Processing..." : "Confirm donation"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default DonateModal;

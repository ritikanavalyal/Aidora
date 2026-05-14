import CountdownBadge from "./CountdownBadge";
import ProgressBar from "./ProgressBar";

interface FundCardProps {
  title: string;
  reason: string;
  photoUrl?: string;
  targetAmount: number;
  raisedAmount: number;
  deadline: string | Date;
  status?: string;
  actionLabel?: string;
  onAction?: () => void;
}

const FundCard = ({
  title,
  reason,
  photoUrl,
  targetAmount,
  raisedAmount,
  deadline,
  status,
  actionLabel,
  onAction
}: FundCardProps) => {
  const formattedTarget = new Intl.NumberFormat("en-IN").format(targetAmount);
  const formattedRaised = new Intl.NumberFormat("en-IN").format(raisedAmount);

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-lg">
      <div className="h-40 w-full overflow-hidden rounded-xl bg-slate-800">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            No photo provided
          </div>
        )}
      </div>
      <div>
        <h3 className="text-lg font-semibold text-slate-100">{title}</h3>
        <p className="mt-2 text-sm text-slate-300 line-clamp-3">{reason}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <span>Raised: ₹{formattedRaised}</span>
          <span>Target: ₹{formattedTarget}</span>
          {status ? (
            <span className="rounded-full border border-slate-700 px-2 py-1 text-[10px] uppercase tracking-wide text-slate-300">
              {status}
            </span>
          ) : null}
        </div>
      </div>
      <ProgressBar value={raisedAmount} max={targetAmount} />
      <div className="flex items-center justify-between">
        <CountdownBadge deadline={deadline} />
        {actionLabel && onAction ? (
          <button
            onClick={onAction}
            className="rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-900"
          >
            {actionLabel}
          </button>
        ) : null}
      </div>
    </article>
  );
};

export default FundCard;

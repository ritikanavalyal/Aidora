interface CountdownBadgeProps {
  deadline: string | Date;
}

const CountdownBadge = ({ deadline }: CountdownBadgeProps) => {
  const target = typeof deadline === "string" ? new Date(deadline) : deadline;
  const diffMs = target.getTime() - Date.now();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const isExpired = days <= 0;

  const label = isExpired ? "Expired" : `${days} days left`;
  const classes = isExpired
    ? "bg-red-500/20 text-red-200"
    : "bg-amber-500/20 text-amber-200";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${classes}`}>
      {label}
    </span>
  );
};

export default CountdownBadge;

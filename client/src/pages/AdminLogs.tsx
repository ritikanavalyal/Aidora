import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { adminApi, type DeletionLogItem } from "../api/adminApi";

const AdminLogs = () => {
  const [logs, setLogs] = useState<DeletionLogItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const response = await adminApi.getDeletionLogs();
      setLogs(response.logs ?? []);
    } catch {
      toast.error("Failed to load deletion logs.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <section className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 shadow-xl">
          <h1 className="text-2xl font-semibold">Deletion logs</h1>
          <p className="mt-2 text-sm text-slate-300">
            Track admin actions and audit removals.
          </p>
        </header>

        {isLoading ? (
          <p className="text-sm text-slate-300">Loading logs...</p>
        ) : logs.length === 0 ? (
          <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-8 text-center text-sm text-slate-300">
            No deletion logs yet.
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-slate-800">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-900/80 text-slate-300">
                <tr>
                  <th className="px-4 py-3">Fund</th>
                  <th className="px-4 py-3">Admin</th>
                  <th className="px-4 py-3">Reason</th>
                  <th className="px-4 py-3">Deleted at</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-950/40">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 text-slate-100">{log.fundTitle}</td>
                    <td className="px-4 py-3 text-slate-300">{log.adminName}</td>
                    <td className="px-4 py-3 text-slate-300">{log.reason}</td>
                    <td className="px-4 py-3 text-slate-400">
                      {new Date(log.deletedAt).toLocaleDateString()}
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

export default AdminLogs;

import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import PhotoUpload from "../components/PhotoUpload";
import { fundApi, type FundRequestSummary } from "../api/fundApi";

interface FormState {
  title: string;
  reason: string;
}

const EditRequest = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>({ title: "", reason: "" });
  const [photos, setPhotos] = useState<File[]>([]);
  const [request, setRequest] = useState<FundRequestSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reasonCount = form.reason.length;

  const loadRequest = async () => {
    if (!id) {
      return;
    }
    setIsLoading(true);
    try {
      const response = await fundApi.getMine();
      const found = response.requests.find((item) => item.id === id) ?? null;
      if (!found) {
        toast.error("Fund request not found.");
        navigate("/needy/dashboard");
        return;
      }
      setRequest(found);
      setForm({ title: found.title, reason: found.reason });
    } catch {
      toast.error("Failed to load fund request.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRequest();
  }, [id]);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const existingPhotos = useMemo(() => request?.photos ?? [], [request]);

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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!id) {
      return;
    }
    if (form.title.trim().length < 3) {
      toast.error("Title must be at least 3 characters.");
      return;
    }
    if (form.reason.trim().length < 100) {
      toast.error("Reason must be at least 100 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      await fundApi.update(id, {
        title: form.title.trim(),
        reason: form.reason.trim(),
        photos
      });
      toast.success("Request updated successfully.");
      navigate("/needy/dashboard");
    } catch {
      toast.error("Failed to update request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <section className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
        <div className="mx-auto max-w-4xl">Loading request...</div>
      </section>
    );
  }

  if (!request) {
    return null;
  }

  return (
    <section className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-800 bg-slate-900/60 p-8 shadow-xl">
        <h1 className="text-2xl font-semibold">Edit request</h1>
        <p className="mt-2 text-sm text-slate-300">
          Update the title, reason, and photos while your request is pending or
          verified.
        </p>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-200" htmlFor="title">
                Title
              </label>
              <input
                id="title"
                name="title"
                value={form.title}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100"
                required
              />
            </div>
            <div className="space-y-2">
              <label
                className="text-sm font-semibold text-slate-200"
                htmlFor="targetAmount"
              >
                Target amount (INR)
              </label>
              <input
                id="targetAmount"
                name="targetAmount"
                value={request.targetAmount}
                className="w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-2 text-sm text-slate-400"
                disabled
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-200" htmlFor="reason">
              Reason
            </label>
            <textarea
              id="reason"
              name="reason"
              value={form.reason}
              onChange={handleChange}
              className="min-h-[160px] w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100"
              required
            />
            <div className="flex justify-between text-xs text-slate-400">
              <span>Minimum 100 characters</span>
              <span>{reasonCount} / 100</span>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-200" htmlFor="deadline">
                Deadline
              </label>
              <input
                id="deadline"
                name="deadline"
                value={new Date(request.deadline).toLocaleDateString()}
                className="w-full rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-2 text-sm text-slate-400"
                disabled
              />
            </div>
          </div>

          {existingPhotos.length > 0 ? (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-slate-200">Current photos</p>
              <div className="grid grid-cols-3 gap-3">
                {existingPhotos.map((photo) => (
                  <div
                    key={photo}
                    className="overflow-hidden rounded-xl border border-slate-800"
                  >
                    <img
                      src={toPhotoUrl(photo)}
                      alt="Request"
                      className="h-24 w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <PhotoUpload
            files={photos}
            onFilesChange={setPhotos}
            onError={(message) => toast.error(message)}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-emerald-400 px-6 py-3 text-sm font-semibold text-slate-900 disabled:opacity-60"
          >
            {isSubmitting ? "Saving..." : "Save changes"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default EditRequest;

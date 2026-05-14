import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import PhotoUpload from "../components/PhotoUpload";
import { fundApi } from "../api/fundApi";

interface FormState {
  title: string;
  reason: string;
  targetAmount: string;
  deadline: string;
}

const CreateRequest = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>({
    title: "",
    reason: "",
    targetAmount: "",
    deadline: ""
  });
  const [photos, setPhotos] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reasonCount = form.reason.length;

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    if (form.title.trim().length < 3) {
      toast.error("Title must be at least 3 characters.");
      return false;
    }
    if (form.reason.trim().length < 100) {
      toast.error("Reason must be at least 100 characters.");
      return false;
    }
    if (!form.targetAmount || Number(form.targetAmount) <= 0) {
      toast.error("Target amount must be positive.");
      return false;
    }
    if (!form.deadline) {
      toast.error("Please choose a deadline.");
      return false;
    }
    const deadlineDate = new Date(form.deadline);
    if (Number.isNaN(deadlineDate.getTime()) || deadlineDate <= new Date()) {
      toast.error("Deadline must be in the future.");
      return false;
    }
    if (photos.length > 5) {
      toast.error("You can upload up to 5 photos.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) {
      return;
    }
    setIsSubmitting(true);
    try {
      await fundApi.create({
        title: form.title.trim(),
        reason: form.reason.trim(),
        targetAmount: Number(form.targetAmount),
        deadline: form.deadline,
        photos
      });
      toast.success("Fund request created successfully.");
      navigate("/needy/dashboard");
    } catch {
      toast.error("Failed to create fund request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100">
      <div className="mx-auto max-w-4xl rounded-3xl border border-slate-800 bg-slate-900/60 p-8 shadow-xl">
        <h1 className="text-2xl font-semibold">Create a fund request</h1>
        <p className="mt-2 text-sm text-slate-300">
          Provide clear details to help donors understand your situation.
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
                placeholder="Emergency surgery support"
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
                type="number"
                min={1}
                value={form.targetAmount}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100"
                placeholder="50000"
                required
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
              placeholder="Describe why you need support (min 100 characters)."
              required
            />
            <div className="flex justify-between text-xs text-slate-400">
              <span>Minimum 100 characters</span>
              <span>{reasonCount} / 100</span>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label
                className="text-sm font-semibold text-slate-200"
                htmlFor="deadline"
              >
                Deadline
              </label>
              <input
                id="deadline"
                name="deadline"
                type="date"
                value={form.deadline}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2 text-sm text-slate-100"
                required
              />
            </div>
          </div>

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
            {isSubmitting ? "Submitting..." : "Submit request"}
          </button>
        </form>
      </div>
    </section>
  );
};

export default CreateRequest;

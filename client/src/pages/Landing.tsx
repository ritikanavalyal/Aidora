import { Link } from "react-router-dom";

const Landing = () => {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <section className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-10 shadow-2xl">
            <p className="text-xs uppercase tracking-[0.35em] text-amber-400">
              Aidora
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
              Crowdfunding for urgent, verified care.
            </h1>
            <p className="mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
              Aidora connects donors and patients with fast, transparent funding
              requests. Every request is reviewed so donors can contribute with
              confidence.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/donor/listings"
                className="rounded-full bg-amber-400 px-6 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-amber-400/30"
              >
                Explore requests
              </Link>
              <Link
                to="/needy/create"
                className="rounded-full border border-slate-700 px-6 py-3 text-sm font-semibold text-slate-200"
              >
                Start a fundraiser
              </Link>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-8 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-100">
              How Aidora works
            </h2>
            <ul className="mt-4 space-y-4 text-sm text-slate-300">
              <li className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                Needy users create requests with photos and clear timelines.
              </li>
              <li className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                Admins verify requests before they appear to donors.
              </li>
              <li className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
                Donors fund verified needs and track progress in real time.
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/login"
                className="rounded-full bg-emerald-400 px-5 py-2 text-xs font-semibold text-slate-900"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full border border-slate-700 px-5 py-2 text-xs font-semibold text-slate-200"
              >
                Register
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Landing;

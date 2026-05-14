import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../api/authApi";
import { useAuth } from "../hooks/useAuth";
import { toast } from "react-toastify";

const NavBar = () => {
  const navigate = useNavigate();
  const { user, setUser, isLoading } = useAuth();

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    } finally {
      setUser(null);
      toast.success("Logged out successfully.");
      navigate("/login");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-900 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4 text-slate-100">
        <Link to="/" className="text-sm font-semibold tracking-[0.25em]">
          AIDORA
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-300">
          {user?.role === "NEEDY" ? (
            <>
              <Link className="hover:text-slate-100" to="/needy/dashboard">
                Dashboard
              </Link>
              <Link className="hover:text-slate-100" to="/needy/create">
                Create Request
              </Link>
            </>
          ) : null}
          {user?.role === "DONOR" ? (
            <>
              <Link className="hover:text-slate-100" to="/donor/listings">
                Listings
              </Link>
              <Link className="hover:text-slate-100" to="/donor/history">
                History
              </Link>
            </>
          ) : null}
          {user?.role === "ADMIN" ? (
            <>
              <Link className="hover:text-slate-100" to="/admin/dashboard">
                Admin Dashboard
              </Link>
              <Link className="hover:text-slate-100" to="/admin/logs">
                Deletion Logs
              </Link>
            </>
          ) : null}
        </nav>
        <div className="flex items-center gap-3 text-xs">
          {isLoading ? null : user ? (
            <>
              <span className="text-slate-400">{user.email}</span>
              <button
                onClick={handleLogout}
                className="rounded-full border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="hover:text-slate-100" to="/login">
                Login
              </Link>
              <Link
                className="rounded-full bg-emerald-400 px-4 py-2 text-xs font-semibold text-slate-900"
                to="/register"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default NavBar;

import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import type { UserRole } from "../context/AuthContext";
import { useAuth } from "../hooks/useAuth";

interface RoleRouteProps {
  allowedRole: UserRole;
  children: ReactNode;
}

const RoleRoute = ({ allowedRole, children }: RoleRouteProps) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 px-6 py-16 text-slate-100">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== allowedRole) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default RoleRoute;

import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NeedyDashboard from "./pages/NeedyDashboard";
import CreateRequest from "./pages/CreateRequest";
import EditRequest from "./pages/EditRequest";
import DonorListings from "./pages/DonorListings";
import DonorHistory from "./pages/DonorHistory";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogs from "./pages/AdminLogs";
import { ToastContainer } from "react-toastify";
import NavBar from "./components/NavBar";

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastContainer position="top-right" autoClose={2500} newestOnTop />
        <NavBar />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/needy/dashboard"
            element={
              <ProtectedRoute>
                <RoleRoute allowedRole="NEEDY">
                  <NeedyDashboard />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/needy/create"
            element={
              <ProtectedRoute>
                <RoleRoute allowedRole="NEEDY">
                  <CreateRequest />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/needy/edit/:id"
            element={
              <ProtectedRoute>
                <RoleRoute allowedRole="NEEDY">
                  <EditRequest />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/donor/listings"
            element={
              <ProtectedRoute>
                <RoleRoute allowedRole="DONOR">
                  <DonorListings />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/donor/history"
            element={
              <ProtectedRoute>
                <RoleRoute allowedRole="DONOR">
                  <DonorHistory />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <RoleRoute allowedRole="ADMIN">
                  <AdminDashboard />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/logs"
            element={
              <ProtectedRoute>
                <RoleRoute allowedRole="ADMIN">
                  <AdminLogs />
                </RoleRoute>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;

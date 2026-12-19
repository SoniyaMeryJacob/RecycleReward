import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ResidentDashboard from "./pages/resident/ResidentDashboard";
import PartnerDashboard from "./pages/partner/PartnerDashboard";
import WasteCategories from "./pages/admin/WasteCategories";
import ProtectedRoute from "./routes/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import RewardsManagement from "./pages/admin/RewardsManagement";
import UserManagement from "./pages/admin/UserManagement";
import PickupManagement from "./pages/admin/PickupManagement";
import MyPickups from "./pages/resident/MyPickups";
import Wallet from "./pages/resident/Wallet";
import RewardsStore from "./pages/resident/RewardsStore";
import PartnerPickups from "./pages/partner/PartnerPickups";
function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <DashboardLayout>
              <AdminDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/resident/dashboard"
        element={
          <ProtectedRoute allowedRoles={["resident"]}>
            <DashboardLayout>
              <ResidentDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/partner/dashboard"
        element={
          <ProtectedRoute allowedRoles={["partner"]}>
            <DashboardLayout>
              <PartnerDashboard />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/categories"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <DashboardLayout>
              <WasteCategories />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/rewards"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <DashboardLayout>
              <RewardsManagement />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <DashboardLayout>
              <UserManagement />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/pickups"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <DashboardLayout>
              <PickupManagement />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/resident/pickups"
        element={
          <ProtectedRoute allowedRoles={["resident"]}>
            <DashboardLayout>
              <MyPickups />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/resident/wallet"
        element={
          <ProtectedRoute allowedRoles={["resident"]}>
            <DashboardLayout>
              <Wallet />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/resident/rewards"
        element={
          <ProtectedRoute allowedRoles={["resident"]}>
            <DashboardLayout>
              <RewardsStore />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/partner/pickups"
        element={
          <ProtectedRoute allowedRoles={["partner"]}>
            <DashboardLayout>
              <PartnerPickups />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

export default App;

import {
  Users,
  Building2,
  Truck,
  CheckCircle2,
  Clock,
  Gift,
} from "lucide-react";

import StatCard from "../../components/StatCard";
import { useGetAdminDashboardQuery } from "../../features/admin/adminApi";
import "./AdminDashboard.css";

function AdminDashboard() {
  const { data, isLoading, isError, error } = useGetAdminDashboardQuery();

  if (isLoading) {
    return <p>Loading dashboard...</p>;
  }

  if (isError) {
    return <p>{error?.data?.message || "Failed to load dashboard"}</p>;
  }

  const stats = data?.data ?? data;

  return (
    <div>
      <h1 className="dashboard-title">Admin Dashboard</h1>

      <div className="stats-grid">
        <StatCard
          title="Total Residents"
          value={stats.totalResidents}
          icon={Users}
        />

        <StatCard
          title="Total Partners"
          value={stats.totalPartners}
          icon={Building2}
        />

        <StatCard
          title="Total Pickups"
          value={stats.totalPickups}
          icon={Truck}
        />

        <StatCard
          title="Completed Pickups"
          value={stats.completedPickups}
          icon={CheckCircle2}
        />

        <StatCard
          title="Pending Pickups"
          value={stats.pendingPickups}
          icon={Clock}
        />

        <StatCard
          title="Active Rewards"
          value={stats.activeRewards}
          icon={Gift}
        />
      </div>
    </div>
  );
}

export default AdminDashboard;

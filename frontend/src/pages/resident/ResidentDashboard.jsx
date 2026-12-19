import {
  Truck,
  Clock,
  PackageCheck,
  CheckCircle2,
  XCircle,
  Scale,
  Award,
  Coins,
} from "lucide-react";

import StatCard from "../../components/StatCard";
import { useGetResidentDashboardQuery } from "../../features/resident/residentApi";
import "../admin/AdminDashboard.css";

function ResidentDashboard() {
  const { data, isLoading, isError, error } =
    useGetResidentDashboardQuery(undefined, {
      refetchOnMountOrArgChange: true,
    });

  if (isLoading) {
    return <p>Loading dashboard...</p>;
  }

  if (isError) {
    return (
      <p>
        {error?.data?.message || "Failed to load dashboard"}
      </p>
    );
  }

  const stats = data?.data ?? {};

  return (
    <div>
      <h1 className="dashboard-title">
        Resident Dashboard
      </h1>

      <div className="stats-grid">
        <StatCard
          title="Points Balance"
          value={stats.pointsBalance}
          icon={Coins}
        />

        <StatCard
          title="Total Points Earned"
          value={stats.totalPointsEarned}
          icon={Award}
        />

        <StatCard
          title="Total Waste Recycled"
          value={
            stats.totalRecycledWeight != null
              ? `${stats.totalRecycledWeight} kg`
              : "—"
          }
          icon={Scale}
        />

        <StatCard
          title="Total Pickups"
          value={stats.totalPickups}
          icon={Truck}
        />

        <StatCard
          title="Pending Pickups"
          value={stats.pendingPickups}
          icon={Clock}
        />

        <StatCard
          title="Accepted Pickups"
          value={stats.acceptedPickups}
          icon={PackageCheck}
        />

        <StatCard
          title="Completed Pickups"
          value={stats.completedPickups}
          icon={CheckCircle2}
        />

        <StatCard
          title="Cancelled Pickups"
          value={stats.cancelledPickups}
          icon={XCircle}
        />
      </div>
    </div>
  );
}

export default ResidentDashboard;
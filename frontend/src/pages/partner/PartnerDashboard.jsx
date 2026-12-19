import { Truck, Clock, CheckCircle2 } from "lucide-react";

import StatCard from "../../components/StatCard";
import { useGetPickupsQuery } from "../../features/pickups/pickupApi";

import "../admin/AdminDashboard.css";

function PartnerDashboard() {
  const {
    data: pending,
    isLoading: pendingLoading,
    isError: pendingError,
  } = useGetPickupsQuery(
    { status: "Pending", page: 1, limit: 1 },
    { refetchOnMountOrArgChange: true },
  );

  const {
    data: accepted,
    isLoading: acceptedLoading,
    isError: acceptedError,
  } = useGetPickupsQuery(
    { status: "Accepted", page: 1, limit: 1 },
    { refetchOnMountOrArgChange: true },
  );

  const {
    data: completed,
    isLoading: completedLoading,
    isError: completedError,
  } = useGetPickupsQuery(
    { status: "Completed", page: 1, limit: 1 },
    { refetchOnMountOrArgChange: true },
  );

  if (pendingLoading || acceptedLoading || completedLoading) {
    return <p>Loading dashboard...</p>;
  }

  if (pendingError || acceptedError || completedError) {
    return <p>Failed to load dashboard.</p>;
  }

  return (
    <div>
      <h1 className="dashboard-title">Partner Dashboard</h1>

      <div className="stats-grid">
        <StatCard
          title="Available Pickups"
          value={pending?.total}
          icon={Truck}
        />

        <StatCard
          title="Accepted Pickups"
          value={accepted?.total}
          icon={Clock}
        />

        <StatCard
          title="Completed Pickups"
          value={completed?.total}
          icon={CheckCircle2}
        />
      </div>
    </div>
  );
}

export default PartnerDashboard;

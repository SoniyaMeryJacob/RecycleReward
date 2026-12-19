import { useGetPickupsQuery } from "../../features/pickups/pickupApi";

function PickupManagement() {
  const { data, isLoading, isError, error } = useGetPickupsQuery();

  if (isLoading) {
    return <p>Loading pickup requests...</p>;
  }

  if (isError) {
    return <p>{error?.data?.message || "Failed to load pickups"}</p>;
  }

  return (
    <div>
      <h1 className="dashboard-title">Pickup Management</h1>

      <div className="management-card">
        <pre style={{ overflowX: "auto" }}>{JSON.stringify(data, null, 2)}</pre>
      </div>
    </div>
  );
}

export default PickupManagement;

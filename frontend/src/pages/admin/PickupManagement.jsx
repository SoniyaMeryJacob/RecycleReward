import { useState } from "react";
import { useGetPickupsQuery } from "../../features/pickups/pickupApi";
import "./Management.css";

function PickupManagement() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, isError } = useGetPickupsQuery({
    page,
    limit: 5,
    ...(status && { status }),
    ...(search && { search }),
  });

  const pickups = data?.data ?? [];
  const totalPages = Math.max(data?.totalPages ?? 1, 1);

  return (
    <div>
      <h1 className="dashboard-title">Pickup Management</h1>

      <div className="management-card">
        <div className="management-header">
          <h2>All Pickup Requests</h2>

          <div className="pickup-filters">
            <input
              type="search"
              placeholder="Search by address..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />

            <select
              className="role-filter"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Accepted">Accepted</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {isLoading || isFetching ? (
          <p>Loading pickup requests...</p>
        ) : isError ? (
          <p>Failed to load pickup requests.</p>
        ) : pickups.length === 0 ? (
          <p>No pickup requests found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Resident</th>
                  <th>Partner</th>
                  <th>Category</th>
                  <th>Est. Weight</th>
                  <th>Actual Weight</th>
                  <th>Address</th>
                  <th>Pickup Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {pickups.map((pickup) => (
                  <tr key={pickup._id}>
                    <td>{pickup.residentId?.name ?? "—"}</td>

                    <td>{pickup.partnerId?.name ?? "Unassigned"}</td>

                    <td>{pickup.categoryId?.name ?? "—"}</td>

                    <td>{pickup.estimatedWeight} kg</td>

                    <td>
                      {pickup.actualWeight != null
                        ? `${pickup.actualWeight} kg`
                        : "—"}
                    </td>

                    <td>{pickup.address}</td>

                    <td>{pickup.preferredDate?.slice(0, 10) ?? "—"}</td>

                    <td>
                      <span
                        className={`pickup-status ${pickup.status?.toLowerCase()}`}
                      >
                        {pickup.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="pagination">
          <button
            className="secondary-button"
            disabled={page === 1 || isFetching}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            className="secondary-button"
            disabled={page >= totalPages || isFetching}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default PickupManagement;

import { useState } from "react";
import { useSelector } from "react-redux";

import {
  useGetPickupsQuery,
  useAcceptPickupMutation,
  useCompletePickupMutation,
} from "../../features/pickups/pickupApi";

import "../admin/Management.css";

function PartnerPickups() {
  const user = useSelector((state) => state.auth.user);

  const [status, setStatus] = useState("Pending");
  const [page, setPage] = useState(1);
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [actualWeight, setActualWeight] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const { data, isLoading, isFetching, isError } = useGetPickupsQuery(
    { status, page, limit: 5 },
    { refetchOnMountOrArgChange: true },
  );

  const [acceptPickup, { isLoading: isAccepting }] = useAcceptPickupMutation();

  const [completePickup, { isLoading: isCompleting }] =
    useCompletePickupMutation();

  const pickups = data?.data ?? [];
  const totalPages = Math.max(data?.totalPages ?? 1, 1);

  const isSaving = isAccepting || isCompleting;

  const handleAccept = async (id) => {
    if (!window.confirm("Accept this pickup request?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await acceptPickup(id).unwrap();

      setMessage("Pickup accepted successfully");
      setStatus("Accepted");
      setPage(1);
    } catch (err) {
      setError(err?.data?.message || "Failed to accept pickup");
    }
  };

  const handleSelectPickup = (pickup) => {
    setSelectedPickup(pickup);
    setActualWeight("");
    setError("");
    setMessage("");
  };

  const handleComplete = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await completePickup({
        id: selectedPickup._id,
        actualWeight: Number(actualWeight),
        categoryId: selectedPickup.categoryId?._id,
      }).unwrap();

      setMessage("Pickup completed successfully. Points awarded to resident.");

      setSelectedPickup(null);
      setActualWeight("");
      setStatus("Completed");
      setPage(1);
    } catch (err) {
      setError(err?.data?.message || "Failed to complete pickup");
    }
  };

  return (
    <div>
      <h1 className="dashboard-title">Pickup Management</h1>

      {message && (
        <p className="login-success" role="status">
          {message}
        </p>
      )}

      {error && (
        <p className="login-error" role="alert">
          {error}
        </p>
      )}

      {selectedPickup && (
        <div className="management-card">
          <h2>Complete Pickup</h2>

          <form className="management-form" onSubmit={handleComplete}>
            <div>
              <label>Resident</label>
              <input value={selectedPickup.residentId?.name ?? ""} disabled />
            </div>

            <div>
              <label>Waste Category</label>
              <input value={selectedPickup.categoryId?.name ?? ""} disabled />
            </div>

            <div>
              <label htmlFor="actualWeight">Actual Weight (kg)</label>

              <input
                id="actualWeight"
                type="number"
                min="0.1"
                step="0.1"
                value={actualWeight}
                onChange={(e) => setActualWeight(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="primary-button"
              disabled={isSaving}
            >
              {isCompleting ? "Completing..." : "Complete Pickup"}
            </button>

            <button
              type="button"
              className="secondary-button"
              disabled={isSaving}
              onClick={() => {
                setSelectedPickup(null);
                setActualWeight("");
              }}
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      <div className="management-card">
        <div className="management-header">
          <h2>Pickup Requests</h2>

          <select
            className="role-filter"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
              setSelectedPickup(null);
            }}
          >
            <option value="Pending">Available Pickups</option>

            <option value="Accepted">Accepted Pickups</option>

            <option value="Completed">Completed Pickups</option>
          </select>
        </div>

        {isLoading || isFetching ? (
          <p>Loading pickups...</p>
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
                  <th>Category</th>
                  <th>Est. Weight</th>
                  <th>Actual Weight</th>
                  <th>Address</th>
                  <th>Pickup Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {pickups.map((pickup) => (
                  <tr key={pickup._id}>
                    <td>{pickup.residentId?.name}</td>

                    <td>{pickup.categoryId?.name}</td>

                    <td>{pickup.estimatedWeight} kg</td>

                    <td>
                      {pickup.actualWeight != null
                        ? `${pickup.actualWeight} kg`
                        : "—"}
                    </td>

                    <td>{pickup.address}</td>

                    <td>{pickup.preferredDate?.slice(0, 10)}</td>

                    <td>
                      <span
                        className={`pickup-status ${pickup.status?.toLowerCase()}`}
                      >
                        {pickup.status}
                      </span>
                    </td>

                    <td className="table-actions">
                      {pickup.status === "Pending" && (
                        <button
                          className="primary-button"
                          disabled={isSaving}
                          onClick={() => handleAccept(pickup._id)}
                        >
                          Accept
                        </button>
                      )}

                      {pickup.status === "Accepted" &&
                        pickup.partnerId?._id === user?._id && (
                          <button
                            className="primary-button"
                            disabled={isSaving}
                            onClick={() => handleSelectPickup(pickup)}
                          >
                            Complete
                          </button>
                        )}

                      {pickup.status === "Completed" && "—"}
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

export default PartnerPickups;

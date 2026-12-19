import { useState } from "react";
import { useGetCategoriesQuery } from "../../features/categories/categoryApi";

import {
  useGetPickupsQuery,
  useCreatePickupMutation,
  useUpdatePickupMutation,
  useCancelPickupMutation,
} from "../../features/pickups/pickupApi";

import "../admin/Management.css";

const initialForm = {
  categoryId: "",
  estimatedWeight: "",
  address: "",
  preferredDate: "",
};

function MyPickups() {
  const { data: categoryData, isLoading: categoriesLoading } =
    useGetCategoriesQuery();

  const [page, setPage] = useState(1);

  const { data, isLoading, isError } = useGetPickupsQuery({
    page,
    limit: 5,
  });

  const [createPickup, { isLoading: isCreating }] = useCreatePickupMutation();

  const [updatePickup, { isLoading: isUpdating }] = useUpdatePickupMutation();

  const [cancelPickup, { isLoading: isCancelling }] = useCancelPickupMutation();

  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const categories = (categoryData?.data ?? []).filter(
    (category) => category.isActive !== false,
  );

  const pickups = data?.data ?? [];
  const totalPages = Math.max(data?.totalPages ?? 1, 1);

  const isSaving = isCreating || isUpdating || isCancelling;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData(initialForm);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await updatePickup({
          id: editingId,
          estimatedWeight: Number(formData.estimatedWeight),
        }).unwrap();

        setMessage("Pickup updated successfully");
      } else {
        await createPickup({
          ...formData,
          address: formData.address.trim(),
          estimatedWeight: Number(formData.estimatedWeight),
        }).unwrap();

        setMessage("Pickup requested successfully");
        setPage(1);
      }

      resetForm();
    } catch (err) {
      setError(err?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (pickup) => {
    setEditingId(pickup._id);

    setFormData({
      categoryId: pickup.categoryId?._id ?? "",
      estimatedWeight: pickup.estimatedWeight,
      address: pickup.address,
      preferredDate: pickup.preferredDate?.slice(0, 10) ?? "",
    });

    setError("");
    setMessage("");
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this pickup request?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await cancelPickup(id).unwrap();

      if (editingId === id) {
        resetForm();
      }

      setMessage("Pickup cancelled successfully");
    } catch (err) {
      setError(err?.data?.message || "Cancellation failed");
    }
  };

  return (
    <div>
      <h1 className="dashboard-title">My Pickup Requests</h1>

      <div className="management-card">
        <h2>{editingId ? "Edit Pickup" : "Request a Pickup"}</h2>

        <form className="management-form" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="categoryId">Waste Category</label>

            <select
              id="categoryId"
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              disabled={Boolean(editingId) || categoriesLoading}
              required
            >
              <option value="">Select Category</option>

              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name} ({category.pointsPerKg} pts/kg)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="estimatedWeight">Estimated Weight (kg)</label>

            <input
              id="estimatedWeight"
              type="number"
              name="estimatedWeight"
              min="0.1"
              step="0.1"
              value={formData.estimatedWeight}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="address">Pickup Address</label>

            <input
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              disabled={Boolean(editingId)}
              required
            />
          </div>

          <div>
            <label htmlFor="preferredDate">Preferred Date</label>

            <input
              id="preferredDate"
              type="date"
              name="preferredDate"
              value={formData.preferredDate}
              onChange={handleChange}
              disabled={Boolean(editingId)}
              required
            />
          </div>

          <button
            type="submit"
            className="primary-button"
            disabled={isSaving || categoriesLoading}
          >
            {isSaving
              ? "Processing..."
              : editingId
                ? "Update Pickup"
                : "Request Pickup"}
          </button>

          {editingId && (
            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
            >
              Cancel Edit
            </button>
          )}
        </form>

        {message && <p className="login-success">{message}</p>}

        {error && <p className="login-error">{error}</p>}
      </div>

      <div className="management-card">
        <h2>Pickup History</h2>

        {isLoading ? (
          <p>Loading pickups...</p>
        ) : isError ? (
          <p>Failed to load pickups.</p>
        ) : pickups.length === 0 ? (
          <p>No pickup requests found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Weight</th>
                  <th>Address</th>
                  <th>Date</th>
                  <th>Partner</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {pickups.map((pickup) => (
                  <tr key={pickup._id}>
                    <td>{pickup.categoryId?.name}</td>

                    <td>{pickup.estimatedWeight} kg</td>

                    <td>{pickup.address}</td>

                    <td>{pickup.preferredDate?.slice(0, 10)}</td>

                    <td>{pickup.partnerId?.name ?? "Unassigned"}</td>

                    <td>
                      <span
                        className={`pickup-status ${pickup.status?.toLowerCase()}`}
                      >
                        {pickup.status}
                      </span>
                    </td>

                    <td className="table-actions">
                      {pickup.status === "Pending" ? (
                        <>
                          <button
                            className="edit-button"
                            onClick={() => handleEdit(pickup)}
                            disabled={isSaving}
                          >
                            Edit
                          </button>

                          <button
                            className="danger-button"
                            onClick={() => handleCancel(pickup._id)}
                            disabled={isSaving}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        "—"
                      )}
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
            disabled={page === 1 || isLoading}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>

          <span>
            Page {page} of {totalPages}
          </span>

          <button
            className="secondary-button"
            disabled={page >= totalPages || isLoading}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}

export default MyPickups;

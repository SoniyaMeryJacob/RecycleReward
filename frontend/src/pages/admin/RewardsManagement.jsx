import { useState } from "react";
import {
  useGetRewardsQuery,
  useCreateRewardMutation,
  useUpdateRewardMutation,
  useDeactivateRewardMutation,
} from "../../features/rewards/rewardApi";
import "./Management.css";

const initialForm = {
  name: "",
  description: "",
  pointsCost: "",
  stock: "",
};

function RewardsManagement() {
  const { data, isLoading, isError } = useGetRewardsQuery();

  const [createReward, { isLoading: isCreating }] = useCreateRewardMutation();

  const [updateReward, { isLoading: isUpdating }] = useUpdateRewardMutation();

  const [deactivateReward, { isLoading: isDeactivating }] =
    useDeactivateRewardMutation();

  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const rewards = data?.data ?? [];

  const isSaving = isCreating || isUpdating || isDeactivating;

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
    setMessage("");
    setError("");

    try {
      const rewardData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        pointsCost: Number(formData.pointsCost),
        stock: Number(formData.stock),
      };

      if (editingId) {
        await updateReward({
          id: editingId,
          pointsCost: rewardData.pointsCost,
          stock: rewardData.stock,
        }).unwrap();

        setMessage("Reward updated successfully");
      } else {
        await createReward(rewardData).unwrap();

        setMessage("Reward created successfully");
      }

      resetForm();
    } catch (err) {
      setError(err?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (reward) => {
    setEditingId(reward._id);

    setFormData({
      name: reward.name,
      description: reward.description ?? "",
      pointsCost: reward.pointsCost,
      stock: reward.stock,
    });

    setError("");
    setMessage("");
  };

  const handleStatus = async (reward) => {
    setError("");
    setMessage("");

    try {
      if (reward.isActive) {
        if (!window.confirm("Deactivate this reward?")) {
          return;
        }

        await deactivateReward(reward._id).unwrap();
        setMessage("Reward deactivated");
      } else {
        await updateReward({
          id: reward._id,
          isActive: true,
        }).unwrap();

        setMessage("Reward activated");
      }
    } catch (err) {
      setError(err?.data?.message || "Operation failed");
    }
  };

  return (
    <div>
      <h1 className="dashboard-title">Rewards Management</h1>

      <div className="management-card">
        <h2>{editingId ? "Edit Reward" : "Add Reward"}</h2>

        <form className="management-form" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name">Reward Name</label>
            <input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={Boolean(editingId)}
              required
            />
          </div>

          <div>
            <label htmlFor="description">Description</label>
            <input
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              disabled={Boolean(editingId)}
              required
            />
          </div>

          <div>
            <label htmlFor="pointsCost">Points Required</label>
            <input
              id="pointsCost"
              type="number"
              name="pointsCost"
              min="1"
              value={formData.pointsCost}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="stock">Stock</label>
            <input
              id="stock"
              type="number"
              name="stock"
              min="0"
              value={formData.stock}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="primary-button" disabled={isSaving}>
            {isSaving
              ? "Saving..."
              : editingId
                ? "Update Reward"
                : "Add Reward"}
          </button>

          {editingId && (
            <button
              type="button"
              className="secondary-button"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </form>

        {message && <p className="login-success">{message}</p>}

        {error && <p className="login-error">{error}</p>}
      </div>

      <div className="management-card">
        <h2>All Rewards</h2>

        {isLoading ? (
          <p>Loading rewards...</p>
        ) : isError ? (
          <p>Failed to load rewards.</p>
        ) : !Array.isArray(rewards) ? (
          <p>Unexpected rewards response.</p>
        ) : rewards.length === 0 ? (
          <p>No rewards found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Reward</th>
                  <th>Description</th>
                  <th>Points</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {rewards.map((reward) => (
                  <tr key={reward._id}>
                    <td>{reward.name}</td>
                    <td>{reward.description}</td>
                    <td>{reward.pointsCost}</td>
                    <td>{reward.stock}</td>

                    <td>
                      <span
                        className={
                          reward.isActive ? "status-active" : "status-inactive"
                        }
                      >
                        {reward.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="table-actions">
                      <button
                        className="edit-button"
                        onClick={() => handleEdit(reward)}
                        disabled={isSaving}
                      >
                        Edit
                      </button>

                      <button
                        className={
                          reward.isActive ? "danger-button" : "primary-button"
                        }
                        onClick={() => handleStatus(reward)}
                        disabled={isSaving}
                      >
                        {reward.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default RewardsManagement;

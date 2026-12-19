import { useState } from "react";
import {
  useGetUsersQuery,
  useCreatePartnerMutation,
  useUpdatePartnerMutation,
  useDeactivatePartnerMutation,
} from "../../features/admin/adminApi";
import "./Management.css";

const initialForm = {
  name: "",
  email: "",
  password: "",
};

function UserManagement() {
  const { data, isLoading, isError } = useGetUsersQuery();

  const [createPartner, { isLoading: isCreating }] = useCreatePartnerMutation();

  const [updatePartner, { isLoading: isUpdating }] = useUpdatePartnerMutation();

  const [deactivatePartner, { isLoading: isDeactivating }] =
    useDeactivatePartnerMutation();

  const [formData, setFormData] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [roleFilter, setRoleFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const users = data?.data ?? [];

  const filteredUsers = Array.isArray(users)
    ? users.filter((user) => roleFilter === "all" || user.role === roleFilter)
    : [];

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
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await updatePartner({
          id: editingId,
          name: formData.name.trim(),
        }).unwrap();

        setMessage("Partner updated successfully");
      } else {
        await createPartner({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        }).unwrap();

        setMessage("Partner created successfully");
      }

      resetForm();
    } catch (err) {
      setError(err?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (user) => {
    setEditingId(user._id);

    setFormData({
      name: user.name,
      email: user.email,
      password: "",
    });

    setError("");
    setMessage("");
  };

  const handleStatus = async (user) => {
    setError("");
    setMessage("");

    try {
      if (user.isActive) {
        if (!window.confirm("Deactivate this partner?")) {
          return;
        }

        await deactivatePartner(user._id).unwrap();
        setMessage("Partner deactivated");
      } else {
        await updatePartner({
          id: user._id,
          isActive: true,
        }).unwrap();

        setMessage("Partner activated");
      }
    } catch (err) {
      setError(err?.data?.message || "Operation failed");
    }
  };

  return (
    <div>
      <h1 className="dashboard-title">User & Partner Management</h1>

      <div className="management-card">
        <h2>{editingId ? "Edit Partner" : "Create Partner"}</h2>

        <form className="management-form" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="name">Partner Name</label>
            <input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              disabled={Boolean(editingId)}
              required
            />
          </div>

          {!editingId && (
            <div>
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <button type="submit" className="primary-button" disabled={isSaving}>
            {isSaving
              ? "Saving..."
              : editingId
                ? "Update Partner"
                : "Create Partner"}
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
        <div className="management-header">
          <h2>All Users</h2>

          <select
            aria-label="Filter by role"
            className="role-filter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="resident">Resident</option>
            <option value="partner">Partner</option>
          </select>
        </div>

        {isLoading ? (
          <p>Loading users...</p>
        ) : isError ? (
          <p>Failed to load users.</p>
        ) : !Array.isArray(users) ? (
          <p>Unexpected users response.</p>
        ) : filteredUsers.length === 0 ? (
          <p>No users found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user._id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td className="capitalize">{user.role}</td>

                    <td>
                      <span
                        className={
                          user.isActive ? "status-active" : "status-inactive"
                        }
                      >
                        {user.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="table-actions">
                      {user.role === "partner" ? (
                        <>
                          <button
                            className="edit-button"
                            onClick={() => handleEdit(user)}
                            disabled={isSaving}
                          >
                            Edit
                          </button>

                          <button
                            className={
                              user.isActive ? "danger-button" : "primary-button"
                            }
                            onClick={() => handleStatus(user)}
                            disabled={isSaving}
                          >
                            {user.isActive ? "Deactivate" : "Activate"}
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
      </div>
    </div>
  );
}

export default UserManagement;

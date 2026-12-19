import { useState } from "react";
import {
  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeactivateCategoryMutation,
} from "../../features/categories/categoryApi";
import "./Management.css";

function WasteCategories() {
  const { data, isLoading, isError } = useGetCategoriesQuery();

  const [createCategory, { isLoading: isCreating }] =
    useCreateCategoryMutation();

  const [updateCategory, { isLoading: isUpdating }] =
    useUpdateCategoryMutation();

  const [deactivateCategory, { isLoading: isDeactivating }] =
    useDeactivateCategoryMutation();

  const [name, setName] = useState("");
  const [pointsPerKg, setPointsPerKg] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const categories = data?.data ?? [];

  const isSaving = isCreating || isUpdating || isDeactivating;

  const resetForm = () => {
    setName("");
    setPointsPerKg("");
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await updateCategory({
          id: editingId,
          pointsPerKg: Number(pointsPerKg),
        }).unwrap();

        setMessage("Category updated successfully");
      } else {
        await createCategory({
          name: name.trim(),
          pointsPerKg: Number(pointsPerKg),
        }).unwrap();

        setMessage("Category created successfully");
      }

      resetForm();
    } catch (err) {
      setError(err?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (category) => {
    setEditingId(category._id);
    setName(category.name);
    setPointsPerKg(category.pointsPerKg);
    setError("");
    setMessage("");
  };

  const handleStatus = async (category) => {
    setError("");
    setMessage("");

    try {
      if (category.isActive) {
        if (!window.confirm("Deactivate this category?")) {
          return;
        }

        await deactivateCategory(category._id).unwrap();
        setMessage("Category deactivated");
      } else {
        await updateCategory({
          id: category._id,
          isActive: true,
        }).unwrap();

        setMessage("Category activated");
      }
    } catch (err) {
      setError(err?.data?.message || "Operation failed");
    }
  };

  return (
    <div>
      <h1 className="dashboard-title">Waste Categories</h1>

      <div className="management-card">
        <h2>{editingId ? "Edit Category" : "Add Category"}</h2>

        <form className="management-form" onSubmit={handleSubmit}>
          <div>
            <label>Category Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={Boolean(editingId)}
              required
            />
          </div>

          <div>
            <label>Points per Kg</label>
            <input
              type="number"
              min="1"
              value={pointsPerKg}
              onChange={(e) => setPointsPerKg(e.target.value)}
              required
            />
          </div>

          <button className="primary-button" disabled={isSaving} type="submit">
            {isSaving
              ? "Saving..."
              : editingId
                ? "Update Category"
                : "Add Category"}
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
        <h2>All Categories</h2>

        {isLoading ? (
          <p>Loading categories...</p>
        ) : isError ? (
          <p>Failed to load categories.</p>
        ) : !Array.isArray(categories) ? (
          <p>Unexpected category response.</p>
        ) : categories.length === 0 ? (
          <p>No categories found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Points/Kg</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {categories.map((category) => (
                  <tr key={category._id}>
                    <td>{category.name}</td>
                    <td>{category.pointsPerKg}</td>
                    <td>
                      <span
                        className={
                          category.isActive
                            ? "status-active"
                            : "status-inactive"
                        }
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="table-actions">
                      <button
                        className="edit-button"
                        onClick={() => handleEdit(category)}
                        disabled={isSaving}
                      >
                        Edit
                      </button>

                      <button
                        className={
                          category.isActive ? "danger-button" : "primary-button"
                        }
                        onClick={() => handleStatus(category)}
                        disabled={isSaving}
                      >
                        {category.isActive ? "Deactivate" : "Activate"}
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

export default WasteCategories;


import { useEffect, useState } from "react";
import { apiRequest } from "../api/api";
import "./AdminLabs.css";

const emptyForm = {
  name: "",
  code: "",
  building: "",
  roomNumber: "",
  capacity: "",
  description: "",
  isAvailable: true,
};

function AdminLabs() {
  const [labs, setLabs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch all laboratories
  const loadLabs = async () => {
    try {
      setLoading(true);

      const data = await apiRequest("/labs");
      setLabs(data.labs || []);

      setError("");
    } catch (err) {
      setError(err.message || "Unable to load laboratories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLabs();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  // Add or update laboratory
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (Number(form.capacity) < 1) {
      setError("Capacity must be at least 1.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        capacity: Number(form.capacity),
      };

      if (editingId) {
        await apiRequest(`/labs/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setSuccess("Laboratory updated successfully.");
      } else {
        await apiRequest("/labs", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setSuccess("Laboratory added successfully.");
      }

      resetForm();
      await loadLabs();
    } catch (err) {
      setError(err.message || "Unable to save laboratory.");
    } finally {
      setSaving(false);
    }
  };

  // Load laboratory details into form
  const handleEdit = (lab) => {
    setEditingId(lab._id);

    setForm({
      name: lab.name || "",
      code: lab.code || "",
      building: lab.building || "",
      roomNumber: lab.roomNumber || "",
      capacity: String(lab.capacity ?? ""),
      description: lab.description || "",
      isAvailable: lab.isAvailable ?? true,
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete laboratory
  const handleDelete = async (lab) => {
    const confirmed = window.confirm(
      `Delete ${lab.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await apiRequest(`/labs/${lab._id}`, {
        method: "DELETE",
      });

      setSuccess("Laboratory deleted successfully.");

      await loadLabs();
    } catch (err) {
      setError(err.message || "Unable to delete laboratory.");
    }
  };

  return (
    <div className="admin-labs-page">

      {/* Page heading */}
      <div className="admin-labs-heading">
        <div>
          <span className="admin-labs-eyebrow">
            ADMINISTRATION
          </span>

          <h1>Manage Laboratories</h1>

          <p>
            Add, update and manage laboratory facilities.
          </p>
        </div>

        <div className="admin-labs-count">
          <strong>{labs.length}</strong>
          <span>Total laboratories</span>
        </div>
      </div>

      {/* Notifications */}
      {error && (
        <div className="admin-labs-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-labs-alert success">
          {success}
        </div>
      )}

      {/* Add / Edit Form */}
      <section className="admin-labs-form-card">

        <div className="admin-labs-section-heading">
          <div>
            <h2>
              {editingId ? "Edit Laboratory" : "Add New Laboratory"}
            </h2>

            <p>Enter the laboratory details below.</p>
          </div>

          {editingId && (
            <button
              type="button"
              className="admin-labs-cancel"
              onClick={resetForm}
            >
              Cancel edit
            </button>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="admin-labs-form"
        >

          <label>
            Laboratory name

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter laboratory name"
              required
            />
          </label>

          <label>
            Laboratory code

            <input
              name="code"
              value={form.code}
              onChange={handleChange}
              placeholder="Example: AI-LAB-01"
              required
            />
          </label>

          <label>
            Building

            <input
              name="building"
              value={form.building}
              onChange={handleChange}
              placeholder="Enter building"
              required
            />
          </label>

          <label>
            Room number

            <input
              name="roomNumber"
              value={form.roomNumber}
              onChange={handleChange}
              placeholder="Example: A-204"
              required
            />
          </label>

          <label>
            Capacity

            <input
              name="capacity"
              type="number"
              min="1"
              value={form.capacity}
              onChange={handleChange}
              placeholder="Enter capacity"
              required
            />
          </label>

          <label className="admin-labs-full">
            Description

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the laboratory facilities"
              rows="3"
            />
          </label>

          <label className="admin-labs-availability">
            <input
              type="checkbox"
              name="isAvailable"
              checked={form.isAvailable}
              onChange={handleChange}
            />

            Laboratory is available for reservations
          </label>

          <div className="admin-labs-form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Laboratory"
                  : "Add Laboratory"}
            </button>
          </div>

        </form>
      </section>

      {/* Laboratory Directory */}
      <section className="admin-labs-list-section">

        <div className="admin-labs-section-heading">
          <div>
            <h2>Laboratory Directory</h2>

            <p>
              Manage the laboratories registered in LabReserve.
            </p>
          </div>

          <button
            type="button"
            className="admin-labs-refresh"
            onClick={loadLabs}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="admin-labs-empty">
            Loading laboratories...
          </p>
        ) : labs.length === 0 ? (
          <p className="admin-labs-empty">
            No laboratories found. Add one above.
          </p>
        ) : (

          <div className="admin-labs-table-wrap">

            <table className="admin-labs-table">

              <thead>
                <tr>
                  <th>Laboratory</th>
                  <th>Code</th>
                  <th>Location</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {labs.map((lab) => (
                  <tr key={lab._id}>

                    <td>
                      <strong>{lab.name}</strong>

                      <small>
                        {lab.description || "No description"}
                      </small>
                    </td>

                    <td>{lab.code}</td>

                    <td>
                      {lab.building}, {lab.roomNumber}
                    </td>

                    <td>{lab.capacity}</td>

                    <td>
                      <span
                        className={`admin-labs-status ${
                          lab.isAvailable
                            ? "available"
                            : "unavailable"
                        }`}
                      >
                        {lab.isAvailable
                          ? "Available"
                          : "Unavailable"}
                      </span>
                    </td>

                    <td>
                      <div className="admin-labs-actions">

                        <button
                          type="button"
                          onClick={() => handleEdit(lab)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete"
                          onClick={() => handleDelete(lab)}
                        >
                          Delete
                        </button>

                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>

          </div>
        )}

      </section>
    </div>
  );
}

export default AdminLabs;


import { useEffect, useState } from "react";
import { apiRequest } from "../api/api";
import "./AdminEquipment.css";

const emptyForm = {
  name: "",
  code: "",
  lab: "",
  quantity: "",
  condition: "good",
  description: "",
  isAvailable: true,
};

function AdminEquipment() {
  const [equipment, setEquipment] = useState([]);
  const [labs, setLabs] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load equipment and laboratories
  const loadData = async () => {
    try {
      setLoading(true);

      const [equipmentData, labData] = await Promise.all([
        apiRequest("/equipment"),
        apiRequest("/labs"),
      ]);

      setEquipment(equipmentData.equipment || []);
      setLabs(labData.labs || []);
      setError("");
    } catch (err) {
      setError(err.message || "Unable to load equipment.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Handle form changes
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

  // Add or update equipment
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (Number(form.quantity) < 1) {
      setError("Quantity must be at least 1.");
      return;
    }

    if (!form.lab) {
      setError("Please select a laboratory.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        quantity: Number(form.quantity),
      };

      if (editingId) {
        await apiRequest(`/equipment/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });

        setSuccess("Equipment updated successfully.");
      } else {
        await apiRequest("/equipment", {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setSuccess("Equipment added successfully.");
      }

      resetForm();
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to save equipment.");
    } finally {
      setSaving(false);
    }
  };

  // Edit equipment
  const handleEdit = (item) => {
    setEditingId(item._id);

    setForm({
      name: item.name || "",
      code: item.code || "",
      lab: item.lab?._id || item.lab || "",
      quantity: String(item.quantity ?? ""),
      condition: item.condition || "good",
      description: item.description || "",
      isAvailable: item.isAvailable ?? true,
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Delete equipment
  const handleDelete = async (item) => {
    const confirmed = window.confirm(
      `Delete ${item.name}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setError("");
      setSuccess("");

      await apiRequest(`/equipment/${item._id}`, {
        method: "DELETE",
      });

      setSuccess("Equipment deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete equipment.");
    }
  };

  const goodCount = equipment.filter(
    (item) => item.condition === "good"
  ).length;

  const maintenanceCount = equipment.filter(
    (item) => item.condition === "maintenance"
  ).length;

  const damagedCount = equipment.filter(
    (item) => item.condition === "damaged"
  ).length;

  return (
    <div className="admin-equipment-page">

      {/* Page heading */}
      <div className="admin-equipment-heading">
        <div>
          <span className="admin-equipment-eyebrow">
            ADMINISTRATION
          </span>

          <h1>Manage Equipment</h1>

          <p>
            Add, update and manage laboratory equipment.
          </p>
        </div>

        <div className="admin-equipment-count">
          <strong>{equipment.length}</strong>
          <span>Total equipment items</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="admin-equipment-stats">

        <div className="admin-equipment-stat">
          <span>Good Condition</span>
          <strong>{goodCount}</strong>
        </div>

        <div className="admin-equipment-stat">
          <span>Maintenance</span>
          <strong>{maintenanceCount}</strong>
        </div>

        <div className="admin-equipment-stat">
          <span>Damaged</span>
          <strong>{damagedCount}</strong>
        </div>

      </div>

      {/* Notifications */}
      {error && (
        <div className="admin-equipment-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="admin-equipment-alert success">
          {success}
        </div>
      )}

      {/* Add / Edit Form */}
      <section className="admin-equipment-form-card">

        <div className="admin-equipment-section-heading">
          <div>
            <h2>
              {editingId ? "Edit Equipment" : "Add New Equipment"}
            </h2>

            <p>Enter equipment details below.</p>
          </div>

          {editingId && (
            <button
              type="button"
              className="admin-equipment-cancel"
              onClick={resetForm}
            >
              Cancel edit
            </button>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="admin-equipment-form"
        >

          <label>
            Equipment name

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter equipment name"
              required
            />
          </label>

          <label>
            Equipment code

            <input
              name="code"
              value={form.code}
              onChange={handleChange}
              placeholder="Example: AI-EQ-001"
              required
            />
          </label>

          <label>
            Laboratory

            <select
              name="lab"
              value={form.lab}
              onChange={handleChange}
              required
            >
              <option value="">Select laboratory</option>

              {labs.map((lab) => (
                <option key={lab._id} value={lab._id}>
                  {lab.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Quantity

            <input
              name="quantity"
              type="number"
              min="1"
              value={form.quantity}
              onChange={handleChange}
              placeholder="Enter quantity"
              required
            />
          </label>

          <label>
            Condition

            <select
              name="condition"
              value={form.condition}
              onChange={handleChange}
            >
              <option value="good">Good</option>
              <option value="maintenance">Maintenance</option>
              <option value="damaged">Damaged</option>
            </select>
          </label>

          <label className="admin-equipment-full">
            Description

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the equipment"
              rows="3"
            />
          </label>

          <label className="admin-equipment-availability">
            <input
              type="checkbox"
              name="isAvailable"
              checked={form.isAvailable}
              onChange={handleChange}
            />

            Equipment is available for reservations
          </label>

          <div className="admin-equipment-form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Equipment"
                  : "Add Equipment"}
            </button>
          </div>

        </form>
      </section>

      {/* Equipment Directory */}
      <section className="admin-equipment-list-section">

        <div className="admin-equipment-section-heading">
          <div>
            <h2>Equipment Directory</h2>

            <p>
              Manage equipment registered in LabReserve.
            </p>
          </div>

          <button
            type="button"
            className="admin-equipment-refresh"
            onClick={loadData}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="admin-equipment-empty">
            Loading equipment...
          </p>
        ) : equipment.length === 0 ? (
          <p className="admin-equipment-empty">
            No equipment found. Add equipment above.
          </p>
        ) : (

          <div className="admin-equipment-table-wrap">

            <table className="admin-equipment-table">

              <thead>
                <tr>
                  <th>Equipment</th>
                  <th>Code</th>
                  <th>Laboratory</th>
                  <th>Quantity</th>
                  <th>Condition</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {equipment.map((item) => (
                  <tr key={item._id}>

                    <td>
                      <strong>{item.name}</strong>

                      <small>
                        {item.description || "No description"}
                      </small>
                    </td>

                    <td>{item.code}</td>

                    <td>
                      {item.lab?.name || "Not assigned"}
                    </td>

                    <td>{item.quantity}</td>

                    <td>
                      <span
                        className={`admin-equipment-condition ${item.condition}`}
                      >
                        {item.condition}
                      </span>
                    </td>

                    <td>
                      {item.isAvailable
                        ? "Available"
                        : "Unavailable"}
                    </td>

                    <td>
                      <div className="admin-equipment-actions">

                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete"
                          onClick={() => handleDelete(item)}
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

export default AdminEquipment;

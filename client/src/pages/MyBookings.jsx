
import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '../api/api';
import './MyBookings.css';

const initialForm = {
  lab: '',
  equipment: '',
  title: '',
  description: '',
  bookingDate: '',
  startTime: '',
  endTime: '',
  participants: '1',
};

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [labs, setLabs] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const today = new Date();
  const todayString = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  const selectedLab = labs.find((lab) => lab._id === form.lab);

  const availableEquipment = useMemo(
    () =>
      equipment.filter(
        (item) => item.lab?._id === form.lab && item.isAvailable
      ),
    [equipment, form.lab]
  );

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const [bookingData, labData, equipmentData] = await Promise.all([
        apiRequest('/bookings/my'),
        apiRequest('/labs'),
        apiRequest('/equipment'),
      ]);

      setBookings(bookingData.bookings || []);
      setLabs(labData.labs || []);
      setEquipment(equipmentData.equipment || []);
    } catch (err) {
      setError(err.message || 'Unable to load booking information.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
      ...(name === 'lab' ? { equipment: '' } : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (form.startTime >= form.endTime) {
      setError('End time must be later than start time.');
      return;
    }

    if (form.bookingDate < todayString) {
      setError('Please select today or a future date.');
      return;
    }

    try {
      setSubmitting(true);

      await apiRequest('/bookings', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          equipment: form.equipment || null,
          participants: Number(form.participants),
        }),
      });

      setSuccess('Reservation request submitted successfully.');
      setForm(initialForm);
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message || 'Unable to create reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this pending reservation?'
    );

    if (!confirmed) return;

    setError('');
    setSuccess('');

    try {
      setCancellingId(bookingId);

      await apiRequest(`/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
      });

      setSuccess('Reservation cancelled successfully.');
      await loadData();
    } catch (err) {
      setError(err.message || 'Unable to cancel reservation.');
    } finally {
      setCancellingId(null);
    }
  };

  
const formatDate = (date) => {
  if (!date) return 'N/A';

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  });
};


  const counts = {
    all: bookings.length,
    pending: bookings.filter((item) => item.status === 'pending').length,
    approved: bookings.filter((item) => item.status === 'approved').length,
    rejected: bookings.filter((item) => item.status === 'rejected').length,
    cancelled: bookings.filter((item) => item.status === 'cancelled').length,
  };

  return (
    <div className="my-bookings-page">
      <div className="my-bookings-heading">
        <div>
          <span className="eyebrow">RESERVATION CENTRE</span>
          <h1>My Bookings</h1>
          <p>Create reservations and track their approval status.</p>
        </div>

        <button
          className="booking-primary-button"
          onClick={() => {
            setError('');
            setSuccess('');
            setShowForm((previous) => !previous);
          }}
        >
          {showForm ? 'Close Form' : '+ New Reservation'}
        </button>
      </div>

      {error && <div className="booking-alert error">{error}</div>}
      {success && <div className="booking-alert success">{success}</div>}

      <section className="booking-stats">
        <div><span>Total</span><strong>{counts.all}</strong></div>
        <div><span>Pending</span><strong>{counts.pending}</strong></div>
        <div><span>Approved</span><strong>{counts.approved}</strong></div>
        <div><span>Rejected</span><strong>{counts.rejected}</strong></div>
        <div><span>Cancelled</span><strong>{counts.cancelled}</strong></div>
      </section>

      {showForm && (
        <section className="booking-form-panel">
          <div className="booking-form-heading">
            <h2>Request a Reservation</h2>
            <p>Enter the details of your laboratory session.</p>
          </div>

          <form onSubmit={handleSubmit} className="booking-form">
            <label>
              Laboratory *
              <select
                name="lab"
                value={form.lab}
                onChange={handleChange}
                required
              >
                <option value="">Select a laboratory</option>
                {labs.filter((lab) => lab.isAvailable).map((lab) => (
                  <option key={lab._id} value={lab._id}>
                    {lab.name} ({lab.code})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Equipment (optional)
              <select
                name="equipment"
                value={form.equipment}
                onChange={handleChange}
                disabled={!form.lab}
              >
                <option value="">No specific equipment</option>
                {availableEquipment.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.name} ({item.quantity} available)
                  </option>
                ))}
              </select>
            </label>

            <label className="full-width">
              Reservation Title *
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. Machine Learning Practical"
                required
                maxLength={120}
              />
            </label>

            <label className="full-width">
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Briefly describe the purpose of your reservation"
                rows="3"
              />
            </label>

            <label>
              Booking Date *
              <input
                type="date"
                name="bookingDate"
                value={form.bookingDate}
                min={todayString}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Number of Participants *
              <input
                type="number"
                name="participants"
                value={form.participants}
                onChange={handleChange}
                min="1"
                max={selectedLab?.capacity || undefined}
                required
              />
              {selectedLab && (
                <small>Laboratory capacity: {selectedLab.capacity}</small>
              )}
            </label>

            <label>
              Start Time *
              <input
                type="time"
                name="startTime"
                value={form.startTime}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              End Time *
              <input
                type="time"
                name="endTime"
                value={form.endTime}
                onChange={handleChange}
                required
              />
            </label>

            <div className="booking-form-actions full-width">
              <button
                type="button"
                className="booking-secondary-button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="booking-primary-button"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Reservation'}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="my-bookings-list-panel">
        <div className="booking-list-heading">
          <div>
            <h2>Reservation History</h2>
            <p>All your submitted reservation requests.</p>
          </div>
        </div>

        {loading ? (
          <div className="booking-list-empty">Loading reservations...</div>
        ) : bookings.length === 0 ? (
          <div className="booking-list-empty">
            <div className="booking-empty-icon">▤</div>
            <h3>No reservations yet</h3>
            <p>Create your first laboratory reservation to get started.</p>
          </div>
        ) : (
          <div className="my-bookings-list">
            {bookings.map((booking) => (
              <article className="my-booking-card" key={booking._id}>
                <div className="my-booking-main">
                  <div className="my-booking-icon">▦</div>

                  <div className="my-booking-details">
                    <h3>{booking.title}</h3>
                    <p>{booking.lab?.name || 'Laboratory'}</p>
                    <div className="my-booking-meta">
                      <span>{formatDate(booking.bookingDate)}</span>
                      <span>{booking.startTime} – {booking.endTime}</span>
                      <span>{booking.participants} participants</span>
                    </div>
                    {booking.equipment?.name && (
                      <small>Equipment: {booking.equipment.name}</small>
                    )}
                    {booking.adminRemarks && (
                      <small>Admin remarks: {booking.adminRemarks}</small>
                    )}
                  </div>
                </div>

                <div className="my-booking-actions">
                  <span className={`booking-status ${booking.status}`}>
                    {booking.status}
                  </span>

                  {booking.status === 'pending' && (
                    <button
                      className="cancel-booking-button"
                      onClick={() => handleCancel(booking._id)}
                      disabled={cancellingId === booking._id}
                    >
                      {cancellingId === booking._id ? 'Cancelling...' : 'Cancel Booking'}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default MyBookings;


import { useEffect, useState } from 'react';
import { apiRequest } from '../api/api';
import './AdminBookings.css';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await apiRequest('/bookings');
      setBookings(data.bookings || []);
    } catch (err) {
      setError(err.message || 'Unable to load reservation requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const updateStatus = async (bookingId, status) => {
    const remarks = window.prompt(
      `Optional remarks for this ${status} decision:`,
      status === 'approved' ? 'Approved by administrator' : 'Rejected by administrator'
    );

    if (remarks === null) return;

    try {
      setUpdatingId(bookingId);
      setError('');
      setSuccess('');

      const data = await apiRequest(`/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          adminRemarks: remarks,
        }),
      });

      setSuccess(data.message || `Booking ${status} successfully.`);
      await loadBookings();
    } catch (err) {
      setError(err.message || 'Unable to update booking status.');
    } finally {
      setUpdatingId(null);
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

  const visibleBookings = bookings.filter(
    (booking) => filter === 'all' || booking.status === filter
  );

  return (
    <div className="admin-bookings-page">
      <div className="admin-bookings-heading">
        <div>
          <span className="eyebrow">ADMINISTRATION</span>
          <h1>Booking Management</h1>
          <p>Review reservation requests and manage approval decisions.</p>
        </div>

        <button
          className="admin-refresh-button"
          onClick={loadBookings}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {error && <div className="admin-booking-alert error">{error}</div>}
      {success && <div className="admin-booking-alert success">{success}</div>}

      <section className="admin-booking-stats">
        <div><span>Total Requests</span><strong>{counts.all}</strong></div>
        <div><span>Pending</span><strong>{counts.pending}</strong></div>
        <div><span>Approved</span><strong>{counts.approved}</strong></div>
        <div><span>Rejected</span><strong>{counts.rejected}</strong></div>
        <div><span>Cancelled</span><strong>{counts.cancelled}</strong></div>
      </section>

      <section className="admin-booking-panel">
        <div className="admin-booking-toolbar">
          <div>
            <h2>All Reservation Requests</h2>
            <p>Review the details before making an approval decision.</p>
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All Requests</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="admin-booking-empty">Loading reservation requests...</div>
        ) : visibleBookings.length === 0 ? (
          <div className="admin-booking-empty">
            <div className="admin-empty-icon">▤</div>
            <h3>No reservation requests found</h3>
            <p>There are no bookings matching this filter.</p>
          </div>
        ) : (
          <div className="admin-booking-list">
            {visibleBookings.map((booking) => (
              <article className="admin-booking-card" key={booking._id}>
                <div className="admin-booking-card-top">
                  <div>
                    <span className="admin-booking-id">
                      RESERVATION REQUEST
                    </span>
                    <h3>{booking.title}</h3>
                    <p>{booking.description || 'No description provided.'}</p>
                  </div>

                  <span className={`admin-status ${booking.status}`}>
                    {booking.status}
                  </span>
                </div>

                <div className="admin-booking-details">
                  <div>
                    <span>REQUESTED BY</span>
                    <strong>{booking.user?.name || 'Unknown user'}</strong>
                    <small>{booking.user?.email || '—'}</small>
                  </div>

                  <div>
                    <span>LABORATORY</span>
                    <strong>{booking.lab?.name || '—'}</strong>
                    <small>{booking.lab?.code || ''}</small>
                  </div>

                  <div>
                    <span>DATE & TIME</span>
                    <strong>{formatDate(booking.bookingDate)}</strong>
                    <small>{booking.startTime} – {booking.endTime}</small>
                  </div>

                  <div>
                    <span>PARTICIPANTS</span>
                    <strong>{booking.participants}</strong>
                    <small>
                      {booking.equipment?.name || 'No specific equipment'}
                    </small>
                  </div>
                </div>

                {booking.adminRemarks && (
                  <div className="admin-remarks">
                    <strong>Admin remarks:</strong> {booking.adminRemarks}
                  </div>
                )}

                {booking.status === 'pending' && (
                  <div className="admin-booking-actions">
                    <button
                      className="admin-reject-button"
                      disabled={updatingId === booking._id}
                      onClick={() => updateStatus(booking._id, 'rejected')}
                    >
                      Reject
                    </button>

                    <button
                      className="admin-approve-button"
                      disabled={updatingId === booking._id}
                      onClick={() => updateStatus(booking._id, 'approved')}
                    >
                      {updatingId === booking._id ? 'Updating...' : 'Approve'}
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default AdminBookings;

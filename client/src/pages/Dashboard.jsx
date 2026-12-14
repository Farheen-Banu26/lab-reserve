
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/api';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState({
    labs: 0,
    equipment: 0,
    bookings: 0,
    pending: 0,
    approved: 0,
  });

  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError('');

        const results = await Promise.allSettled([
          apiRequest('/labs'),
          apiRequest('/equipment'),
          apiRequest('/bookings/my'),
        ]);

        const getItems = (result, key) => {
          if (result.status !== 'fulfilled') return [];
          const data = result.value;
          return data[key] || data.data || [];
        };

        const labs = getItems(results[0], 'labs');
        const equipment = getItems(results[1], 'equipment');
        const bookings = getItems(results[2], 'bookings');

        const pending = bookings.filter(
          (booking) => booking.status === 'pending'
        ).length;

        const approved = bookings.filter(
          (booking) => booking.status === 'approved'
        ).length;

        setStats({
          labs: labs.length,
          equipment: equipment.length,
          bookings: bookings.length,
          pending,
          approved,
        });

        setRecentBookings(bookings.slice(0, 5));

        if (results.every((result) => result.status === 'rejected')) {
          setError('Unable to load dashboard data. Please check your connection.');
        }
      } catch (err) {
        setError(err.message || 'Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  
const formatDate = (date) => {
  if (!date) return 'N/A';

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC'
  });
};


  return (
    <div className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">OVERVIEW</span>
          <h1>Welcome back, {user?.name?.split(' ')[0] || 'User'}!</h1>
          <p>Here's what's happening with your laboratory reservations.</p>
        </div>

        <Link to="/labs" className="primary-action">
          + New Reservation
        </Link>
      </div>

      {error && <div className="dashboard-error">{error}</div>}

      <section className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">▦</div>
          <div>
            <p>Total Laboratories</p>
            <h2>{loading ? '...' : stats.labs}</h2>
            <span>Registered laboratories</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon purple">⚙</div>
          <div>
            <p>Total Equipment</p>
            <h2>{loading ? '...' : stats.equipment}</h2>
            <span>Registered equipment</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">▤</div>
          <div>
            <p>My Bookings</p>
            <h2>{loading ? '...' : stats.bookings}</h2>
            <span>Total reservation requests</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">✓</div>
          <div>
            <p>Approved Bookings</p>
            <h2>{loading ? '...' : stats.approved}</h2>
            <span>{stats.pending} awaiting approval</span>
          </div>
        </div>
      </section>

      <section className="dashboard-content-grid">
        <div className="dashboard-panel bookings-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Bookings</h2>
              <p>Your latest laboratory reservation requests</p>
            </div>
            <Link to="/my-bookings">View all →</Link>
          </div>

          {loading ? (
            <div className="empty-state">Loading your bookings...</div>
          ) : recentBookings.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">▤</div>
              <h3>No bookings yet</h3>
              <p>Your reservation requests will appear here.</p>
              <Link to="/labs" className="text-action">
                Explore laboratories →
              </Link>
            </div>
          ) : (
            <div className="booking-list">
              {recentBookings.map((booking) => (
                <div className="booking-row" key={booking._id}>
                  <div className="booking-symbol">▦</div>

                  <div className="booking-details">
                    <h3>{booking.title}</h3>
                    <p>
                      {booking.lab?.name || 'Laboratory'} ·{' '}
                      {formatDate(booking.bookingDate)}
                    </p>
                    <span>
                      {booking.startTime} – {booking.endTime}
                    </span>
                  </div>

                  <span className={`status-badge ${booking.status}`}>
                    {booking.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dashboard-panel quick-panel">
          <div className="panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Common tasks at your fingertips</p>
            </div>
          </div>

          <Link to="/labs" className="quick-action">
            <span className="quick-icon blue">▦</span>
            <span>
              <strong>Browse Laboratories</strong>
              <small>Explore available labs</small>
            </span>
            <span className="quick-arrow">→</span>
          </Link>

          <Link to="/equipment" className="quick-action">
            <span className="quick-icon purple">⚙</span>
            <span>
              <strong>View Equipment</strong>
              <small>Check laboratory equipment</small>
            </span>
            <span className="quick-arrow">→</span>
          </Link>

          <Link to="/my-bookings" className="quick-action">
            <span className="quick-icon orange">▤</span>
            <span>
              <strong>My Reservations</strong>
              <small>Track your booking requests</small>
            </span>
            <span className="quick-arrow">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;

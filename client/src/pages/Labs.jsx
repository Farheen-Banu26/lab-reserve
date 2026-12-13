
import { useEffect, useState } from 'react';
import { apiRequest } from '../api/api';
import './Labs.css';

const Labs = () => {
  const [labs, setLabs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLabs = async () => {
      try {
        const data = await apiRequest('/labs');
        setLabs(data.labs || []);
      } catch (err) {
        setError(err.message || 'Unable to load laboratories.');
      } finally {
        setLoading(false);
      }
    };

    fetchLabs();
  }, []);

  const filteredLabs = labs.filter((lab) =>
    `${lab.name} ${lab.code} ${lab.building} ${lab.roomNumber}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="labs-page">
      <div className="labs-heading">
        <div>
          <span className="eyebrow">RESOURCE DIRECTORY</span>
          <h1>Laboratories</h1>
          <p>Explore college laboratories and their availability.</p>
        </div>

        <div className="labs-count">
          <strong>{labs.length}</strong>
          <span>Total Labs</span>
        </div>
      </div>

      <div className="labs-toolbar">
        <input
          type="search"
          placeholder="Search by lab name, code or building..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <span>{filteredLabs.length} results</span>
      </div>

      {loading ? (
        <div className="labs-message">Loading laboratories...</div>
      ) : error ? (
        <div className="labs-error">{error}</div>
      ) : filteredLabs.length === 0 ? (
        <div className="labs-empty">
          <div className="labs-empty-icon">▦</div>
          <h2>No laboratories found</h2>
          <p>
            {search
              ? 'Try another search term.'
              : 'No laboratories have been added yet.'}
          </p>
        </div>
      ) : (
        <div className="labs-grid">
          {filteredLabs.map((lab) => (
            <article className="lab-card" key={lab._id}>
              <div className="lab-card-banner">
                <span className="lab-banner-icon">⌘</span>
                <span
                  className={`lab-availability ${
                    lab.isAvailable ? 'available' : 'unavailable'
                  }`}
                >
                  {lab.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>

              <div className="lab-card-content">
                <span className="lab-code">{lab.code}</span>
                <h2>{lab.name}</h2>
                <p className="lab-description">
                  {lab.description || 'No description provided.'}
                </p>

                <div className="lab-info">
                  <div>
                    <span>LOCATION</span>
                    <strong>
                      {lab.building} · Room {lab.roomNumber}
                    </strong>
                  </div>
                  <div>
                    <span>CAPACITY</span>
                    <strong>{lab.capacity} people</strong>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Labs;

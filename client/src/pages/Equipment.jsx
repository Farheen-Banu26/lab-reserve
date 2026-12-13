
import { useEffect, useState } from 'react';
import { apiRequest } from '../api/api';
import './Equipment.css';

const Equipment = () => {
  const [equipment, setEquipment] = useState([]);
  const [search, setSearch] = useState('');
  const [conditionFilter, setConditionFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchEquipment = async () => {
      try {
        const data = await apiRequest('/equipment');
        setEquipment(data.equipment || []);
      } catch (err) {
        setError(err.message || 'Unable to load equipment.');
      } finally {
        setLoading(false);
      }
    };

    fetchEquipment();
  }, []);

  const filteredEquipment = equipment.filter((item) => {
    const searchText = [
      item.name,
      item.code,
      item.lab?.name,
      item.lab?.code,
    ]
      .join(' ')
      .toLowerCase();

    const matchesSearch = searchText.includes(search.toLowerCase());
    const matchesCondition =
      conditionFilter === 'all' || item.condition === conditionFilter;

    return matchesSearch && matchesCondition;
  });

  const conditionLabel = (condition) => {
    const labels = {
      good: 'Good',
      maintenance: 'Maintenance',
      damaged: 'Damaged',
    };

    return labels[condition] || condition || 'Unknown';
  };

  return (
    <div className="equipment-page">
      <div className="equipment-heading">
        <div>
          <span className="eyebrow">RESOURCE DIRECTORY</span>
          <h1>Equipment Management</h1>
          <p>Explore equipment registered across college laboratories.</p>
        </div>

        <div className="equipment-count">
          <strong>{equipment.length}</strong>
          <span>Total Equipment</span>
        </div>
      </div>

      <div className="equipment-summary">
        <div>
          <span>Good Condition</span>
          <strong>
            {equipment.filter((item) => item.condition === 'good').length}
          </strong>
        </div>
        <div>
          <span>Under Maintenance</span>
          <strong>
            {equipment.filter((item) => item.condition === 'maintenance').length}
          </strong>
        </div>
        <div>
          <span>Damaged</span>
          <strong>
            {equipment.filter((item) => item.condition === 'damaged').length}
          </strong>
        </div>
      </div>

      <div className="equipment-toolbar">
        <input
          type="search"
          placeholder="Search equipment, code or laboratory..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={conditionFilter}
          onChange={(event) => setConditionFilter(event.target.value)}
        >
          <option value="all">All Conditions</option>
          <option value="good">Good</option>
          <option value="maintenance">Maintenance</option>
          <option value="damaged">Damaged</option>
        </select>

        <span>{filteredEquipment.length} results</span>
      </div>

      {loading ? (
        <div className="equipment-message">Loading equipment...</div>
      ) : error ? (
        <div className="equipment-error">{error}</div>
      ) : filteredEquipment.length === 0 ? (
        <div className="equipment-empty">
          <div className="equipment-empty-icon">⚙</div>
          <h2>No equipment found</h2>
          <p>
            {search || conditionFilter !== 'all'
              ? 'Try changing your search or filter.'
              : 'No equipment has been registered yet.'}
          </p>
        </div>
      ) : (
        <div className="equipment-grid">
          {filteredEquipment.map((item) => (
            <article className="equipment-card" key={item._id}>
              <div className="equipment-card-banner">
                <div className="equipment-symbol">⚙</div>

                <span
                  className={`equipment-availability ${
                    item.isAvailable ? 'available' : 'unavailable'
                  }`}
                >
                  {item.isAvailable ? 'Available' : 'Unavailable'}
                </span>
              </div>

              <div className="equipment-card-content">
                <span className="equipment-code">{item.code}</span>
                <h2>{item.name}</h2>
                <p className="equipment-lab">
                  {item.lab?.name || 'Laboratory not assigned'}
                </p>

                <div className="equipment-info">
                  <div>
                    <span>QUANTITY</span>
                    <strong>{item.quantity}</strong>
                  </div>

                  <div>
                    <span>CONDITION</span>
                    <strong className={`condition-text ${item.condition}`}>
                      {conditionLabel(item.condition)}
                    </strong>
                  </div>
                </div>

                {item.description && (
                  <p className="equipment-description">{item.description}</p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};

export default Equipment;

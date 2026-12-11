import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { items } = useReadingList();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <nav
      aria-label="Main navigation"
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        padding: '1rem 1.5rem',
        marginBottom: '1.5rem',
        borderBottom: '1px solid #e2e8f0',
        backgroundColor: '#ffffff',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <Link
          to="/"
          style={{
            fontWeight: 700,
            fontSize: '1.15rem',
            color: '#0f172a',
            textDecoration: 'none',
          }}
        >
          Library Portal
        </Link>

        <Link to="/" style={{ color: '#334155', textDecoration: 'none' }}>
          Catalog
        </Link>

        <Link to="/bookings" style={{ color: '#334155', textDecoration: 'none' }}>
          Book a Space
        </Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span
          aria-label="Reading list count"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.35rem 0.75rem',
            borderRadius: '999px',
            backgroundColor: '#eff6ff',
            color: '#1d4ed8',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          Reading List ({items.length})
        </span>

        {token ? (
          <button
            type="button"
            onClick={handleLogout}
            style={{
              padding: '0.4rem 0.85rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              backgroundColor: '#ffffff',
              color: '#0f172a',
              cursor: 'pointer',
            }}
          >
            Logout
          </button>
        ) : (
          <>
            <Link to="/login" style={{ color: '#2563eb', textDecoration: 'none' }}>
              Login
            </Link>
            <Link
              to="/register"
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: '6px',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                textDecoration: 'none',
              }}
            >
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}

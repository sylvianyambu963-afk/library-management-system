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
    <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 1.5rem', marginBottom: '1.5rem', borderBottom: '1px solid #e2e8f0', backgroundColor: '#fff' }}>
      <div style={{ display: 'flex', gap: '1.25rem' }}>
        <Link to="/" style={{ fontWeight: 700, textDecoration: 'none', color: '#0f172a' }}>Library Portal</Link>
        <Link to="/" style={{ textDecoration: 'none', color: '#334155' }}>Catalog</Link>
        <Link to="/bookings" style={{ textDecoration: 'none', color: '#334155' }}>Book a Space</Link>
        {token && <Link to="/admin/borrow-requests" style={{ textDecoration: 'none', color: '#334155' }}>Borrow Requests</Link>}
        {token && <Link to="/admin/bookings" style={{ textDecoration: 'none', color: '#334155' }}>All Bookings</Link>}
      </div>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <span style={{ fontWeight: 600 }}>Reading List ({items.length})</span>
        {token ? (
          <button type="button" onClick={handleLogout}>Logout</button>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

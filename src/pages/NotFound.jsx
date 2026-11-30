import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="notfound-shell">
      <div className="card notfound-card">
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '3.2rem',
            fontWeight: 700,
            color: 'var(--accent-light)',
            lineHeight: 1,
            marginBottom: 14,
          }}
        >
          404
        </div>
        <h1 style={{ margin: '0 0 10px', fontFamily: 'var(--font-display)', fontSize: '1.5rem' }}>
          Page Not Found
        </h1>
        <p style={{ margin: '0 0 24px', color: 'var(--text-secondary)', fontSize: '0.94rem' }}>
          The page you are looking for does not exist or may have moved.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} />
          <span>Return to RAMESH.DEV</span>
        </Link>
      </div>
    </div>
  );
}

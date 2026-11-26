import { Link } from 'react-router-dom';

export function Breadcrumbs({ current }: { current: string }) {
  return (
    <nav aria-label="Breadcrumb" style={{ marginBottom: 14, fontSize: 14, color: 'var(--stone)' }}>
      <Link to="/" style={{ textDecoration: 'underline' }}>
        Home
      </Link>
      <span aria-hidden="true"> / </span>
      <span aria-current="page" style={{ fontWeight: 600, color: 'var(--ink)' }}>
        {current}
      </span>
    </nav>
  );
}

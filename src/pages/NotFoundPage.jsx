import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes.js';

export function NotFoundPage() {
  return (
    <section className="not-found-page" aria-label="Page not found">
      <div className="not-found-code">404</div>
      <h1>Page not found</h1>
      <p>The page you are looking for does not exist or has been moved.</p>
      <Link to={ROUTES.HOME} className="not-found-btn">
        Back to Home
      </Link>
    </section>
  );
}

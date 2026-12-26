import { Link } from 'react-router-dom';
import { PageTransition } from '../components/MotionPrimitives.jsx';

export function NotFoundPage() {
  return (
    <PageTransition>
      <section className="section">
        <div className="container">
          <h1>Page not found</h1>
          <p>The page you are looking for does not exist.</p>
          <Link className="btn btn-blue" to="/">
            Back to Home <span>↗</span>
          </Link>
        </div>
      </section>
    </PageTransition>
  );
}

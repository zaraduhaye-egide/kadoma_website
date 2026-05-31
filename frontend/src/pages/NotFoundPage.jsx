import { Link } from 'react-router-dom';
import Layout from '../components/Layout';

export default function NotFoundPage() {
  return (
    <Layout>
      <div className="max-w-lg mx-auto px-4 py-24 text-center">
        <p className="text-8xl font-extrabold text-primary-200">404</p>
        <h1 className="text-2xl font-bold text-gray-900 mt-4">Page Not Found</h1>
        <p className="text-gray-600 mt-2">The page you are looking for does not exist.</p>
        <Link to="/" className="btn-primary inline-block mt-8">Go Home</Link>
      </div>
    </Layout>
  );
}

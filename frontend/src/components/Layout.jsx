import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout({ children, searchQuery, onSearchChange }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar searchQuery={searchQuery} onSearchChange={onSearchChange} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

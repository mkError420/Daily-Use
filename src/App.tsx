import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Products from './pages/Products';
import Sales from './pages/Sales';
import Reports from './pages/Reports';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');

  useEffect(() => {
    // Cleanup empty link tags that cause react-to-print warnings
    const cleanupEmptyLinks = () => {
      const links = document.querySelectorAll('link[href=""], link:not([href])');
      links.forEach(link => {
        // Only remove if it's a stylesheet or similar that react-to-print would care about
        if (link.getAttribute('rel') === 'stylesheet' || !link.getAttribute('href')) {
          link.remove();
        }
      });
    };

    cleanupEmptyLinks();
    
    // Also observe for dynamically added ones
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.addedNodes.length) {
          cleanupEmptyLinks();
        }
      });
    });

    observer.observe(document.head, { childList: true });
    return () => observer.disconnect();
  }, []);

  const getPageTitle = () => {
    switch (activePage) {
      case 'dashboard': return 'Dashboard Overview';
      case 'pos': return 'Point of Sale';
      case 'products': return 'Inventory Management';
      case 'sales': return 'Sales History';
      case 'reports': return 'Analytics & Reports';
      default: return 'PharmaPOS';
    }
  };

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'pos':
        return <POS />;
      case 'products':
        return <Products />;
      case 'sales':
        return <Sales />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans text-slate-900">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={getPageTitle()} />
        <main className="flex-1 overflow-y-auto">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

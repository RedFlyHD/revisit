import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { VERSION, getVersionDisplay } from '../config/version';

export function Navbar() {
  const location = useLocation();
  const { theme, setTheme } = useTheme();

  const isActive = (path: string) => location.pathname === path;

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
  };

  return (
    <nav className="sticky top-0 z-30 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-2 font-display font-bold text-xl text-primary-600 dark:text-primary-400"
            >
              <span className="text-2xl">🚗</span>
              Revisit
            </Link>
            {VERSION.status === 'stable' ? (
              <span 
                className="px-2 py-1 text-xs font-semibold rounded-full border"
                style={{ 
                  backgroundColor: 'rgb(220, 252, 231)', 
                  color: 'rgb(21, 128, 61)',
                  borderColor: 'rgb(134, 239, 172)'
                }}
              >
                {getVersionDisplay()}
              </span>
            ) : VERSION.status === 'beta' ? (
              <span 
                className="px-2 py-1 text-xs font-semibold rounded-full border"
                style={{ 
                  backgroundColor: 'rgb(254, 243, 199)', 
                  color: 'rgb(180, 83, 9)',
                  borderColor: 'rgb(252, 211, 77)'
                }}
              >
                {getVersionDisplay()}
              </span>
            ) : (
              <span 
                className="px-2 py-1 text-xs font-semibold rounded-full border"
                style={{ 
                  backgroundColor: 'rgb(254, 226, 226)', 
                  color: 'rgb(185, 28, 28)',
                  borderColor: 'rgb(252, 165, 165)'
                }}
              >
                {getVersionDisplay()}
              </span>
            )}
          </div>

          <div className="flex items-center gap-6">
            <Link
              to="/themes"
              className={`text-sm font-medium transition-colors ${
                isActive('/themes')
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Thèmes
            </Link>
            <Link
              to="/stats"
              className={`text-sm font-medium transition-colors ${
                isActive('/stats')
                  ? 'text-primary-600 dark:text-primary-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              Stats
            </Link>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-button hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-auto py-8 border-t border-gray-200 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          <p>
            Revisit · Révise ton Code de la route simplement · Données:{' '}
            <a
              href="https://www.securite-routiere.gouv.fr/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary-600 dark:text-primary-400 hover:underline"
            >
              Sécurité Routière
            </a>
          </p>
          <p className="mt-2 text-xs">
            Licence CC BY-NC-SA 4.0 · Gratuit et sans publicité · {getVersionDisplay()}
          </p>
        </div>
      </div>
    </footer>
  );
}

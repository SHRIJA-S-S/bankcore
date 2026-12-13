import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { buttonClasses } from '../components/ui/Button';

export function NotFoundPage() {
  const { user, isAdmin } = useAuth();
  const home = !user ? '/login' : isAdmin ? '/admin' : '/';
  useDocumentTitle('Page not found');

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-bank-canvas px-5 py-16 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100">
        <Compass className="h-5 w-5 text-bank-muted" aria-hidden="true" />
      </div>
      <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.18em] text-bank-muted">
        Error 404
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-bank-navy">
        This page does not exist
      </h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-bank-muted">
        The address you followed may be mistyped, or the page may have moved. Return to your
        workspace to continue.
      </p>
      <Link to={home} className={buttonClasses('primary', 'md', 'mt-6')}>
        {user ? 'Back to workspace' : 'Go to sign in'}
      </Link>
    </div>
  );
}

import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppPage, UserProfile } from '../types/parking';

interface NavbarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage, sectionId?: string) => void;
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
}

export function Navbar({
  activePage,
  onNavigate,
  currentUser,
  onOpenAuth,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (page: AppPage, sectionId?: string) => {
    setMobileMenuOpen(false);
    onNavigate(page, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5FFF] rounded-md"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="28" height="28" rx="7" fill="#0A2540" />
            <path
              d="M9.5 20V8H15.2C17.85 8 19.5 9.48 19.5 11.82C19.5 14.16 17.85 15.65 15.2 15.65H12.35V20H9.5ZM12.35 13.3H14.9C16.12 13.3 16.72 12.74 16.72 11.82C16.72 10.9 16.12 10.35 14.9 10.35H12.35V13.3Z"
              fill="#FFFFFF"
            />
            <rect x="16.5" y="17.5" width="4.5" height="2.5" rx="1.25" fill="#0B5FFF" />
          </svg>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900">
            Carparkedin
          </span>
        </button>

        {/* Zone 2: 4 concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => handleNav('search')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activePage === 'search'
                ? 'text-slate-950 border-[#0B5FFF]'
                : 'border-transparent hover:text-slate-950 hover:border-slate-300'
            }`}
          >
            Find Parking
          </button>
          <button
            type="button"
            onClick={() => handleNav('list-space')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activePage === 'list-space'
                ? 'text-slate-950 border-[#0B5FFF]'
                : 'border-transparent hover:text-slate-950 hover:border-slate-300'
            }`}
          >
            List Space
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'how-it-works')}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-slate-950 hover:border-slate-300 transition-colors cursor-pointer"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activePage === 'dashboard'
                ? 'text-slate-950 border-[#0B5FFF]'
                : 'border-transparent hover:text-slate-950 hover:border-slate-300'
            }`}
          >
            Dashboard
          </button>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={currentUser ? () => handleNav('dashboard') : onOpenAuth}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-[#0A2540] hover:bg-[#14375C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B5FFF] focus-visible:ring-offset-2"
          >
            {currentUser ? currentUser.name.split(' ')[0] : 'Sign In'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-1">
          <button
            type="button"
            onClick={() => handleNav('search')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activePage === 'search'
                ? 'bg-slate-100 text-slate-950'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Find Parking
          </button>
          <button
            type="button"
            onClick={() => handleNav('list-space')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activePage === 'list-space'
                ? 'bg-slate-100 text-slate-950'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            List Space
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', 'how-it-works')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            How It Works
          </button>
          <button
            type="button"
            onClick={() => handleNav('dashboard')}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              activePage === 'dashboard'
                ? 'bg-slate-100 text-slate-950'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Dashboard
          </button>
          <div className="pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (currentUser) {
                  handleNav('dashboard');
                } else {
                  onOpenAuth();
                }
              }}
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0A2540] rounded-lg"
            >
              {currentUser ? `Account (${currentUser.name.split(' ')[0]})` : 'Sign In / Register'}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

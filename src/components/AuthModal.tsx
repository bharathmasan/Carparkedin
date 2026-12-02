import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { CHENNAI_LOCALITIES, DEFAULT_DEMO_USER } from '../data/chennaiListings';
import { ChennaiLocality, UserProfile, UserRole } from '../types/parking';

interface AuthModalProps {
  isOpen: boolean;
  initialRole?: UserRole;
  onClose: () => void;
  onAuthenticated: (user: UserProfile) => void;
}

export function AuthModal({
  isOpen,
  initialRole = 'renter',
  onClose,
  onAuthenticated,
}: AuthModalProps) {
  const [mode, setMode] = useState<'signin' | 'register'>('signin');
  const [role, setRole] = useState<UserRole>(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [locality, setLocality] = useState<ChennaiLocality>('Anna Nagar');
  const [vehicleModel, setVehicleModel] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (phone.trim().length < 8) {
        setError('Please enter a valid Indian mobile number.');
        return;
      }

      const newUser: UserProfile = {
        id: `user-${Date.now()}`,
        name: name.trim(),
        email: cleanEmail,
        phone: phone.trim(),
        role,
        preferredLocality: locality,
        vehicleModel: vehicleModel.trim() || undefined,
        joinedDate: 'December 2026',
        isDemoAccount: true,
      };
      onAuthenticated(newUser);
      onClose();
      return;
    }

    // Local demonstration sign-in
    const signedInUser: UserProfile = {
      ...DEFAULT_DEMO_USER,
      email: cleanEmail,
      role,
      name:
        cleanEmail === DEFAULT_DEMO_USER.email
          ? DEFAULT_DEMO_USER.name
          : cleanEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    };
    onAuthenticated(signedInUser);
    onClose();
  };

  const handleInstantDemoSignIn = (selectedRole: UserRole) => {
    onAuthenticated({
      ...DEFAULT_DEMO_USER,
      role: selectedRole,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-md overflow-hidden shadow-xl">
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 id="auth-modal-title" className="font-display text-lg font-bold text-slate-950">
              {mode === 'signin' ? 'Sign in to Carparkedin' : 'Create your Chennai account'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Local demonstration session · Ready for backend auth integration
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6">
          {/* Mode Segmented Control */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setError('');
              }}
              className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'signin'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-slate-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Register
            </button>
          </div>

          {/* Account Role Choice */}
          <div className="mb-4">
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Account type
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole('renter')}
                className={`py-2.5 px-3 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                  role === 'renter'
                    ? 'border-[#0B5FFF] bg-[#0B5FFF]/5 text-[#0B5FFF]'
                    : 'border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                Car Owner (Renter)
              </button>
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`py-2.5 px-3 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                  role === 'owner'
                    ? 'border-[#0B5FFF] bg-[#0B5FFF]/5 text-[#0B5FFF]'
                    : 'border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                Parking Space Owner
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-slate-700 mb-1">
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Arvind Rajagopal"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/25 focus:border-[#0B5FFF]"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="block text-xs font-medium text-slate-700 mb-1">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/25 focus:border-[#0B5FFF]"
              />
            </div>

            {mode === 'register' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="auth-phone"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Mobile number
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98400 00000"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/25 focus:border-[#0B5FFF]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="auth-locality"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Primary locality
                    </label>
                    <select
                      id="auth-locality"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value as ChennaiLocality)}
                      className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/25 focus:border-[#0B5FFF]"
                    >
                      {CHENNAI_LOCALITIES.map((loc) => (
                        <option key={loc.name} value={loc.name}>
                          {loc.name} ({loc.pinCode})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {role === 'renter' && (
                  <div>
                    <label
                      htmlFor="auth-car"
                      className="block text-xs font-medium text-slate-700 mb-1"
                    >
                      Car model (optional)
                    </label>
                    <input
                      id="auth-car"
                      type="text"
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      placeholder="e.g. Tata Nexon EV / Honda City"
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B5FFF]/25 focus:border-[#0B5FFF]"
                    />
                  </div>
                )}
              </>
            )}

            {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

            <button
              type="submit"
              className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0B5FFF] hover:bg-[#0847C4] rounded-lg transition-colors cursor-pointer"
            >
              {mode === 'signin' ? 'Continue' : 'Create Account'}
            </button>
          </form>

          {/* Instant Demo Access */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <p className="text-xs text-slate-500 mb-2.5">
              Or try immediately with a pre-filled Chennai demo profile:
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleInstantDemoSignIn('renter')}
                className="py-2 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Demo Renter
              </button>
              <button
                type="button"
                onClick={() => handleInstantDemoSignIn('owner')}
                className="py-2 px-3 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Demo Space Owner
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

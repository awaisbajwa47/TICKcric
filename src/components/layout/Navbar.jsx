import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Calendar, HelpCircle, Ticket, LogIn, User, LogOut, ShieldCheck } from 'lucide-react';
import { loadDemoPasses } from '../../utils/demoPasses';
import { useAuth } from '../../context/AuthContext';
import { fetchUserBookings } from '../../services/bookingService';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/matches', label: 'Matches' },
  { to: '/my-tickets', label: 'My Tickets' },
  { to: '/help', label: 'Help' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ticketCount, setTicketCount] = useState(() => loadDemoPasses().length);
  const [bounceKey, setBounceKey] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, isSupabaseConfigured, signOut } = useAuth();

  useEffect(() => {
    let active = true;
    const syncCount = async () => {
      const nextCount =
        isSupabaseConfigured && user
          ? (await fetchUserBookings(user)).length
          : loadDemoPasses().length;
      if (!active) return;
      setTicketCount((prev) => {
        if (nextCount !== prev) {
          setBounceKey((k) => k + 1);
        }
        return nextCount;
      });
    };

    syncCount();
    window.addEventListener('tickcric:passes-changed', syncCount);
    window.addEventListener('storage', syncCount);
    return () => {
      active = false;
      window.removeEventListener('tickcric:passes-changed', syncCount);
      window.removeEventListener('storage', syncCount);
    };
  }, [location.pathname, isSupabaseConfigured, user]);

  const handleLogout = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  const displayName =
    profile?.full_name?.split(' ')[0] ||
    user?.user_metadata?.full_name?.split(' ')[0] ||
    user?.email?.split('@')[0] ||
    'Profile';

  const isAdmin = Boolean(user && profile?.role === 'admin');

  return (
    <header className="sticky top-0 z-50 border-b border-[#213B33] bg-[#101820]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand with Official TICKcric Logo */}
        <Link to="/" className="group flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-[#35D07F]/40 bg-white p-0.5 shadow-lg shadow-[#35D07F]/15 transition-transform duration-200 group-hover:scale-105">
            <img
              src="/media/logo-tickcric.jpeg"
              alt="TICKcric Logo"
              data-testid="navbar-logo"
              className="h-full w-full rounded-lg object-contain"
            />
          </div>
          <div className="leading-none">
            <span className="font-display text-2xl font-bold tracking-wider text-white">
              TICK<span className="text-[#35D07F]">CRIC</span>
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9CA3AF]">
              Cricket Tickets
            </p>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#172B25] text-[#35D07F]'
                    : 'text-[#9CA3AF] hover:bg-[#172B25]/70 hover:text-white'
                }`
              }
            >
              {link.to === '/help' && <HelpCircle className="h-3.5 w-3.5" />}
              {link.to === '/my-tickets' && <Ticket className="h-3.5 w-3.5" />}
              <span>{link.label}</span>
              {link.to === '/my-tickets' && ticketCount > 0 && (
                <span
                  key={bounceKey}
                  data-testid="navbar-ticket-count"
                  className="animate-cart-bounce ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#35D07F] px-1.5 text-[11px] font-bold text-[#101820]"
                >
                  {ticketCount}
                </span>
              )}
            </NavLink>
          ))}
          {isAdmin && (
            <NavLink
              to="/admin"
              data-testid="navbar-admin-link"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#F5B942]/15 text-[#F5B942]'
                    : 'text-[#F5B942]/80 hover:bg-[#172B25] hover:text-[#F5B942]'
                }`
              }
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Admin</span>
            </NavLink>
          )}
        </nav>

        {/* Desktop Auth + Primary CTA */}
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link
                to="/profile"
                data-testid="navbar-profile-link"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2E5247] bg-[#172B25] px-3 py-2 text-xs font-semibold text-white transition hover:border-[#35D07F]/50"
              >
                <User className="h-3.5 w-3.5 text-[#35D07F]" />
                <span>{displayName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#213B33] bg-[#101820] text-[#9CA3AF] transition hover:border-rose-500/40 hover:text-rose-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              data-testid="navbar-login-link"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2E5247] bg-[#172B25] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-[#35D07F]/50"
            >
              <LogIn className="h-3.5 w-3.5 text-[#35D07F]" />
              Sign In
            </Link>
          )}

          <Link
            to="/matches"
            className="btn-book-feedback inline-flex items-center gap-1.5 rounded-xl bg-[#35D07F] px-4 py-2 text-sm font-bold text-[#101820] shadow-md shadow-[#35D07F]/20"
          >
            <Calendar className="h-4 w-4" />
            Book Tickets
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-[#213B33] p-2 text-[#9CA3AF] hover:bg-[#172B25] hover:text-white md:hidden"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#213B33] bg-[#101820] px-4 pb-5 pt-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#172B25] text-[#35D07F]'
                      : 'text-[#9CA3AF] hover:bg-[#172B25]/70 hover:text-white'
                  }`
                }
              >
                <span>{link.label}</span>
                {link.to === '/my-tickets' && ticketCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#35D07F] px-1.5 text-[11px] font-bold text-[#101820]">
                    {ticketCount}
                  </span>
                )}
              </NavLink>
            ))}

            {user ? (
              <>
                {isAdmin && (
                  <NavLink
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-[#F5B942] hover:bg-[#172B25]/70"
                  >
                    <ShieldCheck className="h-4 w-4 text-[#F5B942]" />
                    Admin Dashboard
                  </NavLink>
                )}
                <NavLink
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#9CA3AF] hover:bg-[#172B25]/70 hover:text-white"
                >
                  <User className="h-4 w-4 text-[#35D07F]" />
                  Profile ({displayName})
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-left text-sm font-medium text-rose-300 hover:bg-rose-500/10"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <NavLink
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#9CA3AF] hover:bg-[#172B25]/70 hover:text-white"
              >
                <LogIn className="h-4 w-4 text-[#35D07F]" />
                Sign In / Register
              </NavLink>
            )}
          </nav>

          <div className="mt-4 border-t border-[#213B33] pt-4">
            <Link
              to="/matches"
              onClick={() => setMobileOpen(false)}
              className="btn-book-feedback flex items-center justify-center gap-2 rounded-xl bg-[#35D07F] px-4 py-2.5 text-sm font-bold text-[#101820]"
            >
              <Calendar className="h-4 w-4" />
              Book Match Tickets
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

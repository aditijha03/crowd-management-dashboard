import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import KloudspotLogo from '../components/common/KloudspotLogo';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
      navigate('/', { replace: true });
    } catch (err) {
      const serverMsg =
        err?.response?.data?.message ||
        err?.response?.data?.errorMessage ||
        err?.response?.data?.error;
      if (err?.response?.status === 401) {
        setError(serverMsg || 'Invalid email or password. Please try again.');
      } else {
        setError(serverMsg || 'Unable to sign in right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#182224] flex items-center justify-center px-4 py-10 sm:px-8 lg:px-16">
      {/* Grayscale ambient office background with subtle architectural grid */}
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center grayscale opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(circle at 25% 35%, rgba(255,255,255,0.16) 0%, transparent 45%), radial-gradient(circle at 75% 65%, rgba(13,148,136,0.22) 0%, transparent 50%), linear-gradient(135deg, #273135 0%, #11191b 55%, #0c2c2c 100%)',
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/65 via-black/45 to-black/60" />

      {/* Subtle architectural perspective lines */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-15"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <g stroke="#ffffff" strokeWidth="1" fill="none">
          <line x1="0" y1="240" x2="540" y2="390" />
          <line x1="0" y1="680" x2="540" y2="490" />
          <line x1="1440" y1="200" x2="900" y2="390" />
          <line x1="1440" y1="720" x2="900" y2="490" />
          <rect x="540" y="390" width="360" height="100" opacity="0.5" />
          <line x1="220" y1="300" x2="220" y2="620" opacity="0.4" />
          <line x1="1220" y1="260" x2="1220" y2="650" opacity="0.4" />
        </g>
      </svg>

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-10 lg:flex-row lg:gap-12">
        {/* Left Hero Headline */}
        <div className="max-w-lg text-center lg:text-left">
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-[40px]">
            Welcome to the
            <span className="block mt-1">Crowd Management System</span>
          </h1>
          <p className="mt-4 hidden text-sm text-gray-300/90 sm:block max-w-md">
            Monitor live venue occupancy, footfall trends, demographic insights, and
            real-time zone activity across all your sites.
          </p>
        </div>

        {/* Right Login Card */}
        <div className="w-full max-w-[390px] overflow-hidden rounded-xl bg-white shadow-2xl">
          {/* Card Header Banner */}
          <div
            className="relative flex h-28 items-center justify-center overflow-hidden px-6"
            style={{
              background: 'linear-gradient(135deg, #1b2f30 0%, #0f4644 65%, #0b5250 100%)',
            }}
          >
            {/* Geometric mesh lines matching Figma */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
              viewBox="0 0 400 120"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <g stroke="#7dd3c8" strokeWidth="0.9" fill="none">
                <polygon points="10,115 95,40 165,115" />
                <polygon points="95,40 215,15 165,115" />
                <polygon points="215,15 310,65 165,115" />
                <polygon points="310,65 395,20 390,115" />
                <line x1="0" y1="70" x2="95" y2="40" />
                <line x1="215" y1="15" x2="290" y2="0" />
              </g>
            </svg>
            <KloudspotLogo className="relative z-10 scale-105" />
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="space-y-5 px-6 py-7 sm:px-7" noValidate>
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-medium text-gray-500"
              >
                Log In <span className="text-red-500">*</span>
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={loading}
                className="w-full rounded-md border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-[#009490] focus:outline-none focus:ring-2 focus:ring-[#009490]/20 disabled:bg-gray-50"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-medium text-gray-500"
              >
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  disabled={loading}
                  className="w-full rounded-md border border-gray-300 bg-white py-2.5 pl-3.5 pr-10 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-[#009490] focus:outline-none focus:ring-2 focus:ring-[#009490]/20 disabled:bg-gray-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#009490] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#007c79] focus:outline-none focus:ring-2 focus:ring-[#009490]/40 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <span>Login</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

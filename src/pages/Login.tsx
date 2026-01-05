import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from '../components/ui/Button';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import logo from '../assets/logo.png';
import bgImage from '../assets/youware-bg.png';

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const success = await login(email, password);
      if (success) {
        navigate('/');
      } else {
        setError('Invalid email or password');
      }
    } catch (err) {
      setError('Login failed');
    } finally {
      setLoading(false);
    }
  };

  // Helper for demo purposes
  const fillDemo = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123'); // Default demo password
  };

  return (
    <div className="flex min-h-screen w-full bg-white">
      {/* Left Side - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900">
        <img 
          src={bgImage} 
          alt="Background" 
          className="absolute inset-0 h-full w-full object-cover opacity-40 mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 to-slate-900/20" />
        <div className="relative z-10 flex flex-col justify-between p-12 text-white h-full">
          <div>
            <img src={logo} alt="Logo" className="h-12 w-auto brightness-0 invert" />
          </div>
          <div className="space-y-6">
            <h1 className="text-4xl font-bold leading-tight tracking-tight">
              Professional Maintenance <br />
              <span className="text-blue-400">Made Simple.</span>
            </h1>
            <p className="text-lg text-slate-300 max-w-md">
              Streamline your maintenance requests, track progress in real-time, and connect with expert technicians effortlessly.
            </p>
          </div>
          <div className="text-sm text-slate-500">
            © {new Date().getFullYear()} KAMsolucians. All rights reserved.
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="flex w-full lg:w-1/2 items-center justify-center p-8 sm:p-12 lg:p-16 bg-gray-50 lg:bg-white">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <img src={logo} alt="Logo" className="mx-auto lg:mx-0 h-16 w-auto lg:hidden mb-6" />
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Welcome back
            </h2>
            <p className="mt-2 text-slate-600">
              Sign in to your account to manage requests.
            </p>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Email Address</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Mail className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="email"
                  required
                  className="block w-full rounded-xl border-gray-200 bg-gray-50 pl-10 py-3 text-slate-900 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 sm:text-sm"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Password</label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="password"
                  required
                  className="block w-full rounded-xl border-gray-200 bg-gray-50 pl-10 py-3 text-slate-900 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 sm:text-sm"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 border border-red-100">
                {error}
              </div>
            )}

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full py-3 text-base rounded-xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all duration-200"
            >
              {loading ? 'Signing in...' : 'Sign In'} <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <div className="text-center">
              <p className="text-sm text-slate-600">
                Don't have an account?{' '}
                <Link to="/signup" className="font-semibold text-blue-600 hover:text-blue-500 transition-colors">
                  Create account
                </Link>
              </p>
            </div>

            <div className="mt-8 pt-8 border-t border-gray-100">
              <p className="text-xs font-medium text-slate-400 text-center mb-4 uppercase tracking-wider">Demo Accounts</p>
              <div className="flex flex-wrap gap-3 justify-center">
                <button type="button" onClick={() => fillDemo('alice@example.com')} className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors">Client</button>
                <button type="button" onClick={() => fillDemo('john@kamsolucians.com')} className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors">Technician</button>
                <button type="button" onClick={() => fillDemo('admin@kamsolucians.com')} className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors">Admin</button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

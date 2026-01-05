import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from '../components/ui/Button';
import { Lock, Mail, User, MapPin, Phone, ArrowRight } from 'lucide-react';
import logo from '../assets/logo.png';
import bgImage from '../assets/youware-bg.png';

export function SignUp() {
  const navigate = useNavigate();
  const { register } = useAuthStore();
  
  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    phoneNumber: '',
    location: '',
    password: '',
    confirmPassword: ''
  });
  
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const success = await register({
        name: formData.name,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        location: formData.location,
      }, formData.password);

      if (success) {
        navigate('/');
      } else {
        setError('Registration failed. Email might be in use.');
      }
    } catch (err) {
      setError('An error occurred during registration');
    } finally {
      setLoading(false);
    }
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
              Join Our <br />
              <span className="text-blue-400">Community.</span>
            </h1>
            <p className="text-lg text-slate-300 max-w-md">
              Create an account to start managing your maintenance requests with ease and efficiency.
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
              Create Account
            </h2>
            <p className="mt-2 text-slate-600">
              Enter your details to get started.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <User className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    required
                    className="block w-full rounded-xl border-gray-200 bg-gray-50 pl-10 py-2.5 text-slate-900 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 sm:text-sm"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Mail className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    required
                    className="block w-full rounded-xl border-gray-200 bg-gray-50 pl-10 py-2.5 text-slate-900 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 sm:text-sm"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Phone className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="tel"
                    name="phoneNumber"
                    required
                    className="block w-full rounded-xl border-gray-200 bg-gray-50 pl-10 py-2.5 text-slate-900 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 sm:text-sm"
                    placeholder="+1 234 567 8900"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <MapPin className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    name="location"
                    required
                    className="block w-full rounded-xl border-gray-200 bg-gray-50 pl-10 py-2.5 text-slate-900 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 sm:text-sm"
                    placeholder="123 Main St, City, Country"
                    value={formData.location}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="password"
                    name="password"
                    required
                    className="block w-full rounded-xl border-gray-200 bg-gray-50 pl-10 py-2.5 text-slate-900 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 sm:text-sm"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Lock className="h-5 w-5 text-slate-400" />
                  </div>
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    className="block w-full rounded-xl border-gray-200 bg-gray-50 pl-10 py-2.5 text-slate-900 placeholder-gray-400 focus:border-blue-500 focus:bg-white focus:ring-blue-500 transition-all duration-200 sm:text-sm"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />
                </div>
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
              {loading ? 'Creating Account...' : 'Sign Up'} <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <div className="text-center">
              <p className="text-sm text-slate-600">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-blue-600 hover:text-blue-500 transition-colors">
                  Sign in
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

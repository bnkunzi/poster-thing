import React, { useState } from 'react';
import { Lock, AlertCircle, Building, LogIn } from 'lucide-react';

interface LoginPageProps {
  onAdminLogin: (password: string) => void;
  onError: (error: string) => void;
  error?: string;
}

export default function LoginPage({ onAdminLogin, onError, error }: LoginPageProps) {
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate authentication delay
    setTimeout(() => {
      onAdminLogin(password);
      setPassword('');
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-mut-green-900 via-mut-green-800 to-mut-green-700 flex items-center justify-center px-4 py-8">
      {/* Animated background shapes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 right-10 w-64 h-64 bg-mut-gold-400/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-20 w-80 h-80 bg-mut-gold-300/5 rounded-full blur-3xl"></div>
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="w-20 h-20 bg-mut-gold-400 rounded-xl flex items-center justify-center shadow-2xl transform hover:scale-105 transition duration-300">
                <Building className="w-10 h-10 text-mut-green-900" />
              </div>
              <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-mut-green-700 rounded-full flex items-center justify-center">
                <Lock className="w-4 h-4 text-mut-gold-400" />
              </div>
            </div>
          </div>
          
          <h1 className="text-3xl font-black text-white mb-2">Admin Portal</h1>
          <p className="text-mut-gold-200 font-semibold text-sm">Murang'a University of Technology</p>
          <p className="text-mut-green-100 text-xs mt-2">Complaints & Feedback Management System</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Decorative top bar */}
          <div className="h-1 bg-gradient-to-r from-mut-green-600 via-mut-gold-400 to-mut-green-500"></div>

          <div className="p-8">
            {/* Error Alert */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-lg flex gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-red-800 font-semibold text-sm">Authentication Failed</p>
                  <p className="text-red-700 text-xs mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Password Input */}
              <div>
                <label className="block text-sm font-bold text-mut-green-900 mb-2">
                  Admin Password
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-mut-green-600">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full pl-12 pr-12 py-3 border-2 border-mut-green-100 rounded-lg focus:outline-none focus:border-mut-green-600 transition text-slate-800 font-medium"
                    disabled={isLoading}
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 text-mut-green-600 hover:text-mut-green-900 transition"
                    disabled={isLoading}
                  >
                    {showPassword ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading || !password.trim()}
                className="w-full bg-gradient-to-r from-mut-green-600 to-mut-green-700 hover:from-mut-green-700 hover:to-mut-green-800 disabled:from-slate-300 disabled:to-slate-300 text-white font-bold py-3 rounded-lg transition transform hover:scale-105 disabled:hover:scale-100 flex items-center justify-center gap-2 shadow-lg"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    <span>Access Admin Panel</span>
                  </>
                )}
              </button>
            </form>

            {/* Help Text */}
            <div className="mt-6 p-4 bg-mut-green-50 rounded-lg border border-mut-green-200">
              <p className="text-xs text-mut-green-800">
                <span className="font-bold">Authorized personnel only.</span> Contact the IT Department for password reset requests.
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="px-8 py-4 bg-slate-50 border-t border-slate-200">
            <p className="text-xs text-slate-600 text-center">
              © 2026 Murang'a University of Technology<br />
              <span className="text-slate-500">Secure Administrative Portal</span>
            </p>
          </div>
        </div>

        {/* Security badge */}
        <div className="mt-6 text-center">
          <p className="text-mut-gold-200 text-xs font-semibold flex items-center justify-center gap-2">
            <Lock className="w-4 h-4" />
            Secure Connection
          </p>
        </div>
      </div>
    </div>
  );
}

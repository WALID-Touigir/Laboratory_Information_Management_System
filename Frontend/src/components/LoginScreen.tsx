/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FlaskConical, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { LimsUser } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface LoginScreenProps {
  onLoginSuccess: (user: LimsUser) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMessage('Please enter both email and password.');
      setStatus('error');
      return;
    }

    setStatus('loading');
    setErrorMessage('');

    try {
      await login(email, password);
      setStatus('success');
      
      const savedUser = localStorage.getItem('lims_current_user');
      const loggedInUser = savedUser ? JSON.parse(savedUser) : null;
      
      setTimeout(() => {
        if (loggedInUser) {
          onLoginSuccess(loggedInUser);
        } else {
          onLoginSuccess({
            id: 1,
            email: email,
            fullName: 'LIMS User',
            role: 'admin',
            title: 'Staff Member',
            department: 'Laboratory Ops',
            isActive: true
          });
        }
      }, 1000);
    } catch (err: any) {
      setErrorMessage(err?.response?.data?.message || err?.message || 'Login failed.');
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-mesh flex flex-col justify-center items-center p-6 font-sans">
      <main className="w-full max-w-[440px] transition-all duration-500">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-[#004ac6] text-white rounded-lg mb-4 shadow-sm">
            <FlaskConical className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-[#191b23] tracking-tight mb-1">
            Laboratory Information Management System
          </h1>
          <p className="text-sm text-[#434655]">Sign in to continue</p>
        </div>

        {/* Login Card */}
        <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-[0px_1px_3px_rgba(0,0,0,0.1),_0px_1px_2px_rgba(0,0,0,0.06)] p-8">
          {status === 'success' ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <CheckCircle2 className="w-16 h-16 text-green-600 animate-bounce mb-4" />
              <h2 className="text-xl font-bold text-[#191b23]">Access Granted</h2>
              <p className="text-sm text-[#434655] mt-1">Synchronizing clinical dashboard...</p>
            </div>
          ) : (
            <form className="space-y-6" onSubmit={handleLogin}>
              {/* Email Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#434655] block uppercase tracking-wider" htmlFor="email">
                   Email Address
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#737686] group-focus-within:text-[#004ac6] transition-colors">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    className="block w-full pl-10 pr-3 py-2.5 bg-white border border-[#c3c6d7] rounded-lg text-sm text-[#191b23] placeholder:text-[#c3c6d7] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6] transition-all"
                    id="email"
                    name="email"
                    placeholder="name@laboratory.com"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-[#434655] block uppercase tracking-wider" htmlFor="password">
                    Password
                  </label>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#737686] group-focus-within:text-[#004ac6] transition-colors">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    className="block w-full pl-10 pr-10 py-2.5 bg-white border border-[#c3c6d7] rounded-lg text-sm text-[#191b23] placeholder:text-[#c3c6d7] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6] transition-all"
                    id="password"
                    name="password"
                    placeholder="••••••••"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#737686] hover:text-[#434655] transition-colors"
                    onClick={() => setShowPassword(!showPassword)}
                    type="button"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center space-x-2">
                <input
                  className="h-4 w-4 text-[#004ac6] focus:ring-[#004ac6] border-[#c3c6d7] rounded transition-all cursor-pointer"
                  id="remember"
                  name="remember"
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <label className="text-xs text-[#434655] cursor-pointer select-none" htmlFor="remember">
                  Remember me
                </label>
              </div>

              {errorMessage && (
                <div className="text-xs text-red-600 bg-red-50 p-2.5 rounded-lg border border-red-200">
                  {errorMessage}
                </div>
              )}

              {/* Action Button */}
              <button
                className="w-full bg-[#2563eb] hover:bg-[#004ac6] text-white text-sm font-semibold py-3 px-4 rounded-lg shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2 group disabled:opacity-75 disabled:cursor-not-allowed"
                type="submit"
                disabled={status === 'loading'}
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Login</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* System Footer */}
        <footer className="mt-8 text-center space-y-1.5">
          <p className="text-[10px] font-bold text-[#737686] tracking-widest uppercase">
            Version 2.4.1 | © 2026 LIMS Enterprise
          </p>
          <div className="flex justify-center gap-4 text-xs text-[#737686]">
            <a className="hover:text-[#004ac6] transition-colors" href="#privacy" onClick={(e) => e.preventDefault()}>Privacy Policy</a>
            <a className="hover:text-[#004ac6] transition-colors" href="#terms" onClick={(e) => e.preventDefault()}>Terms of Service</a>
            <a className="hover:text-[#004ac6] transition-colors" href="#help" onClick={(e) => e.preventDefault()}>Help Center</a>
          </div>
        </footer>
      </main>
    </div>
  );
}


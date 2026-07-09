/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { School, KeyRound, User as UserIcon, ShieldAlert, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { User } from '../types';

interface AuthProps {
  users: User[];
  onLoginSuccess: (user: User) => void;
}

export default function Auth({ users, onLoginSuccess }: AuthProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password.');
      return;
    }

    const matchedUser = users.find(
      u => u.username.toLowerCase() === username.trim().toLowerCase() && u.status === 'Active'
    );

    if (!matchedUser) {
      setError('Invalid username or account is inactive.');
      return;
    }

    // In a real-world scenario, password hashing is checked server-side.
    if (matchedUser.passwordHash !== password) {
      setError('Incorrect password. Please try again.');
      return;
    }

    // Successful login
    setIsSuccess(true);
    setTimeout(() => {
      onLoginSuccess(matchedUser);
    }, 600);
  };

  const handleQuickLogin = (demoUser: User) => {
    setUsername(demoUser.username);
    setPassword(demoUser.passwordHash);
    setError('');
    
    // Auto submit simulated response
    setIsSuccess(true);
    setTimeout(() => {
      onLoginSuccess(demoUser);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background ambient radial gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 lg:p-8 z-10 transition-all duration-300">
        {/* App Logo & Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="p-3 bg-emerald-600 rounded-2xl text-white shadow-xl shadow-emerald-950/40 mb-3 animate-bounce">
            <School className="w-8 h-8" />
          </div>
          <h1 className="text-2xl lg:text-3xl font-sans font-bold text-white tracking-tight leading-none">DugsiPlus</h1>
          <p className="text-slate-400 text-xs mt-1 font-medium">Modern Responsive School Management System</p>
        </div>

        {/* Status Indicators */}
        {isSuccess ? (
          <div id="login-success-banner" className="flex flex-col items-center justify-center py-8 text-center space-y-3">
            <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-full">
              <CheckCircle className="w-12 h-12 animate-pulse" />
            </div>
            <p className="text-lg font-semibold text-emerald-400">Welcome back!</p>
            <p className="text-sm text-slate-400">Redirecting to your dashboard portal...</p>
          </div>
        ) : (
          <>
            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div id="login-error-banner" className="flex items-start gap-2.5 p-3 bg-rose-950/40 border border-rose-900/30 rounded-xl text-rose-400 text-xs font-medium">
                  <ShieldAlert className="w-4.5 h-4.5 shrink-0 text-rose-400" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs uppercase font-mono tracking-wider text-slate-400 font-bold mb-1.5">
                  Username
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <UserIcon className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    id="input-username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Enter e.g. admin"
                    className="w-full bg-slate-950/60 border border-slate-800 text-white rounded-xl py-2.5 pl-10 pr-4 text-sm placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-mono tracking-wider text-slate-400 font-bold mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="input-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-slate-950/60 border border-slate-800 text-white rounded-xl py-2.5 pl-10 pr-10 text-sm placeholder-slate-600 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                id="btn-login-submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-all shadow-lg shadow-emerald-950/20 active:translate-y-px"
              >
                Sign In
              </button>
            </form>

            {/* Quick Access Account Selector (Perfect for evaluation) */}
            <div className="mt-8 border-t border-slate-800/80 pt-6">
              <p className="text-xs font-mono uppercase tracking-wider text-slate-500 font-bold mb-3 text-center">
                Quick Access Demo Accounts
              </p>
              <div className="grid grid-cols-2 gap-2">
                {users.map((demoUser) => (
                  <button
                    key={demoUser.id}
                    id={`btn-quick-login-${demoUser.username}`}
                    type="button"
                    onClick={() => handleQuickLogin(demoUser)}
                    className="flex flex-col items-center text-center p-2.5 bg-slate-950/40 hover:bg-slate-800/50 border border-slate-800/60 rounded-xl transition-all hover:border-emerald-500/30 group"
                  >
                    <span className="text-xs font-bold text-slate-200 group-hover:text-emerald-400 transition-colors">
                      {demoUser.role}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono mt-0.5">
                      {demoUser.username}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer system details */}
      <div className="mt-6 text-center text-slate-600 text-[11px] font-mono z-10">
        <p>&copy; 2026 DugsiPlus Academy. All Rights Reserved.</p>
        <p className="mt-1">Secure Role-Based Portal Access</p>
      </div>
    </div>
  );
}

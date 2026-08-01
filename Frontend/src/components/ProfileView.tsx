/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Shield, Building, Mail, Lock, Bell, Check, AlertCircle, Loader2 } from 'lucide-react';
import { LimsUser } from '../types';
import { authService } from '../services/auth.service';

interface ProfileViewProps {
  currentUser: LimsUser;
  onUserUpdated?: (updatedUser: LimsUser) => void;
}

export default function ProfileView({ currentUser, onUserUpdated }: ProfileViewProps) {
  const userDisplayName = currentUser.fullName || (currentUser as any).name || 'LIMS User';
  
  const isAdmin = currentUser.role === 'admin';

  const [name, setName] = useState(userDisplayName);
  const [email, setEmail] = useState(currentUser.email || '');
  const [department, setDepartment] = useState(currentUser.department || '');
  const [notifications, setNotifications] = useState(true);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const payload = {
        fullName: name,
        ...(isAdmin && { email, department }),
      };

      const updated = await authService.updateProfile(payload);
      setSuccess(true);
      if (onUserUpdated) {
        onUserUpdated(updated);
      }
      setTimeout(() => setSuccess(false), 4000);
    } catch (err: any) {
      console.error("Failed to update profile:", err);
      setError(err?.response?.data?.message || err?.message || "Failed to update profile on backend server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#191b23]">User Profile</h1>
        <p className="text-sm text-[#434655] mt-1">Manage your professional credentials and account configurations synchronized with backend.</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-xs flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Profile successfully updated and synchronized with the ASP.NET Core backend.</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Card: Avatar & Summary */}
        <div className="bg-white border border-[#c3c6d7]/30 rounded-xl p-6 text-center space-y-4 shadow-sm">
          <div className="flex justify-center">
            {currentUser.avatarUrl ? (
              <img
                className="w-24 h-24 rounded-full object-cover border-2 border-[#2563eb]"
                alt={userDisplayName}
                src={currentUser.avatarUrl}
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-[#2563eb]/10 flex items-center justify-center text-[#2563eb] text-3xl font-bold border-2 border-[#2563eb]">
                {userDisplayName.split(' ').map(n => n[0]).join('')}
              </div>
            )}
          </div>
          <div>
            <h3 className="font-extrabold text-base text-[#191b23]">{userDisplayName}</h3>
            <p className="text-xs text-[#737686] font-medium mt-0.5">{currentUser.title}</p>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#004ac6] border border-blue-100 uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5" />
            <span>Role: {currentUser.role}</span>
          </div>
        </div>

        {/* Right Card: Details Form */}
        <div className="bg-white border border-[#c3c6d7]/30 rounded-xl p-6 shadow-sm md:col-span-2">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#c3c6d7]/30 pb-2">
              <h3 className="text-sm font-bold text-[#191b23] uppercase tracking-wider">Account Specifications</h3>
              <span className="text-[11px] text-[#737686] font-medium">
                {isAdmin ? 'Administrator Access: Full Edit Mode' : `${currentUser.role} Access: Editable Full Name`}
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Name (Editable for all) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#737686] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg pl-9 pr-3 py-2 text-sm focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]"
                  />
                </div>
              </div>

              {/* Email (Editable for admin, read-only for requester/analyst) */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">
                  Email Address {!isAdmin && <span className="text-[10px] text-[#737686] font-normal">(Read-only)</span>}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#737686] absolute left-3 top-2.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => isAdmin && setEmail(e.target.value)}
                    disabled={!isAdmin}
                    className={`w-full rounded-lg pl-9 pr-3 py-2 text-sm ${
                      isAdmin 
                        ? 'bg-white border border-[#c3c6d7] focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]' 
                        : 'bg-gray-50 border border-[#c3c6d7]/50 text-[#737686] cursor-not-allowed'
                    }`}
                  />
                </div>
              </div>

              {/* Department / Facility (Editable for admin, read-only for requester/analyst) */}
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">
                  Facility / Department {!isAdmin && <span className="text-[10px] text-[#737686] font-normal">(Read-only)</span>}
                </label>
                <div className="relative">
                  <Building className="w-4 h-4 text-[#737686] absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => isAdmin && setDepartment(e.target.value)}
                    disabled={!isAdmin}
                    className={`w-full rounded-lg pl-9 pr-3 py-2 text-sm ${
                      isAdmin 
                        ? 'bg-white border border-[#c3c6d7] focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]' 
                        : 'bg-gray-50 border border-[#c3c6d7]/50 text-[#737686] cursor-not-allowed'
                    }`}
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#c3c6d7]/30 flex items-center justify-between">
              {/* Notification toggle */}
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={(e) => setNotifications(e.target.checked)}
                  className="w-4 h-4 text-[#2563eb] rounded border-[#c3c6d7] focus:ring-[#2563eb]"
                />
                <span className="text-xs font-semibold text-[#434655] flex items-center gap-1">
                  <Bell className="w-3.5 h-3.5" />
                  <span>Receive system notifications</span>
                </span>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="bg-[#2563eb] hover:bg-[#004ac6] text-white px-5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all shadow-md disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : success ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Updated Successfully</span>
                  </>
                ) : (
                  <span>Update Profile</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Access Log Audit history */}
      <div className="bg-white border border-[#c3c6d7]/30 rounded-xl p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-[#191b23] uppercase tracking-wider flex items-center gap-1.5">
          <Lock className="w-4 h-4 text-[#737686]" />
          <span>Security & Authentication History</span>
        </h3>
        <div className="divide-y divide-[#c3c6d7]/30 text-xs text-[#434655]">
          <div className="py-2.5 flex justify-between">
            <span>Authenticated session via backend OAuth token exchange</span>
            <span className="font-mono text-[#737686]">Active Session</span>
          </div>
          <div className="py-2.5 flex justify-between">
            <span>Verified role privileges & authorization scope</span>
            <span className="font-mono text-[#737686] capitalize">{currentUser.role}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

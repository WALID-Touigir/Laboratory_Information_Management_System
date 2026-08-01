/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bell, ChevronDown, LogOut, User, Settings } from 'lucide-react';
import { LimsUser, LimsRole } from '../types';

interface TopBarProps {
  currentUser: LimsUser;
  onLogout: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function TopBar({
  currentUser,
  onLogout,
  searchQuery,
  setSearchQuery,
  activeTab,
  setActiveTab
}: TopBarProps) {
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    { id: 1, text: "New analysis results are ready for RQ-2023-8931.", unread: true },
    { id: 2, text: "Instrument HPLC-04 calibration threshold warning.", unread: true },
    { id: 3, text: "Product phase PHRM-90 modified spec pending review.", unread: false }
  ];

  const getInitials = (name: string) => {
    if (!name) return 'US';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  const nameToDisplay = currentUser.fullName || (currentUser as any).name || 'LIMS User';

  return (
    <header className="fixed top-0 w-full z-50 h-16 bg-white dark:bg-[#2e3039] shadow-sm border-b border-[#c3c6d7] dark:border-[#737686] flex justify-between items-center px-6">
      {/* Brand Logo & Sidebar toggle */}
      <div className="flex items-center gap-4">
        <span className="font-sans text-xl font-black text-[#004ac6] tracking-tight">
          LIMS Enterprise
        </span>
      </div>

      {/* Action utilities */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowRoleDropdown(false);
            }}
            className="p-2 rounded-full hover:bg-[#ededf9] text-[#434655] transition-colors relative cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-600 rounded-full border border-white"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-[#c3c6d7] rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="p-3 border-b border-[#c3c6d7] bg-[#f3f3fe] flex justify-between items-center">
                <span className="text-xs font-bold text-[#191b23]">Notifications</span>
                <span className="text-[10px] bg-[#004ac6] text-white px-1.5 py-0.5 rounded-full font-bold">2 New</span>
              </div>
              <div className="divide-y divide-[#ededf9]">
                {notifications.map(n => (
                  <div key={n.id} className={`p-3 text-xs text-[#191b23] hover:bg-[#f3f3fe] transition-colors ${n.unread ? 'font-medium bg-blue-50/50' : ''}`}>
                    <p>{n.text}</p>
                    <span className="text-[9px] text-[#737686] block mt-1">Just now</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Custom Role Switcher / Dropdown profile */}
        <div className="relative">
          <button
            onClick={() => {
              setShowRoleDropdown(!showRoleDropdown);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 cursor-pointer group hover:bg-[#ededf9] p-1.5 rounded-xl transition-all"
          >
            <div className="w-8 h-8 rounded-full bg-[#dce2f3] text-[#004ac6] flex items-center justify-center font-black text-xs border border-[#004ac6]/15 shadow-sm">
              {getInitials(nameToDisplay)}
            </div>
            <div className="text-left hidden lg:block">
              <p className="text-xs font-bold text-[#191b23] leading-none">{nameToDisplay}</p>
              <p className="text-[9px] text-[#737686] mt-0.5">{currentUser.title}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-[#737686] group-hover:translate-y-0.5 transition-transform" />
          </button>

          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-[#c3c6d7] rounded-xl shadow-xl z-50 overflow-hidden divide-y divide-[#ededf9]">
              {/* Account Navigation */}
              <div className="py-1">
                <button
                  onClick={() => {
                    setActiveTab('profile');
                    setShowRoleDropdown(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2.5 hover:bg-[#f3f3fe] transition-colors ${
                    activeTab === 'profile' ? 'text-[#004ac6] font-semibold bg-blue-50/40' : 'text-[#191b23]'
                  }`}
                >
                  <User className="w-4 h-4 text-[#737686]" />
                  <span>My Profile</span>
                </button>
                <button
                  onClick={() => {
                    if (currentUser.role === 'admin') {
                      setActiveTab('settings');
                    } else {
                      setActiveTab('profile');
                    }
                    setShowRoleDropdown(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2.5 hover:bg-[#f3f3fe] transition-colors ${
                    activeTab === 'settings' ? 'text-[#004ac6] font-semibold bg-blue-50/40' : 'text-[#191b23]'
                  }`}
                >
                  <Settings className="w-4 h-4 text-[#737686]" />
                  <span>Settings</span>
                </button>
              </div>

              {/* Log Out */}
              <div className="py-1">
                <button
                  onClick={onLogout}
                  className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

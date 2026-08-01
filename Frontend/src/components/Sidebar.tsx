/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  LayoutDashboard,
  FlaskConical,
  Package,
  BarChart3,
  Cpu,
  UserCheck,
  Users,
  Layers,
  ClipboardList,
  Building,
  Ruler,
  MapPin,
  Plus,
  Settings,
  LogOut,
  User,
  Inbox,
  CheckSquare
} from 'lucide-react';
import { LimsUser } from '../types';

interface SidebarProps {
  currentUser: LimsUser;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  onOpenNewRequestModal: () => void;
}

export default function Sidebar({
  currentUser,
  activeTab,
  setActiveTab,
  onLogout,
  onOpenNewRequestModal
}: SidebarProps) {
  // Navigation lists depending on roles
  const requesterNav = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'new-request', name: 'New Analysis Request', icon: Plus },
    { id: 'my-requests', name: 'My Requests', icon: ClipboardList },
    { id: 'reports', name: 'Request Reports', icon: BarChart3 },
    { id: 'profile', name: 'Profile', icon: User }
  ];

  const analystNav = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'receive', name: 'Receive Samples', icon: Inbox },
    { id: 'results', name: 'Enter Results', icon: FlaskConical },
    { id: 'completed', name: 'Completed Analyses', icon: CheckSquare },
    { id: 'reports', name: 'Reports', icon: BarChart3 },
    { id: 'profile', name: 'Profile', icon: User }
  ];

  const adminNavMain = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', name: 'Users', icon: Users },
    { id: 'products', name: 'Products', icon: Package },
    { id: 'phases', name: 'Product Phases', icon: Layers },
    { id: 'analysis-types', name: 'Analysis Types', icon: ClipboardList },
    { id: 'parameters', name: 'Analysis Parameters', icon: Ruler }
  ];

  const adminNavInfra = [
    { id: 'laboratories', name: 'Laboratories', icon: Building },
    { id: 'equipments', name: 'Equipments', icon: Cpu },
    { id: 'measurement', name: 'Measurement Units', icon: Ruler },
    { id: 'collection', name: 'Collection Points', icon: MapPin }
  ];

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
  };

  const userDisplayName = currentUser.fullName || (currentUser as any).name || 'LIMS User';

  return (
    <aside className="fixed left-0 top-0 h-full w-[260px] z-40 bg-[#f3f3fe] border-r border-[#c3c6d7] flex flex-col pt-20 pb-4">
      {/* Current User Card Info */}
      <div className="px-4 mb-4">
        <div className="flex items-center gap-3 p-3 bg-white border border-[#c3c6d7] rounded-xl shadow-sm">
          {currentUser.avatarUrl ? (
            <img
              className="w-10 h-10 rounded-full object-cover border border-[#c3c6d7]"
              alt={userDisplayName}
              src={currentUser.avatarUrl}
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-[#2563eb]/10 flex items-center justify-center text-[#2563eb] font-bold text-sm">
              {userDisplayName.split(' ').map(n => n[0]).join('')}
            </div>
          )}
          <div className="overflow-hidden">
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-bold text-[#191b23] truncate">{userDisplayName}</p>
              {/* Role Switcher Indicator badge */}
              <span className="text-[8px] bg-[#2563eb]/15 text-[#2563eb] font-extrabold px-1 rounded uppercase tracking-wider scale-90">
                {currentUser.role}
              </span>
            </div>
            <p className="text-[11px] text-[#737686] truncate">{currentUser.title}</p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-2">
        {currentUser.role === 'requester' && (
          <div className="space-y-1">
            {requesterNav.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-sm transition-all duration-150 text-left ${
                    isActive
                      ? 'bg-[#dce2f3] text-[#191b23] font-semibold'
                      : 'text-[#434655] hover:bg-[#e1e2ed] hover:text-[#191b23]'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-[#004ac6]' : 'text-[#737686]'}`} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {currentUser.role === 'analyst' && (
          <div className="space-y-1">
            {analystNav.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-sm transition-all duration-150 text-left ${
                    isActive
                      ? 'bg-[#dce2f3] text-[#191b23] font-semibold'
                      : 'text-[#434655] hover:bg-[#e1e2ed] hover:text-[#191b23]'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-[#004ac6]' : 'text-[#737686]'}`} />
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {currentUser.role === 'admin' && (
          <div className="space-y-4">
            <div>
              <p className="text-[10px] font-bold text-[#737686] uppercase tracking-widest px-3 mb-2">Main Navigation</p>
              <div className="space-y-1">
                {adminNavMain.map(item => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-sm transition-all duration-150 text-left ${
                        isActive
                          ? 'bg-[#dce2f3] text-[#191b23] font-semibold'
                          : 'text-[#434655] hover:bg-[#e1e2ed] hover:text-[#191b23]'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-[#004ac6]' : 'text-[#737686]'}`} />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold text-[#737686] uppercase tracking-widest px-3 mb-2">Infrastructure</p>
              <div className="space-y-1">
                {adminNavInfra.map(item => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full flex items-center gap-3 p-2.5 rounded-lg text-sm transition-all duration-150 text-left ${
                        isActive
                          ? 'bg-[#dce2f3] text-[#191b23] font-semibold'
                          : 'text-[#434655] hover:bg-[#e1e2ed] hover:text-[#191b23]'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${isActive ? 'text-[#004ac6]' : 'text-[#737686]'}`} />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Action Buttons at Sidebar Bottom */}
      <div className="mt-auto px-4">
      </div>
    </aside>
  );
}

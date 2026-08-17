/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Users,
  Search,
  Plus,
  Trash2,
  Eye,
  Pencil,
  ArrowUpDown,
  Lock,
  Mail,
  UserCheck,
  X,
  Shield,
  Info,
  Calendar
} from 'lucide-react';
import { administrationService } from '../services/administration.service';

interface UsersManagerProps {
  usersList: any[];
  setUsersList: React.Dispatch<React.SetStateAction<any[]>>;
  addAuditLog: (action: string, entity: string) => void;
}

export default function UsersManager({
  usersList,
  setUsersList,
  addAuditLog
}: UsersManagerProps) {
  // Search, Filter, Sort, Pagination States
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('fullName');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modals Active States
  const [viewItem, setViewItem] = useState<any>(null);
  const [editItem, setEditItem] = useState<any>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<any>(null);

  // Form States
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formRole, setFormRole] = useState<'requester' | 'analyst' | 'admin'>('analyst');
  const [formTitle, setFormTitle] = useState('');
  const [formDept, setFormDept] = useState('');
  const [formStatus, setFormStatus] = useState<'Active' | 'Inactive'>('Active');
  const [formError, setFormError] = useState('');

  // Helper to fetch/reload users from the backend (the single source of truth)
  const fetchUsers = async () => {
    try {
      const data = await administrationService.getUsers();
      setUsersList(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to reload users:', err);
      setUsersList([]);
    }
  };

  // Handle Sorting Toggle
  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
    setCurrentPage(1);
  };

  // Filter, Search, and Sort Logic
  const safeUsersList = Array.isArray(usersList) ? usersList : [];
  const filteredUsers = safeUsersList
    .filter(u => {
      if (!u) return false;
      const query = search.toLowerCase();
      const matchesSearch =
        (u.fullName && u.fullName.toLowerCase().includes(query)) ||
        (u.email && u.email.toLowerCase().includes(query)) ||
        (u.title && u.title.toLowerCase().includes(query)) ||
        (u.department && u.department.toLowerCase().includes(query));

      const matchesRole = roleFilter === 'all' || (u.role && u.role.toLowerCase() === roleFilter.toLowerCase());
      const matchesStatus = statusFilter === 'all' || 
        (statusFilter === 'Active' ? u.isActive === true : u.isActive === false);

      return matchesSearch && matchesRole && matchesStatus;
    })
    .sort((a, b) => {
      let valA = a?.[sortField] ?? '';
      let valB = b?.[sortField] ?? '';
      
      if (sortField === 'status') {
        valA = a?.isActive ? 'Active' : 'Inactive';
        valB = b?.isActive ? 'Active' : 'Inactive';
      }

      if (valA === null || valA === undefined) valA = '';
      if (valB === null || valB === undefined) valB = '';

      if (valA.toString().toLowerCase() < valB.toString().toLowerCase()) return sortDir === 'asc' ? -1 : 1;
      if (valA.toString().toLowerCase() > valB.toString().toLowerCase()) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  // Pagination bounds
  const totalRows = filteredUsers.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  // Form Submit: Create New User (Sends POST, reloads and refreshes table)
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Duplicate Prevention Check
    const exists = safeUsersList.some(u => u.email.toLowerCase() === formEmail.trim().toLowerCase());
    if (exists) {
      setFormError(`Conflict Detected: An account with email "${formEmail}" is already registered.`);
      return;
    }

    try {
      const userToCreate = {
        fullName: formName.trim(),
        email: formEmail.trim(),
        role: formRole,
        title: formTitle.trim() || (formRole === 'analyst' ? 'Laboratory Associate' : 'LIMS Coordinator'),
        department: formDept.trim() || (formRole === 'analyst' ? 'Quality Control' : 'Operations'),
        isActive: formStatus === 'Active',
      };

      await administrationService.createUser(userToCreate);
      addAuditLog('Created User Profile', `User: ${userToCreate.fullName} (${userToCreate.email})`);
      
      // Reload the authoritative list from backend
      await fetchUsers();
      
      setIsCreateOpen(false);
      resetForm();
    } catch (err: any) {
      console.error('Failed to create user:', err);
      setFormError(err?.response?.data?.message || err?.message || 'Failed to register new user.');
    }
  };

  // Form Submit: Edit User (Sends PUT, reloads and refreshes table)
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Duplicate Prevention Check (excluding itself)
    const exists = safeUsersList.some(
      u => u.id !== editItem.id && u.email.toLowerCase() === formEmail.trim().toLowerCase()
    );
    if (exists) {
      setFormError(`Conflict Detected: Another account with email "${formEmail}" is already registered.`);
      return;
    }

    try {
      const userToUpdate = {
        fullName: formName.trim(),
        email: formEmail.trim(),
        role: formRole,
        title: formTitle.trim(),
        department: formDept.trim(),
        isActive: formStatus === 'Active',
      };

      await administrationService.updateUser(editItem.id, userToUpdate);
      addAuditLog('Updated User Profile', `User: ${userToUpdate.fullName} (${userToUpdate.email})`);
      
      // Reload the authoritative list from backend
      await fetchUsers();
      
      setEditItem(null);
      resetForm();
    } catch (err: any) {
      console.error('Failed to update user:', err);
      setFormError(err?.response?.data?.message || err?.message || 'Failed to update user.');
    }
  };

  // Delete User Confirm (Sends DELETE, reloads and refreshes table)
  const handleDeleteConfirm = async () => {
    if (!deleteConfirmItem) return;
    try {
      await administrationService.deleteUser(deleteConfirmItem.id);
      addAuditLog('Removed User Profile', `User: ${deleteConfirmItem.fullName} (${deleteConfirmItem.email})`);
      
      // Reload the authoritative list from backend
      await fetchUsers();
      
      setDeleteConfirmItem(null);
    } catch (err: any) {
      console.error('Failed to delete user:', err);
      alert(err?.response?.data?.message || err?.message || 'Failed to delete user.');
      setDeleteConfirmItem(null);
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormEmail('');
    setFormRole('analyst');
    setFormTitle('');
    setFormDept('');
    setFormStatus('Active');
    setFormError('');
  };

  const openCreate = () => {
    resetForm();
    setIsCreateOpen(true);
  };

  const openEdit = (user: any) => {
    setEditItem(user);
    setFormName(user.fullName);
    setFormEmail(user.email);
    setFormRole(user.role);
    setFormTitle(user.title || '');
    setFormDept(user.department || '');
    setFormStatus(user.isActive ? 'Active' : 'Inactive');
    setFormError('');
  };

  return (
    <div className="bg-white border border-[#c3c6d7]/30 rounded-xl p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#c3c6d7]/30 pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#191b23]">Personnel Configuration Hub</h2>
          <p className="text-sm text-[#434655] mt-0.5">Configure operational roles, authorizations, and system credentials</p>
        </div>
        <button
          onClick={openCreate}
          className="mt-3 md:mt-0 bg-[#2563eb] text-white py-2 px-4 rounded-lg text-xs font-bold hover:bg-[#004ac6] transition-all flex items-center gap-1.5 shadow-md shadow-[#2563eb]/15 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Register New User</span>
        </button>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#737686]" />
          <input
            type="text"
            placeholder="Search by name, email, department, or title..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="w-full bg-white border border-[#c3c6d7] rounded-lg pl-9 pr-8 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
          />
          {search && (
            <button
              onClick={() => { setSearch(''); setCurrentPage(1); }}
              className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <select
            value={roleFilter}
            onChange={(e) => { setRoleFilter(e.target.value); setCurrentPage(1); }}
            className="bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs text-[#191b23] font-medium"
          >
            <option value="all">All Roles</option>
            <option value="requester">Lab Requester</option>
            <option value="analyst">Lab Analyst</option>
            <option value="admin">System Admin</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            className="bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs text-[#191b23] font-medium"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="Inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* DATA TABLE */}
      {totalRows === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-[#c3c6d7] rounded-xl bg-gray-50/50">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-4">
            <Users className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-[#191b23]">No Users Found</p>
          <p className="text-xs text-[#737686] mt-1">Try adjusting your filters or register a new personnel record.</p>
          <button
            onClick={openCreate}
            className="mt-4 px-4 py-1.5 bg-[#2563eb] hover:bg-[#004ac6] text-white text-xs font-bold rounded-lg shadow-sm"
          >
            Register New User
          </button>
        </div>
      ) : (
        <div className="border border-[#c3c6d7]/30 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f3f3fe] border-b border-[#c3c6d7]/30 text-xs font-bold text-[#434655]">
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('fullName')}>
                    <div className="flex items-center gap-1">
                      <span>Full Name</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('email')}>
                    <div className="flex items-center gap-1">
                      <span>Email</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('role')}>
                    <div className="flex items-center gap-1">
                      <span>Role</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('status')}>
                    <div className="flex items-center gap-1">
                      <span>Status</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('createdAt')}>
                    <div className="flex items-center gap-1">
                      <span>Created Date</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c3c6d7]/20 text-xs text-[#434655] font-medium bg-white">
                {paginatedUsers.map((u) => {
                  const isActive = u.isActive;
                  const isSystemAdmin = u.id === 'user-admin' || u.id === 1 || u.fullName === 'System Admin';
                  return (
                    <tr key={u.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-[#191b23]">{u.fullName}</div>
                        <div className="text-[10px] text-[#737686] mt-0.5">{u.title || 'Specialist'} • {u.department || 'Operations'}</div>
                      </td>
                      <td className="px-5 py-3.5 text-[#191b23]">{u.email}</td>
                      <td className="px-5 py-3.5">
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider border ${
                          u.role?.toLowerCase() === 'admin' || u.role?.toLowerCase() === 'administrator'
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : u.role?.toLowerCase() === 'analyst' || u.role?.toLowerCase() === 'laboratory analyst'
                            ? 'bg-blue-50 text-blue-700 border-blue-200'
                            : 'bg-green-50 text-green-700 border-green-200'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-green-500' : 'bg-red-500'}`}></span>
                          <span>{isActive ? 'Active' : 'Inactive'}</span>
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-[#737686] font-mono">{u.createdAt || '2026-07-10'}</td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                             onClick={() => setViewItem(u)}
                             className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                             title="View Profile Details"
                           >
                             <Eye className="w-4 h-4" />
                           </button>
                           <button
                             onClick={() => openEdit(u)}
                             className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                             title="Edit Personnel Spec"
                           >
                             <Pencil className="w-4 h-4" />
                           </button>
                           {!isSystemAdmin ? (
                             <button
                               onClick={() => setDeleteConfirmItem(u)}
                               className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                               title="Delete Personnel Account"
                             >
                               <Trash2 className="w-4 h-4" />
                             </button>
                           ) : (
                             <div className="w-7 h-7"></div>
                           )}
                         </div>
                       </td>
                     </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* PAGINATION CONTROL ROW */}
          <div className="px-5 py-3 bg-[#f3f3fe]/50 border-t border-[#c3c6d7]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#434655] font-bold">
            <div className="flex items-center gap-1">
              <span>Show</span>
              <select
                value={rowsPerPage}
                onChange={(e) => { setRowsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                className="bg-white border border-[#c3c6d7] rounded px-1.5 py-0.5 text-xs text-[#191b23]"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span>entries per page</span>
            </div>

            <div className="flex items-center gap-3">
              <span>
                Showing <span className="text-[#191b23]">{(currentPage - 1) * rowsPerPage + 1}</span> to{' '}
                <span className="text-[#191b23]">{Math.min(currentPage * rowsPerPage, totalRows)}</span> of{' '}
                <span className="text-[#191b23]">{totalRows}</span> entries
              </span>

              <div className="flex items-center gap-1">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(currentPage - 1)}
                  className="px-2.5 py-1 border border-[#c3c6d7] rounded-md bg-white hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-white text-xs text-[#191b23]"
                >
                  Previous
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(currentPage + 1)}
                  className="px-2.5 py-1 border border-[#c3c6d7] rounded-md bg-white hover:bg-gray-100 disabled:opacity-50 disabled:hover:bg-white text-xs text-[#191b23]"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 👁 VIEW MODAL */}
      {/* ========================================================= */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#004ac6]">
                <UserCheck className="w-5 h-5" />
                <span className="font-bold text-sm text-[#191b23]">Personnel Profile File</span>
              </div>
              <button onClick={() => setViewItem(null)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs text-[#434655]">
              <div className="flex items-center gap-4 border-b border-gray-100 pb-4">
                <div className="w-12 h-12 rounded-full bg-blue-50 text-[#2563eb] flex items-center justify-center font-black text-base">
                  {(viewItem.fullName || '').split(' ').map((n: string) => n ? n[0] : '').join('')}
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#191b23]">{viewItem.fullName}</h3>
                  <p className="text-[10px] text-[#737686] mt-0.5">Title: {viewItem.title || 'LIMS Personnel'}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Registered Email</span>
                  <span className="text-[#191b23] font-medium block break-all">{viewItem.email}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Operational Role</span>
                  <span className="text-[#191b23] font-bold block capitalize">{viewItem.role}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Department Node</span>
                  <span className="text-[#191b23] font-medium block">{viewItem.department || 'Unassigned'}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Account Status</span>
                  <span className={`inline-flex items-center gap-1 font-bold ${
                    viewItem.isActive ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {viewItem.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="space-y-0.5 col-span-2">
                  <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">System Onboarding Date</span>
                  <span className="text-[#191b23] font-medium block">{viewItem.createdAt || '2026-07-10'}</span>
                </div>
              </div>
            </div>
            <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 text-right">
              <button
                onClick={() => setViewItem(null)}
                className="bg-[#2563eb] text-white font-bold text-xs px-4 py-1.5 rounded-lg hover:bg-[#004ac6]"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ✏ EDIT MODAL */}
      {/* ========================================================= */}
      {editItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm text-[#191b23]">Edit Personnel Profile</span>
              <button onClick={() => setEditItem(null)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div className="p-6 space-y-4">
                {formError && (
                  <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-xs font-semibold">
                    {formError}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Full Name</label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Email Address</label>
                  <input
                    required
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Operational Role</label>
                    <select
                      value={formRole}
                      onChange={(e) => setFormRole(e.target.value as any)}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    >
                      <option value="requester">Lab Requester</option>
                      <option value="analyst">Lab Analyst</option>
                      <option value="admin">System Admin</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Account Status</label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as any)}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Operational Title</label>
                    <input
                      type="text"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="e.g. Lead Chemist"
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Department</label>
                    <input
                      type="text"
                      value={formDept}
                      onChange={(e) => setFormDept(e.target.value)}
                      placeholder="e.g. Dairy QC"
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    />
                  </div>
                </div>

                <div className="border-t border-gray-100 pt-4 mt-2">
                  <button
                    type="button"
                    onClick={() => {
                      alert(`Credentials Dispatch: A password reset email instruction has been sent to ${formEmail}.`);
                      addAuditLog('Triggered Password Reset', `User: ${formName} (${formEmail})`);
                    }}
                    className="w-full flex items-center justify-center gap-1.5 py-2 border border-amber-300 hover:bg-amber-50 text-amber-700 text-xs font-bold rounded-lg transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Send Password Reset Instruction</span>
                  </button>
                </div>
              </div>
              <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setEditItem(null)}
                  className="px-4 py-1.5 border border-[#c3c6d7] rounded-lg text-xs font-bold hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#2563eb] text-white text-xs font-bold rounded-lg hover:bg-[#004ac6]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ➕ CREATE MODAL */}
      {/* ========================================================= */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm text-[#191b23]">Register New Laboratory Personnel</span>
              <button onClick={() => setIsCreateOpen(false)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit}>
              <div className="p-6 space-y-4">
                {formError && (
                  <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-xs font-semibold">
                    {formError}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Full Name</label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Alice Smith"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Email Address</label>
                  <input
                    required
                    type="email"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                    placeholder="alice@lims.com"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Operational Role</label>
                    <select
                      value={formRole}
                      onChange={(e) => setFormRole(e.target.value as any)}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    >
                      <option value="requester">Lab Requester</option>
                      <option value="analyst">Lab Analyst</option>
                      <option value="admin">System Admin</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Account Status</label>
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as any)}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Operational Title</label>
                    <input
                      type="text"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="e.g. Chemist"
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Department</label>
                    <input
                      type="text"
                      value={formDept}
                      onChange={(e) => setFormDept(e.target.value)}
                      placeholder="e.g. Dairy Assays"
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    />
                  </div>
                </div>
              </div>
              <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="px-4 py-1.5 border border-[#c3c6d7] rounded-lg text-xs font-bold hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[#2563eb] text-white text-xs font-bold rounded-lg hover:bg-[#004ac6]"
                >
                  Register User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 🗑 DELETE CONFIRMATION MODAL */}
      {/* ========================================================= */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-red-200 rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-red-50 border-b border-red-100 px-5 py-4 flex items-center gap-2 text-red-700">
              <Info className="w-5 h-5" />
              <span className="font-extrabold text-sm">Delete Account?</span>
            </div>
            <div className="p-6 text-xs text-[#434655] space-y-2 leading-relaxed">
              <p>
                Are you absolutely sure you want to remove the personnel account for{' '}
                <strong className="text-[#191b23]">{deleteConfirmItem.fullName}</strong> ({deleteConfirmItem.email})?
              </p>
              <p className="bg-red-50/50 border border-red-100 text-red-600 p-2.5 rounded font-medium">
                Warning: This action is destructive and will revoke all operational LIMS access keys associated with this profile immediately.
              </p>
            </div>
            <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
              <button
                onClick={() => setDeleteConfirmItem(null)}
                className="px-4 py-1.5 border border-[#c3c6d7] rounded-lg text-xs font-bold hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-1.5 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 shadow-md shadow-red-600/10"
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

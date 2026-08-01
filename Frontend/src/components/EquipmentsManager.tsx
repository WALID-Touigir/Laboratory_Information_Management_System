/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Cpu,
  Search,
  Plus,
  Trash2,
  Eye,
  Pencil,
  ArrowUpDown,
  X,
  Info,
  AlertTriangle
} from 'lucide-react';
import { Equipment } from '../types';
import { administrationService } from '../services/administration.service';

interface EquipmentsManagerProps {
  instrumentsList: Equipment[];
  setInstrumentsList: React.Dispatch<React.SetStateAction<Equipment[]>>;
  addAuditLog: (action: string, entity: string) => void;
}

export default function EquipmentsManager({
  instrumentsList,
  setInstrumentsList,
  addAuditLog
}: EquipmentsManagerProps) {
  // Search, Filter, Sort, Pagination States
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'Inactive'>('all');
  const [sortField, setSortField] = useState('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modals Active States
  const [viewItem, setViewItem] = useState<Equipment | null>(null);
  const [editItem, setEditItem] = useState<Equipment | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<Equipment | null>(null);

  // Form States
  const [formName, setFormName] = useState('');
  const [formModel, setFormModel] = useState('');
  const [formStatus, setFormStatus] = useState<string>('Active');
  const [formError, setFormError] = useState('');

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

  // Reload collection from backend
  const fetchEquipment = async () => {
    try {
      const data = await administrationService.getEquipment();
      if (data) {
        setInstrumentsList(data);
      }
    } catch (err) {
      console.error('Failed to reload equipment from backend:', err);
    }
  };

  // Filter, Search, and Sort Logic
  const filteredEquipment = (instrumentsList || [])
    .filter(eq => {
      const query = search.toLowerCase();
      const eqName = eq.name || '';
      const eqModel = eq.model || '';
      const matchesSearch = eqName.toLowerCase().includes(query) || eqModel.toLowerCase().includes(query);

      const matchesStatus = statusFilter === 'all' || (eq.status || '').toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      let valA = '';
      let valB = '';

      if (sortField === 'name') {
        valA = a.name || '';
        valB = b.name || '';
      } else if (sortField === 'model') {
        valA = a.model || '';
        valB = b.model || '';
      } else if (sortField === 'status') {
        valA = a.status || '';
        valB = b.status || '';
      }

      if (valA.toString().toLowerCase() < valB.toString().toLowerCase()) return sortDir === 'asc' ? -1 : 1;
      if (valA.toString().toLowerCase() > valB.toString().toLowerCase()) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  // Pagination bounds
  const totalRows = filteredEquipment.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
  const paginatedEquipment = filteredEquipment.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Form Reset
  const resetForm = () => {
    setFormName('');
    setFormModel('');
    setFormStatus('Active');
    setFormError('');
  };

  // Open Create
  const openCreate = () => {
    resetForm();
    setIsCreateOpen(true);
  };

  // Form Submit: Create
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName.trim()) {
      setFormError('Equipment Name is a required field.');
      return;
    }

    // Duplicate Check
    const exists = instrumentsList.some(
      i => i.name.toLowerCase() === formName.trim().toLowerCase()
    );
    if (exists) {
      setFormError(`Conflict: An instrument named "${formName.trim()}" is already registered.`);
      return;
    }

    try {
      const payload = {
        name: formName.trim(),
        model: formModel.trim() || undefined,
        status: formStatus
      };
      await administrationService.createEquipment(payload);
      addAuditLog('Created Equipment Register', `Equipment: ${payload.name}`);

      setIsCreateOpen(false);
      resetForm();
      await fetchEquipment();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'An error occurred while creating the equipment.';
      setFormError(msg);
    }
  };

  // Open Edit
  const openEdit = (item: Equipment) => {
    setFormError('');
    setEditItem(item);
    setFormName(item.name || '');
    setFormModel(item.model || '');
    setFormStatus(item.status || 'Active');
  };

  // Form Submit: Edit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName.trim()) {
      setFormError('Equipment Name is a required field.');
      return;
    }

    // Duplicate Check
    const exists = instrumentsList.some(
      i => i.id !== editItem?.id && i.name.toLowerCase() === formName.trim().toLowerCase()
    );
    if (exists) {
      setFormError(`Conflict: Another instrument named "${formName.trim()}" is already registered.`);
      return;
    }

    try {
      const payload = {
        name: formName.trim(),
        model: formModel.trim() || undefined,
        status: formStatus
      };
      await administrationService.updateEquipment(editItem!.id, payload);
      addAuditLog('Updated Equipment Register', `Equipment: ${payload.name}`);

      setEditItem(null);
      resetForm();
      await fetchEquipment();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'An error occurred while updating the equipment.';
      setFormError(msg);
    }
  };

  // Delete Action
  const handleDeleteConfirm = async () => {
    if (!deleteConfirmItem) return;
    try {
      await administrationService.deleteEquipment(deleteConfirmItem.id);
      addAuditLog('Deleted Equipment Register', `Equipment: ${deleteConfirmItem.name}`);

      setDeleteConfirmItem(null);
      await fetchEquipment();
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'An error occurred while deleting the equipment.');
      setDeleteConfirmItem(null);
    }
  };

  return (
    <div className="space-y-6" id="equipments-manager-root">
      {/* TOP ACTIONS PANEL */}
      <div className="bg-white border border-[#c3c6d7]/30 rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#191b23] flex items-center gap-2">
            <Cpu className="w-5 h-5 text-[#2563eb]" />
            <span>Laboratory Equipments Registry</span>
          </h2>
          <p className="text-xs text-[#737686]">
            Register scientific instrumentation, configure models/specifications, and oversee calibration/operational status.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value as any); setCurrentPage(1); }}
            className="w-full sm:w-auto bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs text-[#191b23] font-semibold"
          >
            <option value="all">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="Inactive">Inactive Only</option>
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#737686] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search by name or model..."
              className="w-full bg-white border border-[#c3c6d7] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#191b23] focus:ring-1 focus:ring-[#2563eb]"
            />
          </div>

          <button
            onClick={openCreate}
            className="w-full sm:w-auto bg-[#2563eb] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-[#004ac6] transition-all flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Equipment</span>
          </button>
        </div>
      </div>

      {/* RENDER TABLE OR EMPTY STATE */}
      {totalRows === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-[#c3c6d7] rounded-xl bg-gray-50/50">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-4">
            <Cpu className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-[#191b23]">No Equipment configured.</p>
          <p className="text-xs text-[#737686] mt-1">Try adjusting your filters or register a new piece of hardware.</p>
          <button
            onClick={openCreate}
            className="mt-4 px-4 py-1.5 bg-[#2563eb] hover:bg-[#004ac6] text-white text-xs font-bold rounded-lg shadow-sm"
          >
            Add Equipment
          </button>
        </div>
      ) : (
        <div className="border border-[#c3c6d7]/30 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f3f3fe] border-b border-[#c3c6d7]/30 text-xs font-bold text-[#434655]">
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('name')}>
                    <div className="flex items-center gap-1">
                      <span>Equipment Name</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('model')}>
                    <div className="flex items-center gap-1">
                      <span>Model/Specification</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('status')}>
                    <div className="flex items-center gap-1">
                      <span>Status</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c3c6d7]/20 text-xs text-[#434655] font-medium bg-white animate-in fade-in duration-200">
                {paginatedEquipment.map((eq) => {
                  const isActive = (eq.status || 'Active').toLowerCase() === 'active';
                  return (
                    <tr key={eq.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-[#191b23] text-sm">{eq.name}</div>
                      </td>
                      <td className="px-5 py-3.5 text-gray-500">
                        {eq.model || <span className="text-gray-300">N/A</span>}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          isActive
                            ? 'bg-green-50 text-green-700 border border-green-200'
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-green-500' : 'bg-red-500'}`}></span>
                          <span>{eq.status || 'Active'}</span>
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setViewItem(eq)}
                            className="bg-[#f3f3fe] text-[#2563eb] hover:bg-blue-100 p-1.5 rounded-lg transition-colors"
                            title="View"
                            id={`view-equip-${eq.id}`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openEdit(eq)}
                            className="bg-[#f3f3fe] text-amber-600 hover:bg-amber-100 p-1.5 rounded-lg transition-colors"
                            title="Edit"
                            id={`edit-equip-${eq.id}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmItem(eq)}
                            className="bg-red-50 text-red-600 hover:bg-red-100 p-1.5 rounded-lg transition-colors"
                            title="Delete"
                            id={`delete-equip-${eq.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* TABLE FOOTER CONTROLS */}
          <div className="bg-gray-50 border-t border-[#c3c6d7]/30 px-5 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#737686] font-semibold">
            <div className="flex items-center gap-2">
              <span>Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => { setRowsPerPage(Number(e.target.value)); setCurrentPage(1); }}
                className="bg-white border border-[#c3c6d7] rounded px-2 py-0.5 text-[11px] text-[#191b23]"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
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
      {/* 👁 READ-ONLY DETAILS DIALOG */}
      {/* ========================================================= */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" id="view-equip-modal">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#004ac6]">
                <Cpu className="w-5 h-5" />
                <span className="font-bold text-sm text-[#191b23]">Equipment Information</span>
              </div>
              <button onClick={() => setViewItem(null)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-[#434655]">
              <div className="border-b border-gray-100 pb-3">
                <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block mb-1">
                  Equipment Name
                </span>
                <p className="text-[#191b23] font-bold text-sm">{viewItem.name}</p>
              </div>

              <div className="border-b border-gray-100 pb-3">
                <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block mb-1">
                  Model/Specification
                </span>
                <p className="text-[#191b23] leading-relaxed bg-gray-50 border border-gray-100 rounded-lg p-3">
                  {viewItem.model || <span className="text-gray-300 italic">No model details specified.</span>}
                </p>
              </div>

              <div>
                <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block mb-1">
                  Status
                </span>
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  (viewItem.status || 'Active').toLowerCase() === 'active'
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${
                    (viewItem.status || 'Active').toLowerCase() === 'active' ? 'bg-green-500' : 'bg-red-500'
                  }`}></span>
                  <span>{viewItem.status || 'Active'}</span>
                </span>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-150 flex justify-end">
              <button
                onClick={() => setViewItem(null)}
                className="bg-[#2563eb] text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-[#004ac6]"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ✏ EDIT MODAL */}
      {/* ========================================================= */}
      {editItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" id="edit-equip-modal">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#004ac6]">
                <Pencil className="w-5 h-5 text-amber-600" />
                <span className="font-bold text-sm text-[#191b23]">Edit Equipment Spec</span>
              </div>
              <button onClick={() => setEditItem(null)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit}>
              <div className="p-6 space-y-4 text-xs">
                {formError && (
                  <div className="p-3 bg-red-50 border border-red-100 text-red-700 rounded-lg flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">
                    Equipment Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. HPLC Analytical Node 01"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">
                    Model/Specification
                  </label>
                  <input
                    type="text"
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    placeholder="e.g. Agilent 1260 Infinity II"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">
                    Status *
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#2563eb] font-semibold"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-150 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditItem(null)}
                  className="bg-white border border-[#c3c6d7] text-[#434655] font-bold text-xs px-4 py-2 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#2563eb] text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-[#004ac6]"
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
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" id="create-equip-modal">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#004ac6]">
                <Plus className="w-5 h-5 text-blue-600" />
                <span className="font-bold text-sm text-[#191b23]">Register New Equipment</span>
              </div>
              <button onClick={() => setIsCreateOpen(false)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit}>
              <div className="p-6 space-y-4 text-xs">
                {formError && (
                  <div className="p-3 bg-red-50 border border-red-100 text-red-700 rounded-lg flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">
                    Equipment Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Mass Spectrometer Site A"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">
                    Model/Specification
                  </label>
                  <input
                    type="text"
                    value={formModel}
                    onChange={(e) => setFormModel(e.target.value)}
                    placeholder="e.g. Thermo Scientific TSQ"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">
                    Status *
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#2563eb] font-semibold"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-150 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateOpen(false)}
                  className="bg-white border border-[#c3c6d7] text-[#434655] font-bold text-xs px-4 py-2 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#2563eb] text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-[#004ac6]"
                >
                  Register Equipment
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
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" id="delete-equip-modal">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6 animate-bounce" />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm text-[#191b23]">Decommission Equipment</h3>
                <p className="text-xs text-[#737686] leading-relaxed">
                  Are you absolutely sure you want to delete <span className="font-bold text-[#191b23] block mt-1">"{deleteConfirmItem.name}"?</span> This will purge the equipment profile from references.
                </p>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-gray-50 border-t border-[#c3c6d7]/30 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmItem(null)}
                className="bg-white border border-[#c3c6d7] text-[#434655] font-bold text-xs px-4 py-2 rounded-lg hover:bg-gray-50"
              >
                Cancel, Keep Unit
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                className="bg-red-600 text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-red-700"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

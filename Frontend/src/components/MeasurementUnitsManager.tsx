/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Ruler,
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
import { MeasurementUnit } from '../types';
import { administrationService } from '../services/administration.service';

interface MeasurementUnitsManagerProps {
  unitsList: MeasurementUnit[];
  setUnitsList: React.Dispatch<React.SetStateAction<MeasurementUnit[]>>;
  addAuditLog: (action: string, entity: string) => void;
}

export default function MeasurementUnitsManager({
  unitsList,
  setUnitsList,
  addAuditLog
}: MeasurementUnitsManagerProps) {
  // Search, Filter, Sort, Pagination States
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('symbol');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modals Active States
  const [viewItem, setViewItem] = useState<MeasurementUnit | null>(null);
  const [editItem, setEditItem] = useState<MeasurementUnit | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<MeasurementUnit | null>(null);

  // Form States
  const [formName, setFormName] = useState('');
  const [formSymbol, setFormSymbol] = useState('');
  const [formDescription, setFormDescription] = useState('');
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
  const fetchMeasurementUnits = async () => {
    try {
      const data = await administrationService.getMeasurementUnits();
      if (data) {
        setUnitsList(data);
      }
    } catch (err) {
      console.error('Failed to reload measurement units from backend:', err);
    }
  };

  // Filter, Search, and Sort Logic
  const filteredUnits = (unitsList || [])
    .filter(un => {
      const query = search.toLowerCase();
      const name = un.name || '';
      const symbol = un.symbol || '';
      return name.toLowerCase().includes(query) || symbol.toLowerCase().includes(query);
    })
    .sort((a, b) => {
      let valA = '';
      let valB = '';

      if (sortField === 'name') {
        valA = a.name || '';
        valB = b.name || '';
      } else if (sortField === 'symbol') {
        valA = a.symbol || '';
        valB = b.symbol || '';
      }

      if (valA.toString().toLowerCase() < valB.toString().toLowerCase()) return sortDir === 'asc' ? -1 : 1;
      if (valA.toString().toLowerCase() > valB.toString().toLowerCase()) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  // Pagination bounds
  const totalRows = filteredUnits.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
  const paginatedUnits = filteredUnits.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Form Reset
  const resetForm = () => {
    setFormName('');
    setFormSymbol('');
    setFormDescription('');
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

    if (!formName.trim() || !formSymbol.trim()) {
      setFormError('Both Symbol and Unit Name are required.');
      return;
    }

    // Duplicate Check
    const exists = unitsList.some(
      u => u.symbol.toLowerCase() === formSymbol.trim().toLowerCase()
    );
    if (exists) {
      setFormError(`Conflict: A unit symbol with "${formSymbol.trim()}" is already registered.`);
      return;
    }

    try {
      const payload = {
        name: formName.trim(),
        symbol: formSymbol.trim(),
        description: formDescription.trim()
      };
      await administrationService.createMeasurementUnit(payload);
      addAuditLog('Created Measurement Unit', `Unit: ${payload.symbol} (${payload.name})`);

      setIsCreateOpen(false);
      resetForm();
      await fetchMeasurementUnits();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'An error occurred while creating the measurement unit.';
      setFormError(msg);
    }
  };

  // Open Edit
  const openEdit = (item: MeasurementUnit) => {
    setFormError('');
    setEditItem(item);
    setFormName(item.name || '');
    setFormSymbol(item.symbol || '');
    setFormDescription(item.description || '');
  };

  // Form Submit: Edit
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formName.trim() || !formSymbol.trim()) {
      setFormError('Both Symbol and Unit Name are required.');
      return;
    }

    // Duplicate Check
    const exists = unitsList.some(
      u => u.id !== editItem?.id && u.symbol.toLowerCase() === formSymbol.trim().toLowerCase()
    );
    if (exists) {
      setFormError(`Conflict: Another unit symbol with "${formSymbol.trim()}" is already registered.`);
      return;
    }

    try {
      const payload = {
        name: formName.trim(),
        symbol: formSymbol.trim(),
        description: formDescription.trim()
      };
      await administrationService.updateMeasurementUnit(editItem!.id, payload);
      addAuditLog('Altered Measurement Unit Specs', `Unit: ${payload.symbol}`);

      setEditItem(null);
      resetForm();
      await fetchMeasurementUnits();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'An error occurred while updating the measurement unit.';
      setFormError(msg);
    }
  };

  // Delete Action
  const handleDeleteConfirm = async () => {
    if (!deleteConfirmItem) return;
    try {
      await administrationService.deleteMeasurementUnit(deleteConfirmItem.id);
      addAuditLog('Decommissioned Unit Registry', `Unit: ${deleteConfirmItem.symbol}`);

      setDeleteConfirmItem(null);
      await fetchMeasurementUnits();
    } catch (err: any) {
      alert(err.response?.data?.message || err.message || 'An error occurred while deleting the measurement unit.');
      setDeleteConfirmItem(null);
    }
  };

  return (
    <div className="space-y-6" id="measurement-units-manager-root">
      {/* TOP ACTIONS PANEL */}
      <div className="bg-white border border-[#c3c6d7]/30 rounded-xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#191b23] flex items-center gap-2">
            <Ruler className="w-5 h-5 text-[#2563eb]" />
            <span>Measurement Units Registry</span>
          </h2>
          <p className="text-xs text-[#737686]">
            Configure metric definitions, standard scientific symbols, and LIMS analysis units.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#737686] absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
              placeholder="Search by name or symbol..."
              className="w-full bg-white border border-[#c3c6d7] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[#191b23] focus:ring-1 focus:ring-[#2563eb]"
            />
          </div>

          <button
            onClick={openCreate}
            className="w-full sm:w-auto bg-[#2563eb] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-[#004ac6] transition-all flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Unit</span>
          </button>
        </div>
      </div>

      {/* RENDER TABLE OR EMPTY STATE */}
      {totalRows === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-[#c3c6d7] rounded-xl bg-gray-50/50">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-4">
            <Ruler className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-[#191b23]">No Units configured.</p>
          <p className="text-xs text-[#737686] mt-1">Try adjusting your search query or register a new metric system.</p>
          <button
            onClick={openCreate}
            className="mt-4 px-4 py-1.5 bg-[#2563eb] hover:bg-[#004ac6] text-white text-xs font-bold rounded-lg shadow-sm"
          >
            Add Unit
          </button>
        </div>
      ) : (
        <div className="border border-[#c3c6d7]/30 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f3f3fe] border-b border-[#c3c6d7]/30 text-xs font-bold text-[#434655]">
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('symbol')}>
                    <div className="flex items-center gap-1">
                      <span>Symbol</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('name')}>
                    <div className="flex items-center gap-1">
                      <span>Full Name</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c3c6d7]/20 text-xs text-[#434655] font-medium bg-white animate-in fade-in duration-200">
                {paginatedUnits.map((un) => {
                  return (
                    <tr key={un.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-[#004ac6] font-bold text-sm">
                        {un.symbol}
                      </td>
                      <td className="px-5 py-3.5 text-[#191b23] font-semibold">
                        {un.name}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setViewItem(un)}
                            className="bg-[#f3f3fe] text-[#2563eb] hover:bg-blue-100 p-1.5 rounded-lg transition-colors"
                            title="View"
                            id={`view-unit-${un.id}`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => openEdit(un)}
                            className="bg-[#f3f3fe] text-amber-600 hover:bg-amber-100 p-1.5 rounded-lg transition-colors"
                            title="Edit"
                            id={`edit-unit-${un.id}`}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmItem(un)}
                            className="bg-red-50 text-red-600 hover:bg-red-100 p-1.5 rounded-lg transition-colors"
                            title="Delete"
                            id={`delete-unit-${un.id}`}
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
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" id="view-unit-modal">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#004ac6]">
                <Ruler className="w-5 h-5" />
                <span className="font-bold text-sm text-[#191b23]">Unit Specifications</span>
              </div>
              <button onClick={() => setViewItem(null)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs text-[#434655]">
              <div className="border-b border-gray-100 pb-3">
                <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block mb-1">
                  Symbol
                </span>
                <p className="text-[#004ac6] font-mono font-bold text-sm">{viewItem.symbol}</p>
              </div>

              <div>
                <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block mb-1">
                  Full Name
                </span>
                <p className="text-[#191b23] font-bold text-sm">{viewItem.name}</p>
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
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" id="edit-unit-modal">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#004ac6]">
                <Pencil className="w-5 h-5 text-amber-600" />
                <span className="font-bold text-sm text-[#191b23]">Edit Unit Specifications</span>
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
                    Unit Symbol *
                  </label>
                  <input
                    required
                    type="text"
                    value={formSymbol}
                    onChange={(e) => setFormSymbol(e.target.value)}
                    placeholder="e.g. ppm"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">
                    Full Unit Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Parts Per Million"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">
                    Description
                  </label>
                  <input
                    type="text"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="e.g. Concentration measurement scale"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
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
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" id="create-unit-modal">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#004ac6]">
                <Plus className="w-5 h-5 text-blue-600" />
                <span className="font-bold text-sm text-[#191b23]">Register New Unit</span>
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
                    Unit Symbol *
                  </label>
                  <input
                    required
                    type="text"
                    value={formSymbol}
                    onChange={(e) => setFormSymbol(e.target.value)}
                    placeholder="e.g. cfu/g"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">
                    Full Unit Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Colony Forming Units per Gram"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">
                    Description
                  </label>
                  <input
                    type="text"
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="e.g. Microbiological count unit"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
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
                  Register Unit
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
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4" id="delete-unit-modal">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6 animate-bounce" />
              </div>
              <div className="space-y-1">
                <h3 className="font-extrabold text-sm text-[#191b23]">Decommission Unit</h3>
                <p className="text-xs text-[#737686] leading-relaxed">
                  Are you absolutely sure you want to delete <span className="font-bold text-[#191b23] block mt-1">"{deleteConfirmItem.symbol}"?</span> This will purge the unit profile from references.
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

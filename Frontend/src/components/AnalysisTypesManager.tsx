/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ClipboardList,
  Search,
  Plus,
  Trash2,
  Eye,
  Pencil,
  ArrowUpDown,
  X,
  Info,
  Calendar,
  Layers,
  Sliders,
  ChevronRight
} from 'lucide-react';
import { administrationService } from '../services/administration.service';

interface AnalysisTypesManagerProps {
  analysisTypesList: any[];
  setAnalysisTypesList: React.Dispatch<React.SetStateAction<any[]>>;
  phasesList: any[];
  setPhasesList: React.Dispatch<React.SetStateAction<any[]>>;
  parametersList: any[];
  setParametersList?: React.Dispatch<React.SetStateAction<any[]>>;
  addAuditLog: (action: string, entity: string) => void;
  navigateToItem: (type: 'product' | 'phase' | 'analysis-type' | 'parameter', itemId: string) => void;
}

export default function AnalysisTypesManager({
  analysisTypesList,
  setAnalysisTypesList,
  phasesList,
  setPhasesList,
  parametersList,
  setParametersList,
  addAuditLog,
  navigateToItem
}: AnalysisTypesManagerProps) {
  // Search, Sort, Pagination States
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState('name');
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
  const [formDesc, setFormDesc] = useState('');
  const [formUnit, setFormUnit] = useState('%');
  const [formTarget, setFormTarget] = useState('');
  const [formPhaseIds, setFormPhaseIds] = useState<string[]>([]);
  const [formParameterIds, setFormParameterIds] = useState<number[]>([]);
  const [formError, setFormError] = useState('');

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
  const filteredAnalysisTypes = analysisTypesList
    .filter(at => {
      const query = search.toLowerCase();
      const matchesSearch =
        at.name.toLowerCase().includes(query) ||
        (at.methodology && at.methodology.toLowerCase().includes(query)) ||
        (at.description && at.description.toLowerCase().includes(query));

      return matchesSearch;
    })
    .sort((a, b) => {
      let valA = a[sortField] || '';
      let valB = b[sortField] || '';

      if (valA.toString().toLowerCase() < valB.toString().toLowerCase()) return sortDir === 'asc' ? -1 : 1;
      if (valA.toString().toLowerCase() > valB.toString().toLowerCase()) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  // Pagination
  const totalRows = filteredAnalysisTypes.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
  const paginatedTypes = filteredAnalysisTypes.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  // Get Phases that use this analysis type
  const getPhasesUsingType = (atId: string) => {
    return phasesList.filter(ph => ph.analysisTypeIds && ph.analysisTypeIds.includes(atId));
  };

  // Get Parameters for an analysis type
  const getParametersForType = (atId: string) => {
    return parametersList.filter(p => p.analysisTypeId === atId);
  };

  const handleTogglePhase = (phId: string) => {
    if (formPhaseIds.includes(phId)) {
      setFormPhaseIds(formPhaseIds.filter(id => id !== phId));
    } else {
      setFormPhaseIds([...formPhaseIds, phId]);
    }
  };

  const fetchAnalysisTypesAndPhases = async () => {
    try {
      const [atData, phasesData, paramsData] = await Promise.all([
        administrationService.getAnalysisTypes(),
        administrationService.getPhases(),
        administrationService.getAnalysisParameters()
      ]);
      if (atData) setAnalysisTypesList(atData);
      if (phasesData) setPhasesList(phasesData);
      if (paramsData && setParametersList) setParametersList(paramsData);
    } catch (err) {
      console.error('Failed to reload analysis types and phases:', err);
    }
  };

  // Form Submit: Create New Analysis Type
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Duplicate Check
    const nameExists = analysisTypesList.some(at => at.name.toLowerCase() === formName.trim().toLowerCase());
    if (nameExists) {
      setFormError(`Conflict Detected: An analysis type named "${formName}" already exists.`);
      return;
    }

    try {
      const payload: any = {
        name: formName.trim(),
        description: formDesc.trim(),
        unit: formUnit,
        target: formTarget.trim() || 'Complies',
        phaseIds: formPhaseIds,
        parameterIds: formParameterIds.map(Number),
        createdAt: new Date().toISOString().split('T')[0]
      };

      await administrationService.createAnalysisType(payload as any);
      addAuditLog('Created Analysis Protocol', `Protocol: ${payload.name}`);
      await fetchAnalysisTypesAndPhases();
      setIsCreateOpen(false);
      resetForm();
    } catch (err: any) {
      setFormError(err.response?.data?.message || err.message || 'Failed to create analysis type.');
    }
  };

  // Form Submit: Edit Analysis Type
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Duplicate Check excluding itself
    const nameExists = analysisTypesList.some(
      at => at.id !== editItem.id && at.name.toLowerCase() === formName.trim().toLowerCase()
    );
    if (nameExists) {
      setFormError(`Conflict Detected: Another analysis type named "${formName}" already exists.`);
      return;
    }

    try {
      const payload: any = {
        name: formName.trim(),
        description: formDesc.trim(),
        unit: formUnit,
        target: formTarget.trim() || 'Complies',
        phaseIds: formPhaseIds,
        parameterIds: formParameterIds.map(Number)
      };

      await administrationService.updateAnalysisType(Number(editItem.id) || editItem.id, payload as any);
      addAuditLog('Updated Analysis Protocol', `Protocol: ${formName}`);
      await fetchAnalysisTypesAndPhases();
      setEditItem(null);
      resetForm();
    } catch (err: any) {
      setFormError(err.response?.data?.message || err.message || 'Failed to update analysis type.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirmItem) return;

    try {
      await administrationService.deleteAnalysisType(Number(deleteConfirmItem.id) || deleteConfirmItem.id);
      addAuditLog('Removed Analysis Protocol', `Protocol: ${deleteConfirmItem.name}`);
      await fetchAnalysisTypesAndPhases();
      setDeleteConfirmItem(null);
    } catch (err: any) {
      console.error('Failed to delete analysis type:', err);
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormDesc('');
    setFormUnit('%');
    setFormTarget('');
    setFormPhaseIds([]);
    setFormParameterIds([]);
    setFormError('');
  };

  const handleToggleParameter = (paramId: number) => {
    if (formParameterIds.includes(paramId)) {
      setFormParameterIds(formParameterIds.filter(id => id !== paramId));
    } else {
      setFormParameterIds([...formParameterIds, paramId]);
    }
  };

  const openCreate = () => {
    resetForm();
    setIsCreateOpen(true);
  };

  const openEdit = (at: any) => {
    setEditItem(at);
    setFormName(at.name);
    setFormDesc(at.description || '');
    setFormUnit(at.unit || '%');
    setFormTarget(at.target || '');
    
    // Get which phases are currently checked
    const associatedPhaseIds = phasesList
      .filter(ph => ph.analysisTypeIds && ph.analysisTypeIds.includes(at.id))
      .map(ph => ph.id);
    setFormPhaseIds(associatedPhaseIds);

    let activeParamIds: number[] = [];
    if (Array.isArray(at.parameterIds)) {
      activeParamIds = at.parameterIds.map(Number);
    } else if (Array.isArray(at.parametersIds)) {
      activeParamIds = at.parametersIds.map(Number);
    } else if (Array.isArray(at.parameters)) {
      activeParamIds = at.parameters.map((p: any) => Number(p.id || p.parameterId));
    } else {
      activeParamIds = parametersList
        .filter(p => Number(p.analysisTypeId) === Number(at.id))
        .map(p => Number(p.id));
    }
    setFormParameterIds(activeParamIds);

    setFormError('');
  };

  return (
    <div className="bg-white border border-[#c3c6d7]/30 rounded-xl p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#c3c6d7]/30 pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#191b23]">Analysis Protocol Standards</h2>
          <p className="text-sm text-[#434655] mt-0.5">Configure operational chemical and microbiological testing standards and parameters</p>
        </div>
        <button
          onClick={openCreate}
          className="mt-3 md:mt-0 bg-[#2563eb] text-white py-2 px-4 rounded-lg text-xs font-bold hover:bg-[#004ac6] transition-all flex items-center gap-1.5 shadow-md shadow-[#2563eb]/15 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Protocol</span>
        </button>
      </div>

      {/* SEARCH BAR */}
      <div className="mb-5 relative">
        <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#737686]" />
        <input
          type="text"
          placeholder="Search by analysis name, methodology, or description keywords..."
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

      {/* DATA TABLE */}
      {totalRows === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-[#c3c6d7] rounded-xl bg-gray-50/50">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-4">
            <ClipboardList className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-[#191b23]">No Analysis Protocols Logged</p>
          <p className="text-xs text-[#737686] mt-1">Try resetting your search query or register a new laboratory assay protocol.</p>
          <button
            onClick={openCreate}
            className="mt-4 px-4 py-1.5 bg-[#2563eb] hover:bg-[#004ac6] text-white text-xs font-bold rounded-lg shadow-sm"
          >
            Register New Protocol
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
                      <span>Protocol Name</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3">Methodology / Instrument</th>
                  <th className="px-5 py-3">Linked Product Phases</th>
                  <th className="px-5 py-3 text-center">Configured Parameters</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c3c6d7]/20 text-xs text-[#434655] font-medium bg-white">
                {paginatedTypes.map((at) => {
                  const linkedPhases = getPhasesUsingType(at.id);
                  const linkedParams = getParametersForType(at.id);

                  return (
                    <tr key={at.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-[#191b23] text-sm">{at.name}</div>
                        <div className="text-[10px] text-[#737686] mt-0.5" title={at.description}>{at.description || 'No descriptive overview logged.'}</div>
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-[#191b23]">
                        {at.methodology || 'Analytical Procedure'}
                      </td>
                      <td className="px-5 py-3.5">
                        {linkedPhases.length === 0 ? (
                          <span className="text-gray-400">Unassigned</span>
                        ) : (
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {linkedPhases.slice(0, 3).map((ph) => (
                              <button
                                key={ph.id}
                                onClick={() => navigateToItem('phase', ph.id)}
                                className="bg-gray-50 hover:bg-gray-100 hover:text-blue-600 border border-gray-200 rounded px-1.5 py-0.5 text-[9px] font-bold text-gray-600 transition-colors"
                              >
                                {ph.productName?.split(' ')[0]}: {ph.name}
                              </button>
                            ))}
                            {linkedPhases.length > 3 && (
                              <span className="text-[9px] text-[#737686] font-bold bg-gray-100 px-1 py-0.5 rounded">
                                +{linkedPhases.length - 3} more
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <button
                          onClick={() => navigateToItem('parameter', '')}
                          className="font-bold text-[#2563eb] hover:underline bg-blue-50/50 border border-blue-200 px-2.5 py-0.5 rounded-full text-[10px]"
                        >
                          {linkedParams.length} {linkedParams.length === 1 ? 'Parameter' : 'Parameters'}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setViewItem(at)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View Protocol Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEdit(at)}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Edit Protocol Specifications"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmItem(at)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Protocol Node"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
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
      {/* 👁 VIEW ANALYSIS PROTOCOL DETAILS */}
      {/* ========================================================= */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#004ac6]">
                <ClipboardList className="w-5 h-5" />
                <span className="font-extrabold text-sm text-[#191b23]">Testing Protocol Specification</span>
              </div>
              <button onClick={() => setViewItem(null)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs text-[#434655] max-h-[80vh] overflow-y-auto">
              <div>
                <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Protocol Name</span>
                <h3 className="font-black text-lg text-[#191b23] mt-0.5">{viewItem.name}</h3>
                <p className="text-xs text-[#434655] mt-2 bg-gray-50 p-3 border border-dashed border-gray-200 rounded">
                  {viewItem.description || 'No descriptive summary configured.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-b border-gray-100 py-3">
                <div>
                  <span className="text-[10px] text-[#737686] font-bold uppercase block">Methodology Class</span>
                  <span className="text-xs font-mono font-bold text-[#191b23] block mt-0.5">{viewItem.methodology || 'Analytical Procedure'}</span>
                </div>
                <div>
                  <span className="text-[10px] text-[#737686] font-bold uppercase block">Default Unit</span>
                  <span className="text-xs font-bold text-[#191b23] block mt-0.5">{viewItem.unit || 'N/A'}</span>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Operational Parameters List</span>
                {getParametersForType(viewItem.id).length === 0 ? (
                  <p className="text-gray-400 font-medium">No analytical parameters configured for this testing protocol.</p>
                ) : (
                  <div className="border border-[#c3c6d7]/30 rounded-lg divide-y divide-[#c3c6d7]/20 bg-gray-50/30">
                    {getParametersForType(viewItem.id).map((param) => (
                      <div key={param.id} className="p-2.5 flex items-center justify-between hover:bg-white transition-colors">
                        <span className="font-bold text-[#191b23]">{param.name}</span>
                        <div className="text-[11px] font-mono font-medium text-gray-500">
                          Range: {param.minVal} - {param.maxVal} {param.unit}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Associated Product Manufacturing Steps</span>
                {getPhasesUsingType(viewItem.id).length === 0 ? (
                  <p className="text-gray-400 font-medium">This protocol is not associated with any active manufacturing steps.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {getPhasesUsingType(viewItem.id).map((ph) => (
                      <button
                        key={ph.id}
                        onClick={() => navigateToItem('phase', ph.id)}
                        className="bg-purple-50 hover:bg-purple-100 text-purple-700 hover:text-purple-800 border border-purple-200 rounded px-2.5 py-1 text-[10px] font-bold flex items-center gap-1 transition-all"
                      >
                        <Layers className="w-3 h-3" />
                        <span>{ph.productName}: {ph.name}</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    ))}
                  </div>
                )}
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
      {/* ✏ EDIT ANALYSIS PROTOCOL */}
      {/* ========================================================= */}
      {editItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm text-[#191b23]">Modify Analysis Protocol Specifications</span>
              <button onClick={() => setEditItem(null)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                {formError && (
                  <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-xs font-semibold">
                    {formError}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Protocol Name</label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Protocol Description</label>
                  <textarea
                    rows={2}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                {/* Checked phases */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Active Product Manufacturing Phases</label>
                  <div className="border border-[#c3c6d7] rounded-lg p-3 space-y-2 bg-gray-50/50 max-h-[140px] overflow-y-auto">
                    {phasesList.map((ph) => {
                      const isChecked = formPhaseIds.includes(ph.id);
                      return (
                        <label key={ph.id} className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleTogglePhase(ph.id)}
                            className="rounded border-[#c3c6d7] text-[#2563eb] focus:ring-0"
                          />
                          <span className="text-xs text-[#191b23] font-bold">
                            {ph.productName}: {ph.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Associate Existing Parameters */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Associate Existing Analysis Parameters</label>
                  <div className="border border-[#c3c6d7] rounded-lg p-3 space-y-2 bg-gray-50/50 max-h-[140px] overflow-y-auto">
                    {parametersList.map((param) => {
                      const paramId = Number(param.id);
                      const isChecked = formParameterIds.includes(paramId);
                      const paramName = param.name || param.parameterName || 'Unnamed parameter';
                      const paramUnit = param.unit || param.measurementUnit;
                      return (
                        <label key={param.id} className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleParameter(paramId)}
                            className="rounded border-[#c3c6d7] text-[#2563eb] focus:ring-0"
                          />
                          <span className="text-xs text-[#191b23] font-bold">
                            {paramName} {paramUnit ? `(${paramUnit})` : ''}
                          </span>
                        </label>
                      );
                    })}
                  </div>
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
                  Save Protocol
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ➕ CREATE ANALYSIS PROTOCOL */}
      {/* ========================================================= */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm text-[#191b23]">Register New Testing Protocol</span>
              <button onClick={() => setIsCreateOpen(false)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit}>
              <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                {formError && (
                  <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-lg text-xs font-semibold">
                    {formError}
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Testing Protocol Name</label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Plate Incubation, Heavy Metals Assay"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Measurement Unit</label>
                  <select
                    value={formUnit}
                    onChange={(e) => setFormUnit(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  >
                    <option value="%">%</option>
                    <option value="cfu/g">cfu/g</option>
                    <option value="cP">cP</option>
                    <option value="ppm">ppm</option>
                    <option value="binary">binary</option>
                    <option value="°C">°C</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Default Target Tolerance Value</label>
                  <input
                    type="text"
                    value={formTarget}
                    onChange={(e) => setFormTarget(e.target.value)}
                    placeholder="e.g. < 10,000, 98.5 - 101.5"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Protocol Summary Description</label>
                  <textarea
                    rows={2}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Describe laboratory preparation techniques, reagent bounds, calibration steps..."
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                {/* Checklist of phases */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Map directly to Product Phases</label>
                  <div className="border border-[#c3c6d7] rounded-lg p-3 space-y-2 bg-gray-50/50 max-h-[140px] overflow-y-auto">
                    {phasesList.map((ph) => {
                      const isChecked = formPhaseIds.includes(ph.id);
                      return (
                        <label key={ph.id} className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleTogglePhase(ph.id)}
                            className="rounded border-[#c3c6d7] text-[#2563eb] focus:ring-0"
                          />
                          <span className="text-xs text-[#191b23] font-bold">
                            {ph.productName}: {ph.name}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Associate Existing Parameters */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Associate Existing Analysis Parameters</label>
                  <div className="border border-[#c3c6d7] rounded-lg p-3 space-y-2 bg-gray-50/50 max-h-[140px] overflow-y-auto">
                    {parametersList.map((param) => {
                      const paramId = Number(param.id);
                      const isChecked = formParameterIds.includes(paramId);
                      const paramName = param.name || param.parameterName || 'Unnamed parameter';
                      const paramUnit = param.unit || param.measurementUnit;
                      return (
                        <label key={param.id} className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleParameter(paramId)}
                            className="rounded border-[#c3c6d7] text-[#2563eb] focus:ring-0"
                          />
                          <span className="text-xs text-[#191b23] font-bold">
                            {paramName} {paramUnit ? `(${paramUnit})` : ''}
                          </span>
                        </label>
                      );
                    })}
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
                  Create Protocol
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 🗑 DELETE ANALYSIS PROTOCOL CONFIRMATION */}
      {/* ========================================================= */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-red-200 rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-red-50 border-b border-red-100 px-5 py-4 flex items-center gap-2 text-red-700">
              <Info className="w-5 h-5" />
              <span className="font-extrabold text-sm">Delete Testing Protocol?</span>
            </div>
            <div className="p-6 text-xs text-[#434655] space-y-2 leading-relaxed">
              <p>
                Are you absolutely sure you want to delete the testing protocol for{' '}
                <strong className="text-[#191b23]">{deleteConfirmItem.name}</strong>?
              </p>
              <div className="bg-red-50/50 border border-red-100 text-red-600 p-2.5 rounded font-medium space-y-1">
                <p>⚠️ CRITICAL WARNING:</p>
                <p>Deconfiguring this protocol will unlink it from all associated Product Phases and cancel active testing parameters. This is irreversible.</p>
              </div>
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
                Delete Protocol
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Sliders,
  Search,
  Plus,
  Trash2,
  Eye,
  Pencil,
  ArrowUpDown,
  X,
  Info,
  Calendar,
  ClipboardList,
  ChevronRight
} from 'lucide-react';
import { administrationService } from '../services/administration.service';

interface ParametersManagerProps {
  parametersList: any[];
  setParametersList: React.Dispatch<React.SetStateAction<any[]>>;
  analysisTypesList: any[];
  unitsList?: any[];
  setUnitsList?: React.Dispatch<React.SetStateAction<any[]>>;
  addAuditLog: (action: string, entity: string) => void;
  navigateToItem: (type: 'product' | 'phase' | 'analysis-type' | 'parameter', itemId: string) => void;
}

export default function ParametersManager({
  parametersList,
  setParametersList,
  analysisTypesList,
  unitsList,
  setUnitsList,
  addAuditLog,
  navigateToItem
}: ParametersManagerProps) {
  // Search, Filter, Sort, Pagination States
  const [search, setSearch] = useState('');
  const [analysisTypeFilter, setAnalysisTypeFilter] = useState('all');
  const [sortField, setSortField] = useState('displayOrder');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Modals Active States
  const [viewItem, setViewItem] = useState<any>(null);
  const [editItem, setEditItem] = useState<any>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<any>(null);

  // Units States
  const [localUnitsList, setLocalUnitsList] = useState<any[]>(unitsList || []);
  const [isLoadingUnits, setIsLoadingUnits] = useState(false);
  const [unitsError, setUnitsError] = useState<string | null>(null);

  React.useEffect(() => {
    if (!unitsList || unitsList.length === 0) {
      const fetchUnits = async () => {
        setIsLoadingUnits(true);
        setUnitsError(null);
        try {
          const data = await administrationService.getMeasurementUnits();
          if (data) {
            setLocalUnitsList(data);
            if (setUnitsList) setUnitsList(data);
          }
        } catch (err: any) {
          console.error('Failed to load measurement units:', err);
          setUnitsError('Failed to load measurement units');
        } finally {
          setIsLoadingUnits(false);
        }
      };
      fetchUnits();
    } else {
      setLocalUnitsList(unitsList);
    }
  }, [unitsList]);

  const activeUnits = unitsList && unitsList.length > 0 ? unitsList : localUnitsList;

  // Form States
  const [formName, setFormName] = useState('');
  const [formAnalysisTypeId, setFormAnalysisTypeId] = useState('');
  const [formMeasurementUnitId, setFormMeasurementUnitId] = useState<number | '' | null>('');
  const [formMinVal, setFormMinVal] = useState<number | ''>('');
  const [formMaxVal, setFormMaxVal] = useState<number | ''>('');
  const [formDisplayOrder, setFormDisplayOrder] = useState<number>(1);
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
  const filteredParameters = parametersList
    .filter(param => {
      const query = search.toLowerCase();
      const parentAt = analysisTypesList.find(at => Number(at.id) === Number(param.analysisTypeId));
      const atName = parentAt ? parentAt.name : '';
      const unitVal = param.measurementUnit || param.unit || '';

      const matchesSearch =
        param.name.toLowerCase().includes(query) ||
        atName.toLowerCase().includes(query) ||
        unitVal.toLowerCase().includes(query);

      const matchesType = analysisTypeFilter === 'all' || Number(param.analysisTypeId) === Number(analysisTypeFilter);

      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === 'analysisType') {
        const atA = analysisTypesList.find(at => Number(at.id) === Number(a.analysisTypeId));
        const atB = analysisTypesList.find(at => Number(at.id) === Number(b.analysisTypeId));
        valA = atA ? atA.name : '';
        valB = atB ? atB.name : '';
      } else if (sortField === 'unit') {
        valA = a.measurementUnit || a.unit || '';
        valB = b.measurementUnit || b.unit || '';
      }

      // Handle undefined/null gracefully
      if (valA === undefined || valA === null) valA = '';
      if (valB === undefined || valB === null) valB = '';

      if (typeof valA === 'string' && typeof valB === 'string') {
        if (valA.toLowerCase() < valB.toLowerCase()) return sortDir === 'asc' ? -1 : 1;
        if (valA.toLowerCase() > valB.toLowerCase()) return sortDir === 'asc' ? 1 : -1;
      } else {
        if (Number(valA) < Number(valB)) return sortDir === 'asc' ? -1 : 1;
        if (Number(valA) > Number(valB)) return sortDir === 'asc' ? 1 : -1;
      }
      return 0;
    });

  // Pagination
  const totalRows = filteredParameters.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
  const paginatedParameters = filteredParameters.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const fetchParameters = async () => {
    try {
      const data = await administrationService.getAnalysisParameters();
      if (data) setParametersList(data);
    } catch (err) {
      console.error('Failed to reload parameters:', err);
    }
  };

  // Form Submit: Create New Parameter
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formAnalysisTypeId) {
      setFormError('Configuration Error: Please associate a testing protocol standard.');
      return;
    }

    const selectedAt = analysisTypesList.find(at => Number(at.id) === Number(formAnalysisTypeId));
    if (!selectedAt) return;

    // Duplicate Check: Parameter Name must be unique within the same Analysis Type
    const nameExists = parametersList.some(
      p => Number(p.analysisTypeId) === Number(formAnalysisTypeId) && p.name.toLowerCase() === formName.trim().toLowerCase()
    );

    if (nameExists) {
      setFormError(`Conflict Detected: Parameter "${formName}" already exists under testing protocol "${selectedAt.name}".`);
      return;
    }

    try {
      const selectedUnit = activeUnits.find(u => Number(u.id) === Number(formMeasurementUnitId));
      const payload: any = {
        name: formName.trim(),
        analysisTypeId: Number(formAnalysisTypeId),
        measurementUnitId: formMeasurementUnitId === '' || formMeasurementUnitId === null ? null : Number(formMeasurementUnitId),
        measurementUnit: selectedUnit ? (selectedUnit.symbol || selectedUnit.name) : (formMeasurementUnitId ? String(formMeasurementUnitId) : null),
        unit: selectedUnit ? (selectedUnit.symbol || selectedUnit.name) : (formMeasurementUnitId ? String(formMeasurementUnitId) : null),
        minimumValue: formMinVal === '' ? 0 : Number(formMinVal),
        minVal: formMinVal === '' ? 0 : Number(formMinVal),
        maximumValue: formMaxVal === '' ? 100 : Number(formMaxVal),
        maxVal: formMaxVal === '' ? 100 : Number(formMaxVal),
        displayOrder: Number(formDisplayOrder)
      };

      await administrationService.createAnalysisParameter(payload);
      addAuditLog('Created Assay Parameter', `Parameter: ${selectedAt.name} > ${payload.name}`);
      await fetchParameters();
      setIsCreateOpen(false);
      resetForm();
    } catch (err: any) {
      setFormError(err.response?.data?.message || err.message || 'Failed to create parameter.');
    }
  };

  // Form Submit: Edit Parameter
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const selectedAt = analysisTypesList.find(at => Number(at.id) === Number(formAnalysisTypeId));
    if (!selectedAt) return;

    // Duplicate Check excluding itself
    const nameExists = parametersList.some(
      p => 
        p.id !== editItem.id &&
        Number(p.analysisTypeId) === Number(formAnalysisTypeId) && 
        p.name.toLowerCase() === formName.trim().toLowerCase()
    );

    if (nameExists) {
      setFormError(`Conflict Detected: Another parameter with name "${formName}" already exists under testing protocol "${selectedAt.name}".`);
      return;
    }

    try {
      const selectedUnit = activeUnits.find(u => Number(u.id) === Number(formMeasurementUnitId));
      const payload: any = {
        name: formName.trim(),
        analysisTypeId: Number(formAnalysisTypeId),
        measurementUnitId: formMeasurementUnitId === '' || formMeasurementUnitId === null ? null : Number(formMeasurementUnitId),
        measurementUnit: selectedUnit ? (selectedUnit.symbol || selectedUnit.name) : (formMeasurementUnitId ? String(formMeasurementUnitId) : null),
        unit: selectedUnit ? (selectedUnit.symbol || selectedUnit.name) : (formMeasurementUnitId ? String(formMeasurementUnitId) : null),
        minimumValue: formMinVal === '' ? 0 : Number(formMinVal),
        minVal: formMinVal === '' ? 0 : Number(formMinVal),
        maximumValue: formMaxVal === '' ? 100 : Number(formMaxVal),
        maxVal: formMaxVal === '' ? 100 : Number(formMaxVal),
        displayOrder: Number(formDisplayOrder)
      };

      await administrationService.updateAnalysisParameter(Number(editItem.id) || editItem.id, payload);
      addAuditLog('Updated Assay Parameter', `Parameter: ${selectedAt.name} > ${formName}`);
      await fetchParameters();
      setEditItem(null);
      resetForm();
    } catch (err: any) {
      setFormError(err.response?.data?.message || err.message || 'Failed to update parameter.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirmItem) return;
    try {
      await administrationService.deleteAnalysisParameter(Number(deleteConfirmItem.id) || deleteConfirmItem.id);
      addAuditLog('Removed Assay Parameter', `Parameter: ${deleteConfirmItem.name}`);
      await fetchParameters();
      setDeleteConfirmItem(null);
    } catch (err: any) {
      console.error('Failed to delete parameter:', err);
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormAnalysisTypeId(analysisTypesList.length > 0 ? analysisTypesList[0].id : '');
    setFormMeasurementUnitId('');
    setFormMinVal('');
    setFormMaxVal('');
    setFormDisplayOrder(parametersList.length + 1);
    setFormError('');
  };

  const openCreate = () => {
    resetForm();
    setIsCreateOpen(true);
  };

  const openEdit = (p: any) => {
    setEditItem(p);
    setFormAnalysisTypeId(p.analysisTypeId);
    setFormName(p.name);
    let matchedUnitId: number | '' = '';
    if (p.measurementUnitId !== undefined && p.measurementUnitId !== null) {
      matchedUnitId = Number(p.measurementUnitId);
    } else if (p.measurementUnit || p.unit) {
      const unitStr = (p.measurementUnit || p.unit).toLowerCase();
      const found = activeUnits.find(u => (u.symbol && u.symbol.toLowerCase() === unitStr) || (u.name && u.name.toLowerCase() === unitStr));
      if (found) {
        matchedUnitId = Number(found.id);
      }
    }
    setFormMeasurementUnitId(matchedUnitId);
    setFormMinVal(p.minimumValue !== undefined ? p.minimumValue : p.minVal);
    setFormMaxVal(p.maximumValue !== undefined ? p.maximumValue : p.maxVal);
    setFormDisplayOrder(p.displayOrder || 1);
    setFormError('');
  };

  return (
    <div className="bg-white border border-[#c3c6d7]/30 rounded-xl p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#c3c6d7]/30 pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#191b23]">Testing Parameters Center</h2>
          <p className="text-sm text-[#434655] mt-0.5">Configure atomic physical and chemical test limits, accepted ranges, and display sequences</p>
        </div>
        <button
          onClick={openCreate}
          className="mt-3 md:mt-0 bg-[#2563eb] text-white py-2 px-4 rounded-lg text-xs font-bold hover:bg-[#004ac6] transition-all flex items-center gap-1.5 shadow-md shadow-[#2563eb]/15 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Parameter</span>
        </button>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#737686]" />
          <input
            type="text"
            placeholder="Search by parameter name, parent protocol, or unit symbols..."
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

        <div>
          <select
            value={analysisTypeFilter}
            onChange={(e) => { setAnalysisTypeFilter(e.target.value); setCurrentPage(1); }}
            className="bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs text-[#191b23] font-medium w-full md:w-auto"
          >
            <option value="all">All Testing Protocols</option>
            {analysisTypesList.map(at => (
              <option key={at.id} value={at.id}>{at.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* DATA TABLE */}
      {totalRows === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-[#c3c6d7] rounded-xl bg-gray-50/50">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-4">
            <Sliders className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-[#191b23]">No Parameters Configured</p>
          <p className="text-xs text-[#737686] mt-1">Try resetting your filters or add a new operational target parameter.</p>
          <button
            onClick={openCreate}
            className="mt-4 px-4 py-1.5 bg-[#2563eb] hover:bg-[#004ac6] text-white text-xs font-bold rounded-lg shadow-sm"
          >
            Add Target Parameter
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
                      <span>Parameter</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('analysisType')}>
                    <div className="flex items-center gap-1">
                      <span>Testing Protocol</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('unit')}>
                    <div className="flex items-center gap-1">
                      <span>Measurement Unit</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 text-center">Minimum Bound</th>
                  <th className="px-5 py-3 text-center">Maximum Bound</th>
                  <th className="px-5 py-3 cursor-pointer select-none text-center hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('displayOrder')}>
                    <div className="flex items-center justify-center gap-1">
                      <span>Display Order</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c3c6d7]/20 text-xs text-[#434655] font-medium bg-white">
                {paginatedParameters.map((param) => {
                  const parentAt = analysisTypesList.find(at => at.id === param.analysisTypeId);
                  const atName = parentAt ? parentAt.name : 'Unassigned Protocol';

                  return (
                    <tr key={param.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-[#191b23] text-sm">{param.name}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        {parentAt ? (
                          <button
                            onClick={() => navigateToItem('analysis-type', parentAt.id)}
                            className="font-semibold text-blue-600 hover:underline flex items-center gap-1 text-left"
                          >
                            <span>{atName}</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        ) : (
                          <span className="text-gray-400">{atName}</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-[11px] text-[#191b23]">
                        {param.measurementUnit || param.unit}
                      </td>
                      <td className="px-5 py-3.5 text-center font-mono font-bold text-gray-600">
                        {param.minimumValue !== undefined ? param.minimumValue : param.minVal}
                      </td>
                      <td className="px-5 py-3.5 text-center font-mono font-bold text-gray-600">
                        {param.maximumValue !== undefined ? param.maximumValue : param.maxVal}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="font-mono bg-gray-100 text-[#191b23] font-bold px-2 py-0.5 rounded text-[10px]">
                          {param.displayOrder}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setViewItem(param)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View Parameter Thresholds"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEdit(param)}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Edit Parameter Limits"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmItem(param)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Parameter"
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
      {/* 👁 VIEW PARAMETER DETAILS */}
      {/* ========================================================= */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#004ac6]">
                <Sliders className="w-5 h-5" />
                <span className="font-extrabold text-sm text-[#191b23]">Operational Tolerance Limits</span>
              </div>
              <button onClick={() => setViewItem(null)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs text-[#434655]">
              <div>
                <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Parameter Label</span>
                <h3 className="font-black text-lg text-[#191b23] mt-0.5">{viewItem.name}</h3>
              </div>

              <div className="border-t border-gray-100 pt-3 space-y-3">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Associated Testing Protocol</span>
                  {analysisTypesList.find(at => at.id === viewItem.analysisTypeId) ? (
                    <button
                      onClick={() => navigateToItem('analysis-type', viewItem.analysisTypeId)}
                      className="text-[#2563eb] hover:underline font-bold flex items-center gap-1 mt-0.5 text-left text-xs"
                    >
                      <ClipboardList className="w-4 h-4 text-gray-400" />
                      <span>{analysisTypesList.find(at => at.id === viewItem.analysisTypeId).name}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-gray-400 block font-semibold">Unassigned Testing Standard</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-3 rounded-lg border border-dashed border-[#c3c6d7]/50">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Min Accepted Val</span>
                    <span className="text-xs font-mono font-black text-[#191b23] block">{viewItem.minVal} {viewItem.unit}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Max Accepted Val</span>
                    <span className="text-xs font-mono font-black text-[#191b23] block">{viewItem.maxVal} {viewItem.unit}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#737686] font-bold uppercase block">Default Unit</span>
                    <span className="text-xs font-bold text-[#191b23] block">{viewItem.unit}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-[#737686] font-bold uppercase block">Display Order</span>
                    <span className="text-xs font-bold text-[#191b23] block">{viewItem.displayOrder}</span>
                  </div>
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
      {/* ✏ EDIT PARAMETER SPECIFICATIONS */}
      {/* ========================================================= */}
      {editItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm text-[#191b23]">Modify Parameter Tolerance Limits</span>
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
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Assigned Protocol</label>
                  <select
                    value={formAnalysisTypeId}
                    onChange={(e) => setFormAnalysisTypeId(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  >
                    {analysisTypesList.map(at => (
                      <option key={at.id} value={at.id}>{at.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Parameter Label</label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Measurement Unit</label>
                    <select
                      value={formMeasurementUnitId}
                      onChange={(e) => setFormMeasurementUnitId(e.target.value === '' ? '' : Number(e.target.value))}
                      disabled={isLoadingUnits}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    >
                      {isLoadingUnits ? (
                        <option value="">Loading measurement units...</option>
                      ) : unitsError ? (
                        <option value="" className="text-red-600">Failed to load units</option>
                      ) : (
                        <>
                          <option value="">No measurement unit</option>
                          {activeUnits.map(unit => (
                            <option key={unit.id} value={unit.id}>
                              {unit.name} {unit.symbol ? `(${unit.symbol})` : ''}
                            </option>
                          ))}
                        </>
                      )}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Display Sequence</label>
                    <input
                      required
                      type="number"
                      value={formDisplayOrder}
                      onChange={(e) => setFormDisplayOrder(Number(e.target.value))}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Min Accepted Val</label>
                    <input
                      required
                      type="number"
                      step="any"
                      value={formMinVal}
                      onChange={(e) => setFormMinVal(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Max Accepted Val</label>
                    <input
                      required
                      type="number"
                      step="any"
                      value={formMaxVal}
                      onChange={(e) => setFormMaxVal(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    />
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
                  Save Parameter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ➕ CREATE PARAMETER SPECIFICATION */}
      {/* ========================================================= */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm text-[#191b23]">Add New Target Parameter</span>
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
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Assigned Protocol</label>
                  <select
                    value={formAnalysisTypeId}
                    onChange={(e) => setFormAnalysisTypeId(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  >
                    <option value="">-- Select Assay Standard --</option>
                    {analysisTypesList.map(at => (
                      <option key={at.id} value={at.id}>{at.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Parameter Name</label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Fat %, Lead Trace, Viscosity"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Measurement Unit</label>
                    <select
                      value={formMeasurementUnitId}
                      onChange={(e) => setFormMeasurementUnitId(e.target.value === '' ? '' : Number(e.target.value))}
                      disabled={isLoadingUnits}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    >
                      {isLoadingUnits ? (
                        <option value="">Loading measurement units...</option>
                      ) : unitsError ? (
                        <option value="" className="text-red-600">Failed to load units</option>
                      ) : (
                        <>
                          <option value="">No measurement unit</option>
                          {activeUnits.map(unit => (
                            <option key={unit.id} value={unit.id}>
                              {unit.name} {unit.symbol ? `(${unit.symbol})` : ''}
                            </option>
                          ))}
                        </>
                      )}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Display Sequence</label>
                    <input
                      required
                      type="number"
                      value={formDisplayOrder}
                      onChange={(e) => setFormDisplayOrder(Number(e.target.value))}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Min Accepted Val</label>
                    <input
                      required
                      type="number"
                      step="any"
                      value={formMinVal}
                      onChange={(e) => setFormMinVal(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 0.0"
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-[#434655] uppercase block">Max Accepted Val</label>
                    <input
                      required
                      type="number"
                      step="any"
                      value={formMaxVal}
                      onChange={(e) => setFormMaxVal(e.target.value === '' ? '' : Number(e.target.value))}
                      placeholder="e.g. 10.0"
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
                  Create Parameter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 🗑 DELETE PARAMETER CONFIRMATION */}
      {/* ========================================================= */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-red-200 rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-red-50 border-b border-red-100 px-5 py-4 flex items-center gap-2 text-red-700">
              <Info className="w-5 h-5" />
              <span className="font-extrabold text-sm">Delete Testing Parameter?</span>
            </div>
            <div className="p-6 text-xs text-[#434655] space-y-2 leading-relaxed">
              <p>
                Are you absolutely sure you want to delete the parameter{' '}
                <strong className="text-[#191b23]">{deleteConfirmItem.name}</strong>?
              </p>
              <div className="bg-red-50/50 border border-red-100 text-red-600 p-2.5 rounded font-medium space-y-1">
                <p>⚠️ WARNING:</p>
                <p>Deleting this atomic testing parameter will disassociate it from the testing protocol standard and historical sample logs. This is irreversible.</p>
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
                Delete Parameter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

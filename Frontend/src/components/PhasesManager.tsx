/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Layers,
  Search,
  Plus,
  Trash2,
  Eye,
  Pencil,
  ArrowUpDown,
  X,
  Info,
  Calendar,
  Package,
  ClipboardList,
  ChevronRight
} from 'lucide-react';
import { administrationService } from '../services/administration.service';

interface PhasesManagerProps {
  phasesList: any[];
  setPhasesList: React.Dispatch<React.SetStateAction<any[]>>;
  productsList: any[];
  analysisTypesList: any[];
  addAuditLog: (action: string, entity: string) => void;
  navigateToItem: (type: 'product' | 'phase' | 'analysis-type' | 'parameter', itemId: string) => void;
}

export default function PhasesManager({
  phasesList,
  setPhasesList,
  productsList,
  analysisTypesList,
  addAuditLog,
  navigateToItem
}: PhasesManagerProps) {
  // Search, Filter, Sort, Pagination States
  const [search, setSearch] = useState('');
  const [productFilter, setProductFilter] = useState('all');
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
  const [formCode, setFormCode] = useState('');
  const [formProductId, setFormProductId] = useState<string | number>('');
  const [formDesc, setFormDesc] = useState('');
  const [formAnalysisTypeIds, setFormAnalysisTypeIds] = useState<any[]>([]);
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
  const filteredPhases = phasesList
    .filter(ph => {
      const query = search.toLowerCase();
      const parentProduct = productsList.find(p => Number(p.id) === Number(ph.productId));
      const productName = parentProduct ? parentProduct.name : '';
      
      const matchesSearch =
        ph.name.toLowerCase().includes(query) ||
        (ph.code && ph.code.toLowerCase().includes(query)) ||
        productName.toLowerCase().includes(query) ||
        (ph.description && ph.description.toLowerCase().includes(query));

      const matchesProduct = productFilter === 'all' || Number(ph.productId) === Number(productFilter);

      return matchesSearch && matchesProduct;
    })
    .sort((a, b) => {
      let valA = a[sortField] || '';
      let valB = b[sortField] || '';

      if (sortField === 'product') {
        const pA = productsList.find(p => Number(p.id) === Number(a.productId));
        const pB = productsList.find(p => Number(p.id) === Number(b.productId));
        valA = pA ? pA.name : '';
        valB = pB ? pB.name : '';
      }

      if (valA.toString().toLowerCase() < valB.toString().toLowerCase()) return sortDir === 'asc' ? -1 : 1;
      if (valA.toString().toLowerCase() > valB.toString().toLowerCase()) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  // Pagination
  const totalRows = filteredPhases.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
  const paginatedPhases = filteredPhases.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  // Toggle Analysis Type in form checklist
  const handleToggleAnalysisType = (atId: any) => {
    const numericId = Number(atId);
    if (formAnalysisTypeIds.includes(numericId)) {
      setFormAnalysisTypeIds(formAnalysisTypeIds.filter(id => Number(id) !== numericId));
    } else {
      setFormAnalysisTypeIds([...formAnalysisTypeIds, numericId]);
    }
  };

  const fetchPhases = async () => {
    try {
      const data = await administrationService.getPhases();
      if (data) setPhasesList(data);
    } catch (err) {
      console.error('Failed to reload product phases:', err);
    }
  };

  // Form Submit: Create New Phase
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formProductId) {
      setFormError('Configuration Error: Please select a parent product.');
      return;
    }

    if (!formCode.trim()) {
      setFormError('Configuration Error: Phase Code is required.');
      return;
    }

    const selectedProduct = productsList.find(p => Number(p.id) === Number(formProductId));
    if (!selectedProduct) {
      setFormError('Configuration Error: Parent product spec not found.');
      return;
    }

    // Duplicate Check: Name must be unique within the same parent product
    const nameExists = phasesList.some(
      ph => 
        Number(ph.productId) === Number(formProductId) && 
        ph.name.toLowerCase() === formName.trim().toLowerCase()
    );

    if (nameExists) {
      setFormError(`Conflict Detected: Phase "${formName}" already exists for product "${selectedProduct.name}".`);
      return;
    }

    try {
      const payload = {
        productId: Number(formProductId),
        name: formName.trim(),
        code: formCode.trim().toUpperCase(),
        description: formDesc.trim(),
        analysisTypeIds: formAnalysisTypeIds.map(Number)
      };

      await administrationService.createPhase(payload as any);
      addAuditLog('Created Product Phase', `Phase: ${selectedProduct.name} > ${payload.name}`);
      await fetchPhases();
      setIsCreateOpen(false);
      resetForm();
    } catch (err: any) {
      setFormError(err.response?.data?.message || err.message || 'Failed to create product phase.');
    }
  };

  // Form Submit: Edit Phase
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formProductId) {
      setFormError('Configuration Error: Please select a parent product.');
      return;
    }

    if (!formCode.trim()) {
      setFormError('Configuration Error: Phase Code is required.');
      return;
    }

    const selectedProduct = productsList.find(p => Number(p.id) === Number(formProductId));
    if (!selectedProduct) {
      setFormError('Configuration Error: Parent product spec not found.');
      return;
    }

    // Duplicate Check within parent product, excluding itself
    const nameExists = phasesList.some(
      ph => 
        Number(ph.id) !== Number(editItem.id) &&
        Number(ph.productId) === Number(formProductId) && 
        ph.name.toLowerCase() === formName.trim().toLowerCase()
    );

    if (nameExists) {
      setFormError(`Conflict Detected: Another phase with name "${formName}" already exists for product "${selectedProduct.name}".`);
      return;
    }

    try {
      const payload = {
        productId: Number(formProductId),
        name: formName.trim(),
        code: formCode.trim().toUpperCase(),
        description: formDesc.trim(),
        analysisTypeIds: formAnalysisTypeIds.map(Number)
      };

      await administrationService.updatePhase(Number(editItem.id) || editItem.id, payload as any);
      addAuditLog('Updated Product Phase', `Phase: ${selectedProduct.name} > ${formName}`);
      await fetchPhases();
      setEditItem(null);
      resetForm();
    } catch (err: any) {
      setFormError(err.response?.data?.message || err.message || 'Failed to update product phase.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirmItem) return;
    try {
      const parentProduct = productsList.find(p => Number(p.id) === Number(deleteConfirmItem.productId));
      const productName = parentProduct ? parentProduct.name : 'Unknown Product';
      await administrationService.deletePhase(Number(deleteConfirmItem.id) || deleteConfirmItem.id);
      addAuditLog('Removed Product Phase', `Phase: ${productName} > ${deleteConfirmItem.name}`);
      await fetchPhases();
      setDeleteConfirmItem(null);
    } catch (err: any) {
      console.error('Failed to delete product phase:', err);
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormCode('');
    setFormProductId(productsList.length > 0 ? productsList[0].id : '');
    setFormDesc('');
    setFormAnalysisTypeIds([]);
    setFormError('');
  };

  const openCreate = () => {
    resetForm();
    setIsCreateOpen(true);
  };

  const openEdit = (ph: any) => {
    setEditItem(ph);
    
    // Find matching product ID
    const parentProduct = productsList.find(p => Number(p.id) === Number(ph.productId));
    setFormProductId(parentProduct ? parentProduct.id : '');
    setFormName(ph.name);
    setFormCode(ph.code || '');
    setFormDesc(ph.description || '');
    setFormAnalysisTypeIds(ph.analysisTypeIds ? ph.analysisTypeIds.map(Number) : []);
    setFormError('');
  };

  return (
    <div className="bg-white border border-[#c3c6d7]/30 rounded-xl p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#c3c6d7]/30 pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#191b23]">Product Phases Hub</h2>
          <p className="text-sm text-[#434655] mt-0.5">Configure manufacturing steps, process dependency bounds, and audit checks</p>
        </div>
        <button
          onClick={openCreate}
          className="mt-3 md:mt-0 bg-[#2563eb] text-white py-2 px-4 rounded-lg text-xs font-bold hover:bg-[#004ac6] transition-all flex items-center gap-1.5 shadow-md shadow-[#2563eb]/15 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Register Product Phase</span>
        </button>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#737686]" />
          <input
            type="text"
            placeholder="Search by phase name, parent product, or description..."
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
            value={productFilter}
            onChange={(e) => { setProductFilter(e.target.value); setCurrentPage(1); }}
            className="bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs text-[#191b23] font-medium w-full md:w-auto"
          >
            <option value="all">All Parent Products</option>
            {productsList.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* DATA TABLE */}
      {totalRows === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-[#c3c6d7] rounded-xl bg-gray-50/50">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-4">
            <Layers className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-[#191b23]">No Product Phases Configured</p>
          <p className="text-xs text-[#737686] mt-1">Try resetting your filters or register a new product manufacturing step.</p>
          <button
            onClick={openCreate}
            className="mt-4 px-4 py-1.5 bg-[#2563eb] hover:bg-[#004ac6] text-white text-xs font-bold rounded-lg shadow-sm"
          >
            Register Product Phase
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
                      <span>Phase Name</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('product')}>
                    <div className="flex items-center gap-1">
                      <span>Parent Product</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3">Available Analysis Protocols</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c3c6d7]/20 text-xs text-[#434655] font-medium bg-white">
                {paginatedPhases.map((ph) => {
                  const parentProduct = productsList.find(p => Number(p.id) === Number(ph.productId));
                  const productName = parentProduct ? parentProduct.name : 'Unlinked';
                  const analysisCount = ph.analysisTypeIds ? ph.analysisTypeIds.length : 0;

                  // Create badge labels
                  let analysisSummary = 'No Protocols';
                  if (analysisCount > 0) {
                    const firstTwo = ph.analysisTypeIds.slice(0, 2).map((id: any) => {
                      const item = analysisTypesList.find(a => Number(a.id) === Number(id));
                      return item ? item.name.split(' ')[0] : '';
                    }).filter(Boolean);
                    
                    if (analysisCount <= 2) {
                      analysisSummary = firstTwo.join(', ');
                    } else {
                      analysisSummary = `${firstTwo.join(', ')} + ${analysisCount - 2} More`;
                    }
                  }

                  return (
                    <tr key={ph.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-[#191b23] text-sm">{ph.name}</div>
                        {ph.code && (
                          <div className="text-[10px] font-mono text-indigo-600 mt-0.5 font-bold uppercase">
                            Code: {ph.code}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        {parentProduct ? (
                          <button
                            onClick={() => navigateToItem('product', parentProduct.id)}
                            className="font-semibold text-blue-600 hover:underline flex items-center gap-1 font-sans text-xs text-left"
                          >
                            <span>{productName}</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        ) : (
                          <span className="text-[#737686]">{productName}</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 max-w-xs truncate text-[#737686]" title={ph.description}>
                        {ph.description || 'No descriptive summary logged.'}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          analysisCount > 0 ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'bg-gray-50 text-gray-400 border border-gray-200'
                        }`} title={ph.analysisTypeIds?.map((id: any) => analysisTypesList.find(a => Number(a.id) === Number(id))?.name).filter(Boolean).join(', ')}>
                          {analysisCount} {analysisCount === 1 ? 'Protocol' : 'Protocols'} ({analysisSummary})
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setViewItem(ph)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View Phase Hierarchy"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEdit(ph)}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Edit Phase Node"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmItem(ph)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Phase Node"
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
      {/* 👁 VIEW PRODUCT PHASE DETAILS */}
      {/* ========================================================= */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#004ac6]">
                <Layers className="w-5 h-5" />
                <span className="font-extrabold text-sm text-[#191b23]">Product Phase Profile Sheet</span>
              </div>
              <button onClick={() => setViewItem(null)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-xs text-[#434655]">
              <div>
                <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Phase Node Step</span>
                <h3 className="font-black text-lg text-[#191b23] mt-0.5">{viewItem.name}</h3>
                {viewItem.code && (
                  <div className="mt-1 text-xs font-mono font-bold text-indigo-600 uppercase">
                    Code: {viewItem.code}
                  </div>
                )}
                <p className="text-xs text-[#434655] mt-2 bg-gray-50 p-2.5 border border-dashed border-gray-200 rounded">
                  {viewItem.description || 'No descriptive summary configured.'}
                </p>
              </div>

              <div className="border-t border-gray-100 pt-3 grid grid-cols-1 gap-3">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Parent Product Specification</span>
                  {productsList.find(p => Number(p.id) === Number(viewItem.productId)) ? (
                    <button
                      onClick={() => navigateToItem('product', productsList.find(p => Number(p.id) === Number(viewItem.productId))!.id)}
                      className="text-blue-600 hover:underline font-bold flex items-center gap-1 mt-0.5 text-left"
                    >
                      <Package className="w-4 h-4 text-gray-500" />
                      <span>{productsList.find(p => Number(p.id) === Number(viewItem.productId))?.name}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="text-[#191b23] block">Unlinked</span>
                  )}
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-[#737686] font-bold uppercase tracking-wider block">Available Analysis Protocols</span>
                  {(!viewItem.analysisTypeIds || viewItem.analysisTypeIds.length === 0) ? (
                    <span className="text-gray-400 block font-medium">No testing protocols associated with this manufacturing phase.</span>
                  ) : (
                    <div className="space-y-1 pt-1">
                      {viewItem.analysisTypeIds.map((id: any) => {
                        const at = analysisTypesList.find(item => Number(item.id) === Number(id));
                        if (!at) return null;
                        return (
                          <button
                            key={id}
                            onClick={() => navigateToItem('analysis-type', id)}
                            className="w-full flex items-center justify-between p-2 rounded-lg border border-[#c3c6d7]/30 bg-white hover:border-[#2563eb] text-[#191b23] transition-all text-left"
                          >
                            <span className="font-bold flex items-center gap-1.5">
                              <ClipboardList className="w-3.5 h-3.5 text-[#2563eb]" />
                              <span>{at.name}</span>
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                          </button>
                        );
                      })}
                    </div>
                  )}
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
      {/* ✏ EDIT PRODUCT PHASE */}
      {/* ========================================================= */}
      {editItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm text-[#191b23]">Modify Product Phase Step</span>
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
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Parent Product Spec</label>
                  <select
                    value={formProductId}
                    onChange={(e) => setFormProductId(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  >
                    {productsList.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Phase Step Name</label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Phase Code (Required)</label>
                  <input
                    required
                    type="text"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="e.g. PKG, PAST, RAW"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Phase Description</label>
                  <textarea
                    rows={2}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                {/* Checklist of Associated Analysis Types */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Associated Analysis Protocols</label>
                  <div className="border border-[#c3c6d7] rounded-lg p-3 space-y-2 bg-gray-50/50 max-h-[150px] overflow-y-auto">
                    {analysisTypesList.map((at) => {
                      const isChecked = formAnalysisTypeIds.map(Number).includes(Number(at.id));
                      return (
                        <label key={at.id} className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleAnalysisType(at.id)}
                            className="rounded border-[#c3c6d7] text-[#2563eb] focus:ring-0"
                          />
                          <span className="text-xs text-[#191b23] font-bold">{at.name}</span>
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
                  Save Phase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ➕ CREATE PRODUCT PHASE */}
      {/* ========================================================= */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm text-[#191b23]">Register New Product Phase Node</span>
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
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Parent Product Specification</label>
                  <select
                    value={formProductId}
                    onChange={(e) => setFormProductId(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  >
                    <option value="">-- Select Parent Product Spec --</option>
                    {productsList.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.code})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Phase Step Name</label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Pasteurization, API Raw Material"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Phase Code (Required)</label>
                  <input
                    required
                    type="text"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="e.g. PKG, PAST, RAW"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Phase Step Summary Description</label>
                  <textarea
                    rows={2}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Specify physical process controls, heat values, seal checks..."
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                {/* Checklist of Associated Analysis Types */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Available Analysis Protocols</label>
                  <div className="border border-[#c3c6d7] rounded-lg p-3 space-y-2 bg-gray-50/50 max-h-[150px] overflow-y-auto">
                    {analysisTypesList.map((at) => {
                      const isChecked = formAnalysisTypeIds.map(Number).includes(Number(at.id));
                      return (
                        <label key={at.id} className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleAnalysisType(at.id)}
                            className="rounded border-[#c3c6d7] text-[#2563eb] focus:ring-0"
                          />
                          <span className="text-xs text-[#191b23] font-bold">{at.name}</span>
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
                  Create Phase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 🗑 DELETE PRODUCT PHASE CONFIRMATION */}
      {/* ========================================================= */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-red-200 rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-red-50 border-b border-red-100 px-5 py-4 flex items-center gap-2 text-red-700">
              <Info className="w-5 h-5" />
              <span className="font-extrabold text-sm">Delete Product Phase Node?</span>
            </div>
            <div className="p-6 text-xs text-[#434655] space-y-2 leading-relaxed">
              <p>
                Are you absolutely sure you want to delete the product phase for{' '}
                <strong className="text-[#191b23]">{deleteConfirmItem.name}</strong> of product{' '}
                <strong className="text-[#191b23]">
                  {productsList.find(p => Number(p.id) === Number(deleteConfirmItem.productId))?.name || 'Unknown Product'}
                </strong>?
              </p>
              <div className="bg-red-50/50 border border-red-100 text-red-600 p-2.5 rounded font-medium space-y-1">
                <p>⚠️ CRITICAL WARNING:</p>
                <p>Deleting this phase will disassociate it from the product line immediately. This will affect operational sample registration workflows.</p>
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
                Delete Phase
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

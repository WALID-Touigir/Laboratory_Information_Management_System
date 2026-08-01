/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Package,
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
  FlaskConical,
  ChevronRight
} from 'lucide-react';
import { administrationService } from '../services/administration.service';

interface ProductsManagerProps {
  productsList: any[];
  setProductsList: React.Dispatch<React.SetStateAction<any[]>>;
  phasesList: any[];
  analysisTypesList: any[];
  addAuditLog: (action: string, entity: string) => void;
  navigateToItem: (type: 'product' | 'phase' | 'analysis-type' | 'parameter', itemId: string) => void;
}

export default function ProductsManager({
  productsList,
  setProductsList,
  phasesList,
  analysisTypesList,
  addAuditLog,
  navigateToItem
}: ProductsManagerProps) {
  // Search, Filter, Sort, Pagination States
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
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
  const [formCategory, setFormCategory] = useState('Dairy Products');
  const [formDesc, setFormDesc] = useState('');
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
  const filteredProducts = productsList
    .filter(p => {
      const query = search.toLowerCase();
      const matchesSearch =
        p.name.toLowerCase().includes(query) ||
        p.code.toLowerCase().includes(query) ||
        (p.description && p.description.toLowerCase().includes(query));

      const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      let valA = a[sortField] || '';
      let valB = b[sortField] || '';

      if (valA.toString().toLowerCase() < valB.toString().toLowerCase()) return sortDir === 'asc' ? -1 : 1;
      if (valA.toString().toLowerCase() > valB.toString().toLowerCase()) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });

  // Pagination
  const totalRows = filteredProducts.length;
  const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  // Get Phases belonging to a product
  const getProductPhases = (productId: string) => {
    return phasesList.filter(ph => ph.productId === productId || ph.productName === productsList.find(p => p.id === productId)?.name);
  };

  // Get total unique analysis type counts for a product
  const getProductAnalysisTypesCount = (productId: string) => {
    const pPhases = getProductPhases(productId);
    const uniqueTypeIds = new Set<string>();
    pPhases.forEach(ph => {
      if (ph.analysisTypeIds) {
        ph.analysisTypeIds.forEach((id: string) => uniqueTypeIds.add(id));
      }
    });
    return uniqueTypeIds.size;
  };

  const fetchProducts = async () => {
    try {
      const data = await administrationService.getProducts();
      if (data) setProductsList(data);
    } catch (err) {
      console.error('Failed to reload products:', err);
    }
  };

  // Form Submit: Create New Product
  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Duplicate Check: Code or Name
    const nameExists = productsList.some(p => p.name.toLowerCase() === formName.trim().toLowerCase());
    const codeExists = productsList.some(p => p.code.toLowerCase() === formCode.trim().toLowerCase());

    if (nameExists) {
      setFormError(`Conflict Detected: A product with name "${formName}" already exists.`);
      return;
    }
    if (codeExists) {
      setFormError(`Conflict Detected: A product with code "${formCode}" already exists.`);
      return;
    }

    try {
      const payload: any = {
        name: formName.trim(),
        code: formCode.trim().toUpperCase(),
        category: formCategory,
        description: formDesc.trim(),
        createdAt: new Date().toISOString().split('T')[0]
      };

      await administrationService.createProduct(payload);
      addAuditLog('Created Product Spec', `Product: ${payload.name} (${payload.code})`);
      await fetchProducts();
      setIsCreateOpen(false);
      resetForm();
    } catch (err: any) {
      setFormError(err.response?.data?.message || err.message || 'Failed to create product.');
    }
  };

  // Form Submit: Edit Product
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Duplicate Check excluding self
    const nameExists = productsList.some(
      p => p.id !== editItem.id && p.name.toLowerCase() === formName.trim().toLowerCase()
    );

    if (nameExists) {
      setFormError(`Conflict Detected: Another product with name "${formName}" already exists.`);
      return;
    }

    try {
      const payload: any = {
        name: formName.trim(),
        description: formDesc.trim()
      };

      await administrationService.updateProduct(Number(editItem.id) || editItem.id, payload);
      addAuditLog('Updated Product Spec', `Product: ${formName}`);
      await fetchProducts();
      setEditItem(null);
      resetForm();
    } catch (err: any) {
      setFormError(err.response?.data?.message || err.message || 'Failed to update product.');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirmItem) return;
    try {
      await administrationService.deleteProduct(Number(deleteConfirmItem.id) || deleteConfirmItem.id);
      addAuditLog('Removed Product Spec', `Product: ${deleteConfirmItem.name} (${deleteConfirmItem.code})`);
      await fetchProducts();
      setDeleteConfirmItem(null);
    } catch (err: any) {
      console.error('Failed to delete product:', err);
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormCode('');
    setFormCategory('Dairy Products');
    setFormDesc('');
    setFormError('');
  };

  const openCreate = () => {
    resetForm();
    setIsCreateOpen(true);
  };

  const openEdit = (prod: any) => {
    setEditItem(prod);
    setFormName(prod.name);
    setFormCode(prod.code);
    setFormCategory(prod.category);
    setFormDesc(prod.description || '');
    setFormError('');
  };

  return (
    <div className="bg-white border border-[#c3c6d7]/30 rounded-xl p-6 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-[#c3c6d7]/30 pb-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#191b23]">Product Catalog Manager</h2>
          <p className="text-sm text-[#434655] mt-0.5">Manage master chemical and pharmaceutical product profiles and test tolerances</p>
        </div>
        <button
          onClick={openCreate}
          className="mt-3 md:mt-0 bg-[#2563eb] text-white py-2 px-4 rounded-lg text-xs font-bold hover:bg-[#004ac6] transition-all flex items-center gap-1.5 shadow-md shadow-[#2563eb]/15 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Register New Product</span>
        </button>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="flex flex-col md:flex-row md:items-center gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#737686]" />
          <input
            type="text"
            placeholder="Search by product name, code, or description..."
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
            value={categoryFilter}
            onChange={(e) => { setCategoryFilter(e.target.value); setCurrentPage(1); }}
            className="bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs text-[#191b23] font-medium w-full md:w-auto"
          >
            <option value="all">All Categories</option>
            <option value="Dairy Products">Dairy Products</option>
            <option value="Pharmaceuticals">Pharmaceuticals</option>
            <option value="Topicals">Topicals</option>
          </select>
        </div>
      </div>

      {/* DATA TABLE */}
      {totalRows === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 border border-dashed border-[#c3c6d7] rounded-xl bg-gray-50/50">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-4">
            <Package className="w-7 h-7" />
          </div>
          <p className="text-sm font-bold text-[#191b23]">No Products Configured</p>
          <p className="text-xs text-[#737686] mt-1">Try resetting your filters or configure a new product specification.</p>
          <button
            onClick={openCreate}
            className="mt-4 px-4 py-1.5 bg-[#2563eb] hover:bg-[#004ac6] text-white text-xs font-bold rounded-lg shadow-sm"
          >
            Register New Product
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
                      <span>Product Name</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3 cursor-pointer select-none hover:bg-indigo-50/50 transition-colors" onClick={() => handleSort('code')}>
                    <div className="flex items-center gap-1">
                      <span>Manufacturing Code</span>
                      <ArrowUpDown className="w-3 h-3 text-[#737686]" />
                    </div>
                  </th>
                  <th className="px-5 py-3">Description</th>
                  <th className="px-5 py-3 text-center">Number of Phases</th>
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
                {paginatedProducts.map((p) => {
                  const phasesCount = getProductPhases(p.id).length;
                  return (
                    <tr key={p.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-bold text-[#191b23] text-sm">{p.name}</div>
                        <div className="text-[10px] text-[#737686] mt-0.5">Category: {p.category}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="font-mono font-bold text-[11px] px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-150">
                          {p.code}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 max-w-xs truncate text-[#737686]" title={p.description}>
                        {p.description || 'No descriptive summary logged.'}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <span className="font-bold text-[#191b23] bg-gray-100 px-2 py-0.5 rounded-full text-[10px]">
                          {phasesCount} {phasesCount === 1 ? 'Phase' : 'Phases'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-[#737686] font-mono">{p.createdAt || '2026-07-10'}</td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => setViewItem(p)}
                            className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="View Product Hierarchy & Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEdit(p)}
                            className="p-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Edit Product Specification"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteConfirmItem(p)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Product Spec"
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
      {/* 👁 VIEW PRODUCT HIERARCHY DETAILS */}
      {/* ========================================================= */}
      {viewItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#004ac6]">
                <Package className="w-5 h-5" />
                <span className="font-extrabold text-sm text-[#191b23]">Product Master Spec Sheet</span>
              </div>
              <button onClick={() => setViewItem(null)} className="text-[#737686] hover:text-[#191b23] p-1 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-5 text-xs text-[#434655] max-h-[80vh] overflow-y-auto">
              <div className="border-b border-gray-100 pb-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-xs bg-indigo-50 text-indigo-700 border border-indigo-150 px-2 py-0.5 rounded uppercase">
                    {viewItem.code}
                  </span>
                  <span className="text-[11px] text-green-600 font-bold bg-green-50 border border-green-200 rounded px-2">Operational</span>
                </div>
                <h3 className="font-black text-xl text-[#191b23] mt-1.5">{viewItem.name}</h3>
                <p className="text-xs text-[#737686] mt-1 font-medium">{viewItem.category}</p>
                <p className="text-xs text-[#434655] mt-3 leading-relaxed bg-[#f3f3fe]/40 p-3 rounded-lg border border-dashed border-[#c3c6d7]/40">
                  {viewItem.description || 'No operational summary provided.'}
                </p>
              </div>

              {/* HIERARCHY DISPLAY: Product Phases & Analysis Protocols */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-[#191b23] uppercase tracking-wider text-[10px] text-[#737686]">
                    Business Hierarchy Linkage
                  </h4>
                  <span className="text-[10px] text-blue-600 font-bold">
                    {getProductAnalysisTypesCount(viewItem.id)} Unique Analysis Protocols Linked
                  </span>
                </div>

                <div className="border border-[#c3c6d7]/30 rounded-lg divide-y divide-[#c3c6d7]/20 bg-gray-50/40">
                  {getProductPhases(viewItem.id).length === 0 ? (
                    <div className="p-4 text-center text-[#737686] font-medium">
                      No Product Phases linked to this product. Ensure you configure Phases first.
                    </div>
                  ) : (
                    getProductPhases(viewItem.id).map((ph) => {
                      const analysisCount = ph.analysisTypeIds ? ph.analysisTypeIds.length : 0;
                      return (
                        <div key={ph.id} className="p-3.5 hover:bg-white transition-colors">
                          <div className="flex items-center justify-between">
                            <div>
                              <button
                                onClick={() => navigateToItem('phase', ph.id)}
                                className="font-bold text-[#2563eb] hover:underline flex items-center gap-1 text-left"
                              >
                                <span>{ph.name}</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                              <p className="text-[10px] text-[#737686] mt-0.5">{ph.description || 'No phase description.'}</p>
                            </div>
                            <span className="text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded">
                              {analysisCount} {analysisCount === 1 ? 'Protocol' : 'Protocols'}
                            </span>
                          </div>

                          {/* Render specific Analysis Types linked to this phase */}
                          {ph.analysisTypeIds && ph.analysisTypeIds.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2 pt-2 border-t border-[#c3c6d7]/10">
                              {ph.analysisTypeIds.map((atId: string) => {
                                const at = analysisTypesList.find(item => item.id === atId);
                                if (!at) return null;
                                return (
                                  <button
                                    key={atId}
                                    onClick={() => navigateToItem('analysis-type', atId)}
                                    className="bg-white border border-[#c3c6d7] text-[#434655] hover:border-[#2563eb] hover:text-[#2563eb] px-2 py-0.5 rounded text-[9px] font-medium transition-all"
                                  >
                                    {at.name}
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
            <div className="px-5 py-3.5 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
              <span className="text-[10px] text-[#737686] font-mono">ID: {viewItem.id}</span>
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
      {/* ✏ EDIT PRODUCT SPECIFICATION */}
      {/* ========================================================= */}
      {editItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm text-[#191b23]">Modify Product Specification</span>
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
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Product Name</label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Manufacturing Code (Locked)</label>
                  <input
                    disabled
                    type="text"
                    value={formCode}
                    className="w-full bg-gray-50 border border-[#c3c6d7] text-gray-400 rounded-lg px-3 py-1.5 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Category (Locked)</label>
                  <input
                    disabled
                    type="text"
                    value={formCategory}
                    className="w-full bg-gray-50 border border-[#c3c6d7] text-gray-400 rounded-lg px-3 py-1.5 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Product Summary Description</label>
                  <textarea
                    rows={3}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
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
                  Save Spec Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* ➕ CREATE PRODUCT SPECIFICATION */}
      {/* ========================================================= */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-[#f3f3fe] border-b border-[#c3c6d7]/40 px-5 py-4 flex items-center justify-between">
              <span className="font-bold text-sm text-[#191b23]">Register New Product Spec Sheet</span>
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
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Product Spec Name</label>
                  <input
                    required
                    type="text"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Whole Milk, Amoxicillin API"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Manufacturing Code (Unique)</label>
                  <input
                    required
                    type="text"
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="e.g. WM-MILK, AMX-API"
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs font-mono focus:ring-1 focus:ring-[#2563eb]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Product Catalog Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  >
                    <option value="Dairy Products">Dairy Products</option>
                    <option value="Pharmaceuticals">Pharmaceuticals</option>
                    <option value="Topicals">Topicals</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[#434655] uppercase block">Specification Summary Description</label>
                  <textarea
                    rows={3}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Provide standard chemical formula notes, density tolerances, raw milk inbound standards..."
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                  />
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
                  Add Product Spec
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 🗑 DELETE PRODUCT CONFIGURATION CONFIRMATION */}
      {/* ========================================================= */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white border border-red-200 rounded-xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="bg-red-50 border-b border-red-100 px-5 py-4 flex items-center gap-2 text-red-700">
              <Info className="w-5 h-5" />
              <span className="font-extrabold text-sm">Delete Product Specification?</span>
            </div>
            <div className="p-6 text-xs text-[#434655] space-y-2 leading-relaxed">
              <p>
                Are you absolutely sure you want to delete the product specification for{' '}
                <strong className="text-[#191b23]">{deleteConfirmItem.name}</strong> ({deleteConfirmItem.code})?
              </p>
              <div className="bg-red-50/50 border border-red-100 text-red-600 p-2.5 rounded font-medium space-y-1">
                <p>⚠️ CRITICAL WARNING:</p>
                <p>This action will affect related Product Phases and Analysis Types linked to this product node immediately.</p>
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
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

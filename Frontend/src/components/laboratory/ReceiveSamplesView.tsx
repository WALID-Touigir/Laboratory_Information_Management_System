/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, Inbox, AlertTriangle, Check, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { LabRequest, Product } from '../../types';
import { getStatusStyles } from './labData';
import { formatRequestDate } from '../../utils/formatters';
import laboratoryService, { ReceiveSampleTableItemDto, PaginationDto } from '../../services/laboratory.service';
import productsService from '../../services/products.service';
import sampleRequestService from '../../services/sampleRequest.service';

interface ReceiveSamplesViewProps {
  requests: LabRequest[];
  products: Product[];
  onReceive?: (id: string) => void;
  onReject?: (id: string, obs: string) => void;
  addToast?: (type: 'success' | 'error' | 'warning' | 'info', message: string) => void;
}

export default function ReceiveSamplesView({
  requests,
  products,
  onReceive,
  onReject,
  addToast
}: ReceiveSamplesViewProps) {
  const [samples, setSamples] = useState<ReceiveSampleTableItemDto[]>([]);
  const [pagination, setPagination] = useState<PaginationDto>({ page: 1, pageSize: 10, totalPages: 1, totalRecords: 0 });
  const [isLoading, setIsLoading] = useState(true);

  // Filter and pagination state for backend-driven receive samples
  const [search, setSearch] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<number | 'all'>('all');
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [scanInput, setScanInput] = useState('');
  const [activeRequest, setActiveRequest] = useState<LabRequest | null>(null);

  // Rejection and Reception modal states
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectObservation, setRejectObservation] = useState('');
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [receiveObservation, setReceiveObservation] = useState('Sample received in good condition. Labels verified. Container intact.');

  // Fetch Receive Samples from backend DTO endpoint
  useEffect(() => {
    const fetchReceiveSamples = async () => {
      setIsLoading(true);
      try {
        const response = await laboratoryService.getReceiveSamples({
          page,
          pageSize: rowsPerPage,
          search: search.trim() || undefined,
          productId: selectedProductId !== 'all' ? Number(selectedProductId) : undefined,
        });
        setSamples(response.samples);
        setPagination(response.pagination);
      } catch (err) {
        console.error("Failed to fetch receive samples DTO:", err);
        setSamples([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReceiveSamples();
  }, [page, rowsPerPage, search, selectedProductId]);

  const handleBarcodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scanInput.trim()) return;
    const reqId = scanInput.trim();
    const foundItem = samples.find(s => s.requestId.toLowerCase() === reqId.toLowerCase());
    if (foundItem) {
      setActiveRequest({
        id: foundItem.requestId,
        productName: foundItem.productName,
        productPhaseName: foundItem.productPhaseName,
        analysisTypeName: foundItem.analysisTypeName,
        priority: foundItem.priority,
        status: foundItem.status as any,
        requestDate: foundItem.requestDate,
        requesterName: 'Laboratory Submitter',
        collectionPoint: 'Silo Intake'
      });
    } else {
      try {
        const req = await sampleRequestService.getById(reqId);
        if (req) {
          setActiveRequest(req);
        } else {
          addToast?.('warning', `No sample or request found with number "${scanInput}".`);
        }
      } catch (err) {
        addToast?.('warning', `No sample or request found with number "${scanInput}".`);
      }
    }
  };

  const handleQuickLoad = async (item: ReceiveSampleTableItemDto) => {
    setScanInput(item.requestId);
    try {
      const req = await sampleRequestService.getById(item.requestId);
      if (req) {
        setActiveRequest(req);
      } else {
        setActiveRequest({
          id: item.requestId,
          productName: item.productName,
          productPhaseName: item.productPhaseName,
          analysisTypeName: item.analysisTypeName,
          priority: item.priority,
          status: item.status as any,
          requestDate: item.requestDate,
          requesterName: 'Laboratory Submitter',
          collectionPoint: 'Silo Intake'
        });
      }
    } catch {
      setActiveRequest({
        id: item.requestId,
        productName: item.productName,
        productPhaseName: item.productPhaseName,
        analysisTypeName: item.analysisTypeName,
        priority: item.priority,
        status: item.status as any,
        requestDate: item.requestDate,
        requesterName: 'Laboratory Submitter',
        collectionPoint: 'Silo Intake'
      });
    }
  };

  const handleReceiveClick = () => {
    if (!activeRequest) return;
    setShowReceiveModal(true);
  };

  const handleConfirmReceive = async () => {
    if (!activeRequest) return;
    try {
      const result = await laboratoryService.receiveSample(activeRequest.id, receiveObservation);
      addToast?.(result.success ? 'success' : 'error', result.message);
      if (result.success) {
        setShowReceiveModal(false);
        setActiveRequest(null);
        setScanInput('');
        // Refresh list from backend
        const response = await laboratoryService.getReceiveSamples({
          page,
          pageSize: rowsPerPage,
          search: search.trim() || undefined,
          productId: selectedProductId !== 'all' ? Number(selectedProductId) : undefined,
        });
        setSamples(response.samples);
        setPagination(response.pagination);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to receive sample.";
      addToast?.('error', msg);
    }
  };

  const handleRejectClick = () => {
    setShowRejectModal(true);
  };

  const handleConfirmRejection = async () => {
    if (!activeRequest) return;
    if (!rejectObservation.trim()) {
      addToast?.('warning', 'Please enter some observation details for the rejection log.');
      return;
    }
    try {
      const result = await laboratoryService.rejectSample(activeRequest.id, rejectObservation);
      addToast?.(result.success ? 'success' : 'error', result.message);
      if (result.success) {
        setShowRejectModal(false);
        setActiveRequest(null);
        setScanInput('');
        setRejectObservation('');
        // Refresh list from backend
        const response = await laboratoryService.getReceiveSamples({
          page,
          pageSize: rowsPerPage,
          search: search.trim() || undefined,
          productId: selectedProductId !== 'all' ? Number(selectedProductId) : undefined,
        });
        setSamples(response.samples);
        setPagination(response.pagination);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to reject sample.";
      addToast?.('error', msg);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#191b23]">Receive & Register Samples</h1>
        <p className="text-sm text-[#434655] mt-1">Scan intake barcodes or verify arriving samples to transition them into the laboratory testing workflow.</p>
      </div>

      <div>
        {/* Barcode scanner card */}
        <div className="bg-white p-6 rounded-xl border border-[#c3c6d7] shadow-sm mb-6">
          <h2 className="text-base font-bold text-[#191b23] mb-4">Intake Verification & Barcode Registration</h2>
          <form onSubmit={handleBarcodeSubmit} className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#737686] w-4.5 h-4.5" />
              <input
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder="Scan barcode or type Request Number (e.g., REQ-2026-0015)..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-sm text-[#191b23] placeholder:text-[#737686] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 bg-[#004ac6] hover:bg-[#2563eb] text-white rounded-lg text-sm font-semibold shadow-sm transition-all"
            >
              Scan Code
            </button>
          </form>
        </div>

        {/* Active sample registration card */}
        {activeRequest ? (
          <div className="bg-white rounded-xl border border-[#c3c6d7] shadow-sm overflow-hidden animate-fade-in mb-6">
            <div className="px-6 py-4 border-b border-[#c3c6d7] bg-[#f8f9fc] flex justify-between items-center">
              <div>
                <span className="text-[10px] bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded uppercase tracking-wide">
                  Loaded Sample Registry
                </span>
                <h3 className="text-lg font-black text-[#191b23] mt-1">{activeRequest.id}</h3>
              </div>
              <button
                onClick={() => { setActiveRequest(null); setScanInput(''); }}
                className="text-[#737686] hover:text-black p-1.5 rounded-lg hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-6 text-sm">
                <div>
                  <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wide">Product</span>
                  <p className="font-bold text-[#191b23] mt-0.5">{activeRequest.productName}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wide">Operational Phase</span>
                  <p className="font-medium text-[#434655] mt-0.5">{activeRequest.productPhaseName || activeRequest.productPhase || 'Reception'}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wide">Analysis Requested</span>
                  <p className="font-medium text-[#434655] mt-0.5">{activeRequest.analysisTypeName || activeRequest.analysisType}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wide">Priority Rating</span>
                  <p className="mt-0.5">
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${
                      activeRequest.priority === 'High' ? 'bg-amber-50 text-amber-700 border-amber-200' : activeRequest.priority === 'Normal' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-gray-100 text-gray-700 border-gray-200'
                    }`}>
                      {activeRequest.priority}
                    </span>
                  </p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wide">Collection Point</span>
                  <p className="font-medium text-[#434655] mt-0.5">{activeRequest.collectionPoint || 'Silo Intake'}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wide">Request Date</span>
                  <p className="font-medium text-[#434655] mt-0.5">{formatRequestDate(activeRequest.requestDate)}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wide">LIMS Submitter</span>
                  <p className="font-medium text-[#434655] mt-0.5">{activeRequest.requesterName || 'Laboratory Submitter'}</p>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wide">Current Status</span>
                  <p className="mt-0.5">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getStatusStyles(activeRequest.status as any)}`}>
                      {activeRequest.status}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3.5 border-t border-[#c3c6d7]/40 pt-5">
                <button
                  onClick={handleRejectClick}
                  className="px-5 py-2.5 bg-red-50 border border-red-200 hover:bg-red-100 text-red-700 rounded-lg text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                >
                  <X className="w-4 h-4" />
                  Reject Sample
                </button>
                <button
                  onClick={handleReceiveClick}
                  className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  Receive & Register
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#fcfcff] border border-dashed border-[#c3c6d7] p-12 text-center rounded-xl flex flex-col items-center justify-center mb-6">
            <div className="w-12 h-12 bg-blue-100/60 rounded-full flex items-center justify-center text-[#004ac6] mb-3">
              <Inbox className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-[#191b23]">Scan Arriving Barcode To Begin</p>
            <p className="text-xs text-[#737686] mt-1 max-w-sm">Use the input above to scan, type, or click on one of the pending samples in the queue below to load its profile.</p>
          </div>
        )}
      </div>

      {/* Queue below */}
      <div className="bg-white rounded-xl border border-[#c3c6d7] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[#c3c6d7] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#191b23]">Pending Reception Queue</h2>
            <p className="text-xs text-[#737686] mt-0.5">List of samples dispatched by manufacturing but not yet registered at laboratory intake.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-48">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#737686] w-3.5 h-3.5" />
              <input
                type="text"
                placeholder="Search pending..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-8 pr-3 py-1.5 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#004ac6]"
              />
            </div>

            <select
              value={selectedProductId}
              onChange={(e) => { setSelectedProductId(e.target.value === 'all' ? 'all' : Number(e.target.value)); setPage(1); }}
              className="px-2.5 py-1.5 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#434655] focus:outline-none"
            >
              <option value="all">All Products</option>
              {products.map(prod => (
                <option key={prod.id} value={prod.id}>
                  {prod.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f3f3fe]">
                <th className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider">Request ID</th>
                <th className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider">Product</th>
                <th className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider">Phase</th>
                <th className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider">Analysis Requested</th>
                <th className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider text-center">Priority</th>
                <th className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider">Dispatched Date</th>
                <th className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c3c6d7]/50">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-xs text-[#737686]">
                    Loading pending reception queue from backend...
                  </td>
                </tr>
              ) : samples.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-xs text-[#737686]">
                    No pending samples found.
                  </td>
                </tr>
              ) : (
                samples.map(item => {
                  const isHigh = item.priority === 'High';
                  return (
                    <tr
                      key={item.requestId}
                      onClick={() => handleQuickLoad(item)}
                      className={`hover:bg-[#ededf9]/30 transition-all cursor-pointer group ${
                        isHigh ? 'border-l-4 border-l-amber-500 bg-amber-50/10' : ''
                      }`}
                    >
                      <td className="px-6 py-4 text-xs font-mono font-bold text-[#004ac6]">{item.requestId}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-[#191b23]">{item.productName}</td>
                      <td className="px-6 py-4 text-xs text-[#434655] font-medium">{item.productPhaseName || '—'}</td>
                      <td className="px-6 py-4 text-sm text-[#434655]">{item.analysisTypeName || '—'}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${
                          item.priority === 'High' ? 'bg-amber-50 text-amber-700 border-amber-200' : item.priority === 'Normal' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}>
                          {item.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-[#737686] font-medium">{formatRequestDate(item.requestDate)}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleQuickLoad(item);
                          }}
                          className="px-3 py-1 bg-[#f3f3fe] hover:bg-[#dce2f3] border border-[#c3c6d7] text-xs font-bold text-[#004ac6] rounded-lg transition-all"
                        >
                          Load Sample
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        <div className="px-6 py-4 border-t border-[#c3c6d7] flex items-center justify-between text-xs text-[#737686] font-medium">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span>Rows per page:</span>
              <select
                value={rowsPerPage}
                onChange={(e) => { setRowsPerPage(Number(e.target.value)); setPage(1); }}
                className="bg-[#f3f3fe] border border-[#c3c6d7] rounded px-1.5 py-0.5 focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            <span>Total Records: {pagination.totalRecords}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={pagination.page <= 1}
              className="p-1.5 rounded-lg border border-[#c3c6d7] bg-white hover:bg-gray-50 disabled:opacity-40 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-bold">Page {pagination.page} of {pagination.totalPages || 1}</span>
            <button
              onClick={() => setPage(p => Math.min(pagination.totalPages || 1, p + 1))}
              disabled={pagination.page >= (pagination.totalPages || 1)}
              className="p-1.5 rounded-lg border border-[#c3c6d7] bg-white hover:bg-gray-50 disabled:opacity-40 transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* RECEIVE MODAL */}
      {showReceiveModal && activeRequest && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#c3c6d7] max-w-md w-full shadow-2xl overflow-hidden animate-zoom-in">
            <div className="px-6 py-4 border-b border-[#c3c6d7] bg-green-50 text-green-800 flex justify-between items-center">
              <div className="flex items-center gap-2 font-bold text-sm">
                <Check className="w-5 h-5 text-green-600" />
                <span>Receive & Register Sample</span>
              </div>
              <button
                onClick={() => setShowReceiveModal(false)}
                className="text-[#737686] hover:text-black hover:bg-gray-100 p-1 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <p className="text-xs text-[#737686]">You are receiving and registering sample ID:</p>
                <p className="text-sm font-bold text-[#191b23] mt-0.5">{activeRequest.id} ({activeRequest.productName})</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#434655] uppercase tracking-wide mb-1.5">
                  Observations & Action Taken Notes
                </label>
                <textarea
                  value={receiveObservation}
                  onChange={(e) => setReceiveObservation(e.target.value)}
                  placeholder="Enter reception notes (e.g. Sample received in good condition, container intact, temperature acceptable)..."
                  className="w-full p-2.5 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-medium text-[#191b23] h-24 focus:outline-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#c3c6d7] bg-gray-50 flex justify-end gap-3.5">
              <button
                onClick={() => setShowReceiveModal(false)}
                className="px-4 py-2 bg-white border border-[#c3c6d7] hover:bg-gray-50 text-[#434655] text-xs font-bold rounded-lg transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReceive}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all"
              >
                Confirm Receive & Register
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECTION MODAL */}
      {showRejectModal && activeRequest && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#c3c6d7] max-w-md w-full shadow-2xl overflow-hidden animate-zoom-in">
            <div className="px-6 py-4 border-b border-[#c3c6d7] bg-red-50 text-red-700 flex justify-between items-center">
              <div className="flex items-center gap-2 font-bold text-sm">
                <AlertTriangle className="w-5 h-5 text-red-600 animate-bounce" />
                <span>Sample Rejection Form</span>
              </div>
              <button
                onClick={() => setShowRejectModal(false)}
                className="text-[#737686] hover:text-black hover:bg-gray-100 p-1 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <p className="text-xs text-[#737686]">You are rejecting registration for sample ID:</p>
                <p className="text-sm font-bold text-[#191b23] mt-0.5">{activeRequest.id} ({activeRequest.productName})</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#434655] uppercase tracking-wide mb-1.5">
                  Observations & Action Taken Notes
                </label>
                <textarea
                  value={rejectObservation}
                  onChange={(e) => setRejectObservation(e.target.value)}
                  placeholder="Specify temperature reading, physical damage details, or reasons why this sample does not meet QA reception standards..."
                  className="w-full p-2.5 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-medium text-[#191b23] h-24 focus:outline-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#c3c6d7] bg-gray-50 flex justify-end gap-3.5">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 bg-white border border-[#c3c6d7] hover:bg-gray-50 text-[#434655] text-xs font-bold rounded-lg transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRejection}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

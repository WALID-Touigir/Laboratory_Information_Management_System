/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, FlaskConical, Check, CheckCircle2, Save, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { Product } from '../../types';
import { 
  laboratoryService, 
  EnterResultsQueueItemDto, 
  EnterResultsWorksheetDto, 
  PaginationDto 
} from '../../services/laboratory.service';

interface EnterResultsViewProps {
  products: Product[];
  addToast?: (type: 'success' | 'error' | 'warning' | 'info', message: string) => void;
}

export default function EnterResultsView({
  products,
  addToast
}: EnterResultsViewProps) {
  // Queue state
  const [queueItems, setQueueItems] = useState<EnterResultsQueueItemDto[]>([]);
  const [pagination, setPagination] = useState<PaginationDto>({ page: 1, pageSize: 10, totalPages: 1, totalRecords: 0 });
  const [isLoadingQueue, setIsLoadingQueue] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<number | 'all'>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Selected Request & Worksheet
  const [selectedReqId, setSelectedReqId] = useState<string | null>(null);
  const [worksheet, setWorksheet] = useState<EnterResultsWorksheetDto | null>(null);
  const [isLoadingWorksheet, setIsLoadingWorksheet] = useState(false);

  // Editable result values map: parameterId -> string (or number)
  const [resultValues, setResultValues] = useState<{ [parameterId: number]: string }>({});

  // Fetch Enter Results Queue
  const fetchQueue = async (targetPage = page) => {
    setIsLoadingQueue(true);
    try {
      const response = await laboratoryService.getEnterResultsQueue({
        page: targetPage,
        pageSize,
        search: search.trim() || undefined,
        productId: selectedProductId !== 'all' ? Number(selectedProductId) : undefined,
        priority: selectedPriority !== 'all' ? selectedPriority : undefined,
      });
      setQueueItems(response.samples);
      setPagination(response.pagination);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to load enter results queue.";
      addToast?.('error', msg);
      setQueueItems([]);
    } finally {
      setIsLoadingQueue(false);
    }
  };

  useEffect(() => {
    fetchQueue(page);
  }, [page, pageSize, search, selectedProductId, selectedPriority]);

  // Load Worksheet when selectedReqId changes
  useEffect(() => {
    if (!selectedReqId) {
      setWorksheet(null);
      setResultValues({});
      return;
    }

    const fetchWorksheet = async () => {
      setIsLoadingWorksheet(true);
      try {
        const data = await laboratoryService.getEnterResultsWorksheet(selectedReqId);
        setWorksheet(data);
        
        // Initialize result values map from existing parameter result values
        const initialValues: { [parameterId: number]: string } = {};
        data.parameters.forEach(p => {
          if (p.resultValue !== null && p.resultValue !== undefined) {
            initialValues[p.parameterId] = String(p.resultValue);
          } else {
            initialValues[p.parameterId] = '';
          }
        });
        setResultValues(initialValues);
      } catch (err: any) {
        const msg = err.response?.data?.message || err.message || "Failed to load worksheet.";
        addToast?.('error', msg);
        setWorksheet(null);
        setResultValues({});
      } finally {
        setIsLoadingWorksheet(false);
      }
    };

    fetchWorksheet();
  }, [selectedReqId]);

  const handleResultChange = (parameterId: number, val: string) => {
    setResultValues(prev => ({
      ...prev,
      [parameterId]: val
    }));
  };

  const handleSaveDraft = async () => {
    if (!selectedReqId || !worksheet) return;

    const results = worksheet.parameters.map(p => {
      const valStr = resultValues[p.parameterId];
      const parsed = valStr !== undefined && valStr.trim() !== '' ? parseFloat(valStr) : null;
      return {
        parameterId: p.parameterId,
        resultValue: isNaN(Number(parsed)) ? null : parsed
      };
    });

    try {
      const operationResult = await laboratoryService.submitAnalysisResults(selectedReqId, {
        completeAnalysis: false,
        results
      });

      addToast?.(operationResult.success ? 'success' : 'error', operationResult.message);
      if (operationResult.success) {
        // Refresh queue and worksheet
        await fetchQueue(page);
        const updatedWs = await laboratoryService.getEnterResultsWorksheet(selectedReqId);
        setWorksheet(updatedWs);
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to save draft results.";
      addToast?.('error', msg);
    }
  };

  const handleFinishAnalysis = async () => {
    if (!selectedReqId || !worksheet) return;

    const results = worksheet.parameters.map(p => {
      const valStr = resultValues[p.parameterId];
      const parsed = valStr !== undefined && valStr.trim() !== '' ? parseFloat(valStr) : null;
      return {
        parameterId: p.parameterId,
        resultValue: isNaN(Number(parsed)) ? null : parsed
      };
    });

    try {
      const operationResult = await laboratoryService.submitAnalysisResults(selectedReqId, {
        completeAnalysis: true,
        results
      });

      addToast?.(operationResult.success ? 'success' : 'error', operationResult.message);
      
      // Reload queue
      const queueRes = await laboratoryService.getEnterResultsQueue({
        page,
        pageSize,
        search: search.trim() || undefined,
        productId: selectedProductId !== 'all' ? Number(selectedProductId) : undefined,
        priority: selectedPriority !== 'all' ? selectedPriority : undefined,
      });
      setQueueItems(queueRes.samples);
      setPagination(queueRes.pagination);

      // If processed sample is no longer returned by the queue, clear the worksheet
      const stillInQueue = queueRes.samples.some(s => s.requestId === selectedReqId);
      if (!stillInQueue || operationResult.success) {
        setSelectedReqId(null);
        setWorksheet(null);
        setResultValues({});
      }
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to finish analysis.";
      addToast?.('error', msg);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#191b23]">Enter Results Worksheet</h1>
        <p className="text-sm text-[#434655] mt-1">Select an active testing sample from the queue, enter measured parameters, and submit analysis results to the backend.</p>
      </div>

      {/* Main Dual-Panel Worksheet View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Side: Master Queue (width 4/12) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-[#c3c6d7] shadow-sm flex flex-col h-[750px] overflow-hidden">
          <div className="p-4 border-b border-[#c3c6d7] space-y-3 bg-[#f8f9fc]">
            <h2 className="text-sm font-bold text-[#191b23] uppercase tracking-wider">Active Testing Queue ({pagination.totalRecords})</h2>
            
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#737686] w-3.5 h-3.5" />
              <input
                type="text"
                placeholder="Search queue..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-[#c3c6d7] rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#004ac6]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={selectedProductId}
                onChange={(e) => { setSelectedProductId(e.target.value === 'all' ? 'all' : Number(e.target.value)); setPage(1); }}
                className="p-1.5 bg-white border border-[#c3c6d7] rounded text-[10px] font-semibold text-[#434655]"
              >
                <option value="all">All Products</option>
                {products.map(prod => (
                  <option key={prod.id} value={prod.id}>{prod.name}</option>
                ))}
              </select>

              <select
                value={selectedPriority}
                onChange={(e) => { setSelectedPriority(e.target.value); setPage(1); }}
                className="p-1.5 bg-white border border-[#c3c6d7] rounded text-[10px] font-semibold text-[#434655]"
              >
                <option value="all">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Normal">Normal</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#c3c6d7]/50">
            {isLoadingQueue ? (
              <div className="p-8 text-center text-xs text-[#737686]">Loading queue...</div>
            ) : queueItems.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#737686]">
                No active samples available in testing queue.
              </div>
            ) : (
              queueItems.map(item => {
                const isSelected = item.requestId === selectedReqId;

                return (
                  <div
                    key={item.requestId}
                    onClick={() => setSelectedReqId(item.requestId)}
                    className={`p-4 transition-all cursor-pointer text-left relative ${
                      isSelected ? 'bg-blue-50/70 border-r-4 border-r-[#004ac6]' : 'hover:bg-gray-50/50'
                    } ${item.priority === 'High' ? 'bg-amber-50/10' : ''}`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-mono font-bold text-[#004ac6]">{item.requestId}</span>
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase ${
                        item.priority === 'High' ? 'bg-amber-100 text-amber-800' : item.priority === 'Normal' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {item.priority}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-[#191b23] mt-1.5">{item.productName}</p>
                    <p className="text-xs text-[#434655] mt-0.5">{item.analysisTypeName || '—'} ({item.productPhaseName || '—'})</p>

                    <div className="flex items-center justify-between mt-3 text-[10px] text-[#737686]">
                      <span>{new Date(item.requestDate).toLocaleDateString()}</span>
                      <span className="font-semibold text-blue-600">Select Worksheet →</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Pagination Footer */}
          <div className="p-3 border-t border-[#c3c6d7] bg-[#f8f9fc] flex items-center justify-between text-xs text-[#434655]">
            <span>Page {pagination.page} of {pagination.totalPages || 1}</span>
            <div className="flex gap-1">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                className="p-1 rounded bg-white border border-[#c3c6d7] disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage(p => p + 1)}
                className="p-1 rounded bg-white border border-[#c3c6d7] disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Analytical Worksheet (width 8/12) */}
        <div className="lg:col-span-8 space-y-6">
          {isLoadingWorksheet ? (
            <div className="bg-white border border-[#c3c6d7] p-24 text-center rounded-xl">
              <p className="text-sm text-[#737686]">Loading worksheet specifications...</p>
            </div>
          ) : worksheet && worksheet.header ? (
            <div className="space-y-6">
              {/* Header Summary Card */}
              <div className="bg-white p-5 rounded-xl border border-[#c3c6d7] shadow-sm">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#c3c6d7]/40 pb-4 mb-4 gap-2">
                  <div>
                    <span className="text-[10px] bg-[#004ac6]/10 text-[#004ac6] font-bold px-2 py-0.5 rounded uppercase">
                      Analytical Worksheet DTO
                    </span>
                    <h2 className="text-lg font-black text-[#191b23] mt-1.5">Worksheet for {worksheet.header.requestId}</h2>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-[#737686] uppercase">Product</span>
                    <p className="font-bold text-[#191b23] mt-0.5">{worksheet.header.productName}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#737686] uppercase">Product Phase</span>
                    <p className="font-medium text-[#434655] mt-0.5">{worksheet.header.productPhaseName || '—'}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#737686] uppercase">Analysis Type</span>
                    <p className="font-medium text-[#434655] mt-0.5">{worksheet.header.analysisTypeName || '—'}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#737686] uppercase">Collection Point</span>
                    <p className="font-medium text-[#434655] mt-0.5">{worksheet.header.collectionPointName || '—'}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#737686] uppercase">Priority</span>
                    <p className="font-semibold text-red-600 mt-0.5">{worksheet.header.priority}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-[#737686] uppercase">Request Date</span>
                    <p className="font-medium text-[#434655] mt-0.5">{new Date(worksheet.header.requestDate).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Parameters Table */}
              <div className="bg-white rounded-xl border border-[#c3c6d7] shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-[#c3c6d7] bg-[#f8f9fc]">
                  <h3 className="text-sm font-bold text-[#191b23] uppercase tracking-wider">Parameters for Measurement</h3>
                  <p className="text-xs text-[#737686] mt-0.5">Enter numeric result values for each parameter. Validation and approvals are handled exclusively by the backend.</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#f3f3fe] text-xs font-bold text-[#737686] uppercase">
                        <th className="px-5 py-3 w-1/3">Parameter Name</th>
                        <th className="px-5 py-3 text-center w-1/6">Unit</th>
                        <th className="px-5 py-3 text-center w-1/4">Accepted Range (Min - Max)</th>
                        <th className="px-5 py-3 w-1/4">Measured Result Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#c3c6d7]/40 text-xs">
                      {worksheet.parameters.map((p) => {
                        const val = resultValues[p.parameterId] ?? '';
                        return (
                          <tr key={p.parameterId} className="hover:bg-gray-50/50">
                            <td className="px-5 py-4 font-bold text-[#191b23]">{p.parameterName}</td>
                            <td className="px-5 py-4 text-center font-mono font-medium text-gray-500">{p.unit || '—'}</td>
                            <td className="px-5 py-4 text-center font-mono font-medium text-gray-600 bg-gray-50/50">
                              {p.minimumValue} — {p.maximumValue} {p.unit}
                            </td>
                            <td className="px-5 py-4">
                              <input
                                type="number"
                                step="any"
                                value={val}
                                onChange={(e) => handleResultChange(p.parameterId, e.target.value)}
                                placeholder="Enter value..."
                                className="w-full p-2 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-bold focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#004ac6]"
                              />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="p-6 bg-gray-50 border-t border-[#c3c6d7] flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-2 text-xs text-[#737686] font-medium text-center md:text-left">
                    <Info className="w-4 h-4 text-[#004ac6] shrink-0" />
                    <span>Backend executes range validation, pass/fail determination, and certificate generation upon completion.</span>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={handleSaveDraft}
                      className="px-5 py-2.5 bg-white border border-[#c3c6d7] hover:bg-gray-50 text-[#191b23] text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-4 h-4" />
                      Save Draft
                    </button>
                    <button
                      onClick={handleFinishAnalysis}
                      className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white text-xs font-bold rounded-lg shadow-md transition-all flex items-center gap-1.5 cursor-pointer hover:shadow-lg"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Finish Analysis
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#fcfcff] border border-dashed border-[#c3c6d7] p-24 text-center rounded-xl flex flex-col items-center justify-center">
              <div className="w-14 h-14 bg-blue-100/60 rounded-full flex items-center justify-center text-[#004ac6] mb-4">
                <FlaskConical className="w-7 h-7" />
              </div>
              <p className="text-sm font-bold text-[#191b23]">Select an Active Testing Sample</p>
              <p className="text-xs text-[#737686] mt-1.5 max-w-sm leading-relaxed">Choose an item from the testing queue on the left to load its worksheet specifications and record parameter measurements.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

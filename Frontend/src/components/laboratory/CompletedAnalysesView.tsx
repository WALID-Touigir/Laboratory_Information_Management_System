/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, Info, CheckCircle, FileText, ChevronLeft, ChevronRight, ArrowUpDown, X, Loader2 } from 'lucide-react';
import { getStatusStyles } from './labData';
import { formatRequestDate } from '../../utils/formatters';
import { 
  laboratoryService, 
  CompletedAnalysisItemDto, 
  CompletedAnalysisDetailsDto, 
  CompletedAnalysisLookupDto, 
  PaginationDto 
} from '../../services/laboratory.service';

function formatProcessingTime(timeStr?: string | null): string {
  if (!timeStr) return '—';
  try {
    let days = 0;
    let timePart = timeStr;
    const dotIdx = timeStr.indexOf('.');
    if (dotIdx !== -1 && !timeStr.substring(0, dotIdx).includes(':')) {
      days = parseInt(timeStr.substring(0, dotIdx), 10) || 0;
      timePart = timeStr.substring(dotIdx + 1);
    }
    const colonParts = timePart.split(':');
    let hours = 0;
    let minutes = 0;
    let seconds = 0;
    if (colonParts.length >= 3) {
      hours = parseInt(colonParts[0], 10) || 0;
      minutes = parseInt(colonParts[1], 10) || 0;
      seconds = parseInt(colonParts[2], 10) || 0;
    } else if (colonParts.length === 2) {
      hours = parseInt(colonParts[0], 10) || 0;
      minutes = parseInt(colonParts[1], 10) || 0;
    }

    const parts = [];
    if (days > 0) parts.push(`${days} days`);
    if (hours > 0 || days > 0) parts.push(`${hours}h`);
    if (minutes > 0 || hours > 0 || days > 0) parts.push(`${minutes}m`);
    parts.push(`${seconds}s`);

    return parts.join(' ');
  } catch {
    return timeStr;
  }
}

interface CompletedAnalysesViewProps {
  addToast?: (type: 'success' | 'error' | 'warning' | 'info', message: string) => void;
}

export default function CompletedAnalysesView({ addToast }: CompletedAnalysesViewProps) {
  // Lookups state
  const [lookups, setLookups] = useState<CompletedAnalysisLookupDto>({ products: [], analysisTypes: [], laboratories: [] });
  const [isLoadingLookups, setIsLoadingLookups] = useState(true);

  // Data & Pagination state
  const [samples, setSamples] = useState<CompletedAnalysisItemDto[]>([]);
  const [pagination, setPagination] = useState<PaginationDto>({ page: 1, pageSize: 10, totalPages: 1, totalRecords: 0 });
  const [isLoadingSamples, setIsLoadingSamples] = useState(true);

  // Filter & Search states
  const [search, setSearch] = useState('');
  const [productId, setProductId] = useState<number | 'all'>('all');
  const [analysisTypeId, setAnalysisTypeId] = useState<number | 'all'>('all');
  const [laboratoryId, setLaboratoryId] = useState<number | 'all'>('all');
  const [status, setStatus] = useState<string>('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  
  // Sorting states
  const [sortField, setSortField] = useState<string>('completedDate');
  const [sortDirection, setSortDirection] = useState<string>('desc');

  // Pagination states
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Inspector Details Modal state
  const [viewingRequestId, setViewingRequestId] = useState<string | null>(null);
  const [details, setDetails] = useState<CompletedAnalysisDetailsDto | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Downloading Certificate state
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Fetch Lookups on mount
  useEffect(() => {
    const fetchLookups = async () => {
      try {
        const data = await laboratoryService.getCompletedAnalysesLookups();
        setLookups(data);
      } catch (err: any) {
        const msg = err.response?.data?.message || err.message || "Failed to load filter lookups.";
        addToast?.('error', msg);
      } finally {
        setIsLoadingLookups(false);
      }
    };
    fetchLookups();
  }, []);

  // Fetch Completed Analyses when query params change
  const fetchSamples = async (targetPage = page) => {
    setIsLoadingSamples(true);
    try {
      const response = await laboratoryService.getCompletedAnalyses({
        page: targetPage,
        pageSize,
        search: search.trim() || undefined,
        productId: productId !== 'all' ? Number(productId) : undefined,
        analysisTypeId: analysisTypeId !== 'all' ? Number(analysisTypeId) : undefined,
        laboratoryId: laboratoryId !== 'all' ? Number(laboratoryId) : undefined,
        status: status !== 'All' ? status : undefined,
        fromDate: fromDate.trim() || undefined,
        toDate: toDate.trim() || undefined,
        sortField,
        sortDirection,
      });
      setSamples(response.samples);
      setPagination(response.pagination);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to load completed analyses records.";
      addToast?.('error', msg);
      setSamples([]);
    } finally {
      setIsLoadingSamples(false);
    }
  };

  useEffect(() => {
    fetchSamples(page);
  }, [page, pageSize, search, productId, analysisTypeId, laboratoryId, status, fromDate, toDate, sortField, sortDirection]);

  // Fetch Details when viewingRequestId changes
  useEffect(() => {
    if (!viewingRequestId) {
      setDetails(null);
      return;
    }

    const fetchDetails = async () => {
      setIsLoadingDetails(true);
      try {
        const data = await laboratoryService.getCompletedAnalysisDetails(viewingRequestId);
        setDetails(data);
      } catch (err: any) {
        const msg = err.response?.data?.message || err.message || "Failed to load analysis details.";
        addToast?.('error', msg);
        setViewingRequestId(null);
      } finally {
        setIsLoadingDetails(false);
      }
    };

    fetchDetails();
  }, [viewingRequestId]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setPage(1);
  };

  const handleDownloadCertificate = async (requestNumber: string) => {
    if (!requestNumber || requestNumber === 'undefined' || requestNumber === 'null') {
      console.error("[CompletedAnalysesView] Attempted to download certificate with invalid request number:", requestNumber);
      addToast?.('error', 'Cannot download certificate: Request number is missing or invalid.');
      return;
    }
    setDownloadingId(requestNumber);
    try {
      await laboratoryService.downloadCertificate(requestNumber);
      addToast?.('success', `Certificate downloaded successfully for ${requestNumber}.`);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to download Certificate of Analysis.";
      addToast?.('error', msg);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#191b23]">Completed Analyses</h1>
        <p className="text-sm text-[#434655] mt-1">Review historical quality control records, audit measured values, and print Certificates of Analysis (COA) driven entirely by backend endpoints.</p>
      </div>

      {/* Advanced Filter Toolbar */}
      <div className="bg-white p-5 rounded-xl border border-[#c3c6d7] shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xs font-bold text-[#191b23] uppercase tracking-wider">Search & Criteria Filters</h2>
          <span className="text-[10px] text-[#737686]">Total Records: {pagination.totalRecords}</span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#737686] w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search ID..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-8 pr-3 py-1.5 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs focus:outline-none"
            />
          </div>

          <select
            value={productId}
            onChange={(e) => { setProductId(e.target.value === 'all' ? 'all' : Number(e.target.value)); setPage(1); }}
            className="px-2.5 py-1.5 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#434655] focus:outline-none"
          >
            <option value="all">All Products</option>
            {lookups.products.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <select
            value={analysisTypeId}
            onChange={(e) => { setAnalysisTypeId(e.target.value === 'all' ? 'all' : Number(e.target.value)); setPage(1); }}
            className="px-2.5 py-1.5 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#434655] focus:outline-none"
          >
            <option value="all">All Analyses</option>
            {lookups.analysisTypes.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>

          <select
            value={laboratoryId}
            onChange={(e) => { setLaboratoryId(e.target.value === 'all' ? 'all' : Number(e.target.value)); setPage(1); }}
            className="px-2.5 py-1.5 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#434655] focus:outline-none"
          >
            <option value="all">All Laboratories</option>
            {lookups.laboratories.map(l => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="px-2.5 py-1.5 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#434655] focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Rejected">Rejected</option>
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => { setFromDate(e.target.value); setPage(1); }}
            className="px-2.5 py-1.5 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-medium text-[#191b23] focus:outline-none"
            placeholder="From Date"
          />

          <input
            type="date"
            value={toDate}
            onChange={(e) => { setToDate(e.target.value); setPage(1); }}
            className="px-2.5 py-1.5 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-medium text-[#191b23] focus:outline-none"
            placeholder="To Date"
          />
        </div>
      </div>

      {/* Main Records Table Card */}
      <div className="bg-white rounded-xl border border-[#c3c6d7] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-auto">
            <thead>
              <tr className="bg-[#f3f3fe] sticky top-0 z-10 border-b border-[#c3c6d7]">
                <th onClick={() => handleSort('requestId')} className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Request ID</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th onClick={() => handleSort('productName')} className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Product Profile</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th onClick={() => handleSort('productPhaseName')} className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Phase</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th onClick={() => handleSort('analysisTypeName')} className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Analysis Type</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th onClick={() => handleSort('completedDate')} className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Completed Date</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th onClick={() => handleSort('processingTime')} className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider text-center cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center justify-center gap-1.5">
                    <span>Processing Time</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th onClick={() => handleSort('status')} className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Status</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th className="px-6 py-3.5 text-xs font-bold text-[#737686] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c3c6d7]/40 text-xs">
              {isLoadingSamples ? (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center text-xs text-[#737686]">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-[#004ac6]" />
                      <span>Loading historical records from backend...</span>
                    </div>
                  </td>
                </tr>
              ) : samples.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center text-xs text-[#737686]">
                    No historical records match your current criteria.
                  </td>
                </tr>
              ) : (
                samples.map(item => {
                  const reqNo = item.requestNumber || item.requestId;
                  return (
                    <tr
                      key={reqNo}
                      onClick={() => setViewingRequestId(reqNo)}
                      className="hover:bg-[#ededf9]/20 transition-all cursor-pointer group"
                    >
                      <td className="px-6 py-4 font-mono font-bold text-[#004ac6]">{reqNo}</td>
                      <td className="px-6 py-4 font-semibold text-[#191b23]">{item.productName}</td>
                      <td className="px-6 py-4 text-[#434655]">{item.productPhaseName || '—'}</td>
                      <td className="px-6 py-4 text-[#434655]">{item.analysisTypeName || '—'}</td>
                      <td className="px-6 py-4 text-[#434655] font-medium">{item.completedDate ? new Date(item.completedDate).toLocaleDateString() : '—'}</td>
                      <td className="px-6 py-4 text-center font-mono font-medium text-gray-500">
                        {item.processingTime || '—'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${getStatusStyles(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setViewingRequestId(reqNo)}
                            className="px-2.5 py-1.5 bg-[#f3f3fe] border border-[#c3c6d7] text-xs font-bold text-gray-700 hover:bg-[#dce2f3] rounded-lg transition-all cursor-pointer"
                          >
                            View Details
                          </button>
                          {item.status === 'Completed' && (
                            <button
                              disabled={downloadingId === reqNo}
                              onClick={() => handleDownloadCertificate(reqNo)}
                              className="bg-white border border-[#c3c6d7] hover:bg-gray-50 text-[#191b23] font-bold text-xs px-2.5 py-1.5 rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              {downloadingId === reqNo ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                              ) : (
                                <FileText className="w-3.5 h-3.5 text-blue-600" />
                              )}
                              <span>COA PDF</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="px-6 py-4 border-t border-[#c3c6d7] flex items-center justify-between text-xs text-[#737686] font-medium bg-[#f8f9fc]">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span>Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                className="bg-white border border-[#c3c6d7] rounded px-1.5 py-0.5 focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
            <span>Page {pagination.page} of {pagination.totalPages || 1} (Total {pagination.totalRecords} records)</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-1.5 rounded-lg border border-[#c3c6d7] bg-white hover:bg-gray-50 disabled:opacity-40 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-bold">Page {page}</span>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={page >= pagination.totalPages}
              className="p-1.5 rounded-lg border border-[#c3c6d7] bg-white hover:bg-gray-50 disabled:opacity-40 transition-all cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* COMPLETED DETAILS INSPECTOR MODAL */}
      {viewingRequestId && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#c3c6d7] max-w-3xl w-full shadow-2xl overflow-hidden animate-zoom-in text-left">
            <div className="px-6 py-4 border-b border-[#c3c6d7] bg-blue-50 text-blue-800 flex justify-between items-center">
              <div className="flex items-center gap-2 font-bold text-sm">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <span>LIMS Quality Certificate Inspection ({viewingRequestId})</span>
              </div>
              <button
                onClick={() => setViewingRequestId(null)}
                className="text-[#737686] hover:text-black hover:bg-gray-100 p-1 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[600px] overflow-y-auto">
              {isLoadingDetails ? (
                <div className="py-20 text-center text-xs text-[#737686]">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#004ac6] mb-2" />
                  Loading analysis details DTO from backend...
                </div>
              ) : details ? (
                (() => {
                  const detailsReqNo = details.requestNumber || details.requestId || viewingRequestId;
                  return (
                    <div className="space-y-6">
                      {/* Results Summary Banner */}
                      {details.resultsSummary && (
                        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1">
                          <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Results Summary (Backend Source of Truth)</span>
                          <p className="text-sm font-black text-emerald-900">{details.resultsSummary}</p>
                        </div>
                      )}

                      {/* Profile Block */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-[#f8f9fc] p-4 rounded-xl border border-[#c3c6d7]/50 text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-[#737686] uppercase">Request Ref</span>
                          <p className="font-bold text-[#004ac6] font-mono mt-0.5">{detailsReqNo}</p>
                        </div>
                        {details.requesterName && (
                          <div>
                            <span className="text-[10px] font-bold text-[#737686] uppercase">Requester</span>
                            <p className="font-bold text-[#191b23] mt-0.5">{details.requesterName}</p>
                          </div>
                        )}
                        {details.priority && (
                          <div>
                            <span className="text-[10px] font-bold text-[#737686] uppercase">Priority</span>
                            <p className="font-bold text-[#191b23] mt-0.5">{details.priority}</p>
                          </div>
                        )}
                    <div>
                      <span className="text-[10px] font-bold text-[#737686] uppercase">Product Name</span>
                      <p className="font-bold text-[#191b23] mt-0.5">{details.productName}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#737686] uppercase">Product Phase</span>
                      <p className="font-medium text-[#434655] mt-0.5">{details.productPhaseName || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#737686] uppercase">Analysis Type</span>
                      <p className="font-medium text-[#434655] mt-0.5">{details.analysisTypeName || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#737686] uppercase">Collection Point</span>
                      <p className="font-medium text-[#434655] mt-0.5">{details.collectionPointName || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#737686] uppercase">Laboratory</span>
                      <p className="font-medium text-[#434655] mt-0.5">{details.laboratoryName || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#737686] uppercase">Assigned Analyst</span>
                      <p className="font-medium text-[#434655] mt-0.5">{details.analystName || '—'}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#737686] uppercase">Status</span>
                      <p className="mt-0.5">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${getStatusStyles(details.status)}`}>
                          {details.status}
                        </span>
                      </p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#737686] uppercase">Request Date</span>
                      <p className="font-medium text-[#434655] mt-0.5">{formatRequestDate(details.requestDate)}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#737686] uppercase">Reception Date</span>
                      <p className="font-medium text-[#434655] mt-0.5">{formatRequestDate(details.receptionDate)}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#737686] uppercase">Completed Date</span>
                      <p className="font-medium text-[#434655] mt-0.5">{formatRequestDate(details.completedDate || details.completionDate)}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-[#737686] uppercase">Processing Time</span>
                      <p className="font-mono font-medium text-[#004ac6] mt-0.5">{formatProcessingTime(details.processingTime)}</p>
                    </div>
                  </div>

                  <div className="bg-amber-50/50 border border-amber-200 p-4 rounded-xl text-xs space-y-1">
                    <span className="font-bold text-amber-900 uppercase tracking-wider text-[10px]">Laboratory Observation</span>
                    <p className="text-amber-900">{details.laboratoryObservation || 'No observation'}</p>
                  </div>

                  {/* Parameters Table */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-[#191b23] uppercase tracking-wider">Parameters & Measured Results</h3>
                    <div className="border border-[#c3c6d7] rounded-lg overflow-hidden">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="bg-gray-50 border-b border-[#c3c6d7] text-[#737686] font-bold">
                            <th className="px-4 py-2.5">Parameter Name</th>
                            <th className="px-4 py-2.5 text-center">Unit</th>
                            <th className="px-4 py-2.5 text-center">Accepted Range</th>
                            <th className="px-4 py-2.5 text-right">Measured Result</th>
                            <th className="px-4 py-2.5 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#c3c6d7]/30">
                          {(details.results || details.parameters || []).map((res: any, idx: number) => {
                            const unitDisplay = res.unit !== undefined && res.unit !== null ? res.unit : '—';
                            const rangeDisplay = (res.minimumValue !== undefined && res.maximumValue !== undefined && res.minimumValue !== null && res.maximumValue !== null)
                              ? `${res.minimumValue} – ${res.maximumValue}`
                              : (res.referenceRange || '—');
                            const resultDisplay = res.resultValue !== undefined && res.resultValue !== null ? res.resultValue : (res.result !== undefined ? res.result : '—');
                            const isValid = res.isValid !== undefined ? res.isValid : (res.isApproved ?? true);

                            return (
                              <tr key={res.parameterId ?? idx} className="hover:bg-gray-50/50">
                                <td className="px-4 py-2.5 font-bold text-[#191b23]">{res.parameterName}</td>
                                <td className="px-4 py-2.5 text-center font-mono text-gray-500">{unitDisplay}</td>
                                <td className="px-4 py-2.5 text-center font-mono text-gray-600 bg-gray-50/50">
                                  {rangeDisplay}
                                </td>
                                <td className="px-4 py-2.5 text-right font-mono font-bold text-[#004ac6]">
                                  {resultDisplay}
                                </td>
                                <td className="px-4 py-2.5 text-center">
                                  <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                    isValid
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}>
                                    {isValid ? 'VALID' : 'INVALID'}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
                <div className="py-12 text-center text-xs text-red-600">Failed to load details.</div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-[#c3c6d7] bg-gray-50 flex justify-between items-center">
              <span className="text-[10px] text-[#737686] font-medium">Backend-Driven LIMS Audit Verified</span>
              <div className="flex gap-3">
                <button
                  onClick={() => setViewingRequestId(null)}
                  className="px-4 py-2 bg-white border border-[#c3c6d7] hover:bg-gray-50 text-[#434655] text-xs font-bold rounded-lg transition-all cursor-pointer"
                >
                  Close
                </button>
                {details && details.status === 'Completed' && (() => {
                  const footerReqNo = details.requestNumber || details.requestId || viewingRequestId;
                  return (
                    <button
                      disabled={downloadingId === footerReqNo}
                      onClick={() => handleDownloadCertificate(footerReqNo)}
                      className="px-4 py-2 bg-[#004ac6] hover:bg-[#2563eb] text-white text-xs font-bold rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {downloadingId === footerReqNo ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <FileText className="w-4 h-4" />
                      )}
                      <span>Download Certificate (PDF)</span>
                    </button>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

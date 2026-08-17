/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Search, BarChart3, FileText, CheckCircle, Download, ChevronLeft, ChevronRight, ArrowUpDown, X, Loader2, Award, Clock, AlertTriangle, CheckSquare } from 'lucide-react';
import { getStatusStyles } from './labData';
import { formatRequestDate } from '../../utils/formatters';
import { 
  reportsService, 
  ReportsLookupsDto, 
  LaboratoryReportsDashboardDTO, 
  ReportArchiveItemDto, 
  LaboratoryReportDetailsDto 
} from '../../services/reports.service';

interface LabReportsViewProps {
  addToast?: (type: 'success' | 'error' | 'warning' | 'info', message: string) => void;
}

export default function LabReportsView({ addToast }: LabReportsViewProps) {
  // Lookups state
  const [lookups, setLookups] = useState<ReportsLookupsDto>({ products: [], analysisTypes: [], laboratories: [] });
  const [isLoadingLookups, setIsLoadingLookups] = useState(true);

  // Filter states
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [productId, setProductId] = useState<number | 'all'>('all');
  const [analysisTypeId, setAnalysisTypeId] = useState<number | 'all'>('all');
  const [laboratoryId, setLaboratoryId] = useState<number | 'all'>('all');
  const [status, setStatus] = useState<string>('All');
  const [search, setSearch] = useState('');

  // Dashboard / Analytics state
  const [dashboard, setDashboard] = useState<LaboratoryReportsDashboardDTO | null>(null);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);

  // Archive state & Pagination
  const [archiveReports, setArchiveReports] = useState<ReportArchiveItemDto[]>([]);
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, totalPages: 1, totalRecords: 0 });
  const [isLoadingArchive, setIsLoadingArchive] = useState(true);

  // Sorting state
  const [sortField, setSortField] = useState('completedDate');
  const [sortDirection, setSortDirection] = useState('desc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Details Modal state
  const [viewingRequestId, setViewingRequestId] = useState<string | null>(null);
  const [details, setDetails] = useState<LaboratoryReportDetailsDto | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  // Action states
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // 1. Fetch Lookups on Mount
  useEffect(() => {
    const fetchLookups = async () => {
      try {
        const data = await reportsService.getReportsLookups();
        setLookups(data);
      } catch (err: any) {
        const msg = err.response?.data?.message || err.message || "Failed to load report filter lookups.";
        addToast?.('error', msg);
      } finally {
        setIsLoadingLookups(false);
      }
    };
    fetchLookups();
  }, []);

  // 2. Fetch Dashboard & Analytics Data when filters change
  useEffect(() => {
    const fetchDashboard = async () => {
      setIsLoadingDashboard(true);
      try {
        const data = await reportsService.getReportsDashboard({
          fromDate: fromDate.trim() || undefined,
          toDate: toDate.trim() || undefined,
          productId: productId !== 'all' ? Number(productId) : undefined,
          analysisTypeId: analysisTypeId !== 'all' ? Number(analysisTypeId) : undefined,
          laboratoryId: laboratoryId !== 'all' ? Number(laboratoryId) : undefined,
        });
        setDashboard(data);
      } catch (err: any) {
        const msg = err.response?.data?.message || err.message || "Failed to load analytics dashboard.";
        addToast?.('error', msg);
      } finally {
        setIsLoadingDashboard(false);
      }
    };
    fetchDashboard();
  }, [fromDate, toDate, productId, analysisTypeId, laboratoryId]);

  // 3. Fetch Archive Table Data
  const fetchArchive = async (targetPage = page) => {
    setIsLoadingArchive(true);
    try {
      const response = await reportsService.getReportArchive({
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
      setArchiveReports(response.reports);
      setPagination(response.pagination);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to load report archive records.";
      addToast?.('error', msg);
      setArchiveReports([]);
    } finally {
      setIsLoadingArchive(false);
    }
  };

  useEffect(() => {
    fetchArchive(page);
  }, [page, pageSize, search, productId, analysisTypeId, laboratoryId, status, fromDate, toDate, sortField, sortDirection]);

  // 4. Fetch Details when viewingRequestId changes
  useEffect(() => {
    if (!viewingRequestId) {
      setDetails(null);
      return;
    }

    const fetchDetails = async () => {
      setIsLoadingDetails(true);
      try {
        const data = await reportsService.getReportDetails(viewingRequestId);
        setDetails(data);
      } catch (err: any) {
        const msg = err.response?.data?.message || err.message || "Failed to load report inspection details.";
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
      console.error("[LabReportsView] Attempted to download certificate with invalid request number:", requestNumber);
      addToast?.('error', 'Cannot download certificate: Request number is missing or invalid.');
      return;
    }
    setDownloadingId(requestNumber);
    try {
      await reportsService.downloadReportCertificate(requestNumber);
      addToast?.('success', `Certificate downloaded successfully for ${requestNumber}.`);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to download Certificate of Analysis.";
      addToast?.('error', msg);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleExportProductivity = async () => {
    setIsExporting(true);
    try {
      await reportsService.exportReports({
        fromDate: fromDate.trim() || undefined,
        toDate: toDate.trim() || undefined,
        laboratoryId: laboratoryId !== 'all' ? Number(laboratoryId) : undefined,
      });
      addToast?.('success', 'Master laboratory productivity log exported successfully.');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || "Failed to export productivity log.";
      addToast?.('error', msg);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Export Action */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#191b23]">Reports & Analytics</h1>
          <p className="text-sm text-[#434655] mt-1">Review operational key performance indicators, analytical throughput trends, and laboratory compliance archives driven entirely by backend contracts.</p>
        </div>
        <button
          disabled={isExporting}
          onClick={handleExportProductivity}
          className="bg-white border border-[#c3c6d7] hover:bg-gray-50 text-[#191b23] font-bold text-xs px-4 py-2.5 rounded-lg shadow-sm transition-all flex items-center gap-1.5 cursor-pointer self-start md:self-auto disabled:opacity-50"
        >
          {isExporting ? <Loader2 className="w-4 h-4 animate-spin text-[#004ac6]" /> : <Download className="w-4 h-4 text-[#004ac6]" />}
          <span>Export Productivity Log</span>
        </button>
      </div>

      {/* Advanced Global Filter Toolbar */}
      <div className="bg-white p-5 rounded-xl border border-[#c3c6d7] shadow-sm space-y-3">
        <h2 className="text-xs font-bold text-[#191b23] uppercase tracking-wider">Analytics & Archive Filters</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <select
            value={productId}
            onChange={(e) => { setProductId(e.target.value === 'all' ? 'all' : Number(e.target.value)); setPage(1); }}
            className="px-3 py-2 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#434655] focus:outline-none"
          >
            <option value="all">All Products</option>
            {lookups.products.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <select
            value={analysisTypeId}
            onChange={(e) => { setAnalysisTypeId(e.target.value === 'all' ? 'all' : Number(e.target.value)); setPage(1); }}
            className="px-3 py-2 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#434655] focus:outline-none"
          >
            <option value="all">All Analyses</option>
            {lookups.analysisTypes.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>

          <select
            value={laboratoryId}
            onChange={(e) => { setLaboratoryId(e.target.value === 'all' ? 'all' : Number(e.target.value)); setPage(1); }}
            className="px-3 py-2 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#434655] focus:outline-none"
          >
            <option value="all">All Laboratories</option>
            {lookups.laboratories.map(l => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="px-3 py-2 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#434655] focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Completed">Completed</option>
            <option value="Rejected">Rejected</option>
          </select>

          <input
            type="date"
            value={fromDate}
            onChange={(e) => { setFromDate(e.target.value); setPage(1); }}
            className="px-3 py-2 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-medium text-[#191b23] focus:outline-none"
            placeholder="From Date"
          />

          <input
            type="date"
            value={toDate}
            onChange={(e) => { setToDate(e.target.value); setPage(1); }}
            className="px-3 py-2 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-medium text-[#191b23] focus:outline-none"
            placeholder="To Date"
          />
        </div>
      </div>

      {/* KPI Summary Cards (from Backend Dashboard DTO) */}
      {isLoadingDashboard ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="bg-white p-6 rounded-xl border border-[#c3c6d7] h-28 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#004ac6]" />
            </div>
          ))}
        </div>
      ) : dashboard && dashboard.summary ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-[#c3c6d7] shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider">Completed Analyses</span>
              <p className="text-2xl font-black text-[#191b23] mt-1">{dashboard.summary.totalCompleted}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center text-green-700">
              <CheckCircle className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-[#c3c6d7] shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider">Rejected Analyses</span>
              <p className="text-2xl font-black text-red-600 mt-1">{dashboard.summary.totalRejected}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-700">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-[#c3c6d7] shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider">Average Turnaround</span>
              <p className="text-2xl font-black text-[#004ac6] mt-1">{dashboard.summary.averageProcessingTimeHours} hrs</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-[#004ac6]">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-[#c3c6d7] shadow-sm flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider">Approval Rate</span>
              <p className="text-2xl font-black text-purple-700 mt-1">{dashboard.summary.approvalRatePercentage}%</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center text-purple-700">
              <Award className="w-6 h-6" />
            </div>
          </div>
        </div>
      ) : null}

      {/* Analytics Charts Grid (Driven Entirely by Backend Dashboard DTO) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Completed Analyses Trend */}
        <div className="bg-white p-6 rounded-xl border border-[#c3c6d7] shadow-sm lg:col-span-2">
          <h3 className="text-sm font-bold text-[#191b23] uppercase tracking-wider mb-6">Completed Analyses Trend</h3>
          {isLoadingDashboard ? (
            <div className="h-48 flex items-center justify-center text-xs text-[#737686]">Loading chart...</div>
          ) : dashboard && dashboard.completedAnalyses && dashboard.completedAnalyses.length > 0 ? (
            <div className="relative h-48 flex items-end justify-between px-4 border-b border-[#c3c6d7] pb-1">
              {dashboard.completedAnalyses.map((item, idx) => {
                const maxVal = Math.max(...dashboard.completedAnalyses.map(c => c.count), 1);
                const heightPct = (item.count / maxVal) * 85;
                return (
                  <div key={idx} className="flex flex-col items-center flex-1 group relative px-1">
                    <span className="absolute -top-7 opacity-0 group-hover:opacity-100 transition-opacity bg-black text-white text-[10px] px-1.5 py-0.5 rounded shadow whitespace-nowrap">
                      {item.count} tests
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-[36px] bg-[#004ac6]/20 hover:bg-[#004ac6] border-t border-x border-[#004ac6]/40 group-hover:border-[#004ac6] rounded-t transition-all duration-300"
                    />
                    <span className="text-[10px] text-[#737686] font-semibold mt-2 truncate w-full text-center">{item.date}</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-xs text-[#737686]">No trend data available for selected filters.</div>
          )}
        </div>

        {/* Chart 2: Product Distribution Pct */}
        <div className="bg-white p-6 rounded-xl border border-[#c3c6d7] shadow-sm flex flex-col justify-between">
          <h3 className="text-sm font-bold text-[#191b23] uppercase tracking-wider mb-4">Product Distribution Pct</h3>
          {isLoadingDashboard ? (
            <div className="h-40 flex items-center justify-center text-xs text-[#737686]">Loading distribution...</div>
          ) : dashboard && dashboard.productDistribution && dashboard.productDistribution.length > 0 ? (
            <div className="space-y-4">
              <div className="w-full h-8 flex rounded-xl overflow-hidden shadow-sm">
                {dashboard.productDistribution.map((p, idx) => {
                  const colors = ['bg-[#004ac6]', 'bg-[#2563eb]', 'bg-amber-500', 'bg-green-600', 'bg-purple-600', 'bg-rose-600'];
                  if (p.percentage === 0) return null;
                  return (
                    <div
                      key={idx}
                      style={{ width: `${p.percentage}%` }}
                      className={`${colors[idx % colors.length]} h-full transition-all hover:brightness-110 relative group cursor-pointer`}
                      title={`${p.productName}: ${p.percentage}%`}
                    />
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {dashboard.productDistribution.map((p, idx) => {
                  const colors = ['bg-[#004ac6]', 'bg-[#2563eb]', 'bg-amber-500', 'bg-green-600', 'bg-purple-600', 'bg-rose-600'];
                  return (
                    <div key={idx} className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full shrink-0 ${colors[idx % colors.length]}`} />
                      <span className="font-medium text-[#434655] truncate">{p.productName}: <span className="font-bold text-[#191b23]">{p.percentage}%</span></span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-xs text-[#737686]">No distribution data.</div>
          )}
        </div>
      </div>

      {/* Chart 3: Most Requested Analysis Types */}
      <div className="bg-white p-6 rounded-xl border border-[#c3c6d7] shadow-sm">
        <h3 className="text-sm font-bold text-[#191b23] uppercase tracking-wider mb-6">Most Requested Analysis Types</h3>
        {isLoadingDashboard ? (
          <div className="py-12 text-center text-xs text-[#737686]">Loading analysis types...</div>
        ) : dashboard && dashboard.analysisTypes && dashboard.analysisTypes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {dashboard.analysisTypes.map((item, idx) => {
              const maxVal = Math.max(...dashboard.analysisTypes.map(a => a.count), 1);
              const widthPct = (item.count / maxVal) * 100;
              return (
                <div key={idx} className="space-y-1.5 p-3 rounded-lg bg-gray-50/50 border border-[#c3c6d7]/40">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-[#191b23]">{item.analysisTypeName}</span>
                    <span className="font-mono font-bold text-[#004ac6]">{item.count} requested</span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className="h-full bg-[#004ac6] rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-xs text-[#737686]">No analysis types returned.</div>
        )}
      </div>

      {/* Laboratory Report Archive Table */}
      <div className="bg-white rounded-xl border border-[#c3c6d7] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[#c3c6d7] bg-[#f8f9fc] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-[#191b23]">Laboratory Report Archive</h2>
            <p className="text-xs text-[#737686] mt-0.5">Search and view verified quality certs and historical operational records driven by backend pagination.</p>
          </div>

          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#737686] w-3.5 h-3.5" />
            <input
              type="text"
              placeholder="Search archive..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="pl-8 pr-3 py-1.5 bg-white border border-[#c3c6d7] rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#004ac6]"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#f3f3fe] text-xs font-bold text-[#737686] uppercase border-b border-[#c3c6d7]">
                <th onClick={() => handleSort('requestId')} className="px-6 py-3.5 cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Request ID</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th onClick={() => handleSort('reportNumber')} className="px-6 py-3.5 cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Report No</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th onClick={() => handleSort('productName')} className="px-6 py-3.5 cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Product</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th onClick={() => handleSort('analysisTypeName')} className="px-6 py-3.5 cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Analysis Type</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th onClick={() => handleSort('laboratoryName')} className="px-6 py-3.5 cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Laboratory</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th onClick={() => handleSort('completedDate')} className="px-6 py-3.5 cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Completed Date</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th onClick={() => handleSort('status')} className="px-6 py-3.5 cursor-pointer hover:bg-gray-100 select-none">
                  <div className="flex items-center gap-1.5">
                    <span>Status</span>
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c3c6d7]/40 text-xs">
              {isLoadingArchive ? (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center text-xs text-[#737686]">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-5 h-5 animate-spin text-[#004ac6]" />
                      <span>Loading report archive from backend...</span>
                    </div>
                  </td>
                </tr>
              ) : archiveReports.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-16 text-center text-xs text-[#737686]">
                    No report archive records match your search criteria.
                  </td>
                </tr>
              ) : (
                archiveReports.map(item => {
                  const reqNo = item.requestNumber || item.requestId;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => setViewingRequestId(reqNo)}
                      className="hover:bg-[#ededf9]/20 transition-all cursor-pointer"
                    >
                      <td className="px-6 py-4 font-mono font-bold text-[#004ac6]">{reqNo}</td>
                      <td className="px-6 py-4 font-mono font-semibold text-gray-700">{item.reportNumber}</td>
                      <td className="px-6 py-4 font-bold text-[#191b23]">{item.productName}</td>
                      <td className="px-6 py-4 text-[#434655]">{item.analysisTypeName}</td>
                      <td className="px-6 py-4 text-[#434655]">{item.laboratoryName}</td>
                      <td className="px-6 py-4 text-[#434655]">{item.completedDate ? new Date(item.completedDate).toLocaleDateString() : '—'}</td>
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
                            <span>PDF</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-6 py-4 border-t border-[#c3c6d7] flex items-center justify-between text-xs text-[#737686] font-medium bg-[#f8f9fc]">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <span>Rows:</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                className="bg-white border border-[#c3c6d7] rounded px-1.5 py-0.5 focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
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

      {/* REPORT INSPECTION DETAILS MODAL */}
      {viewingRequestId && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#c3c6d7] max-w-3xl w-full shadow-2xl overflow-hidden text-left">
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
                  Loading report inspection details DTO from backend...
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

                      {/* Summary Grid */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-[#f8f9fc] p-4 rounded-xl border border-[#c3c6d7]/50 text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-[#737686] uppercase">Request Ref</span>
                          <p className="font-bold text-[#004ac6] font-mono mt-0.5">{detailsReqNo}</p>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-[#737686] uppercase">Report Number</span>
                          <p className="font-bold text-[#191b23] font-mono mt-0.5">{details.reportNumber}</p>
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
                      <p className="font-mono font-medium text-[#004ac6] mt-0.5">{details.processingTimeHours} hrs</p>
                    </div>
                  </div>

                  {details.laboratoryObservation && (
                    <div className="bg-amber-50/50 border border-amber-200 p-4 rounded-xl text-xs space-y-1">
                      <span className="font-bold text-amber-900 uppercase tracking-wider text-[10px]">Laboratory Observation</span>
                      <p className="text-amber-900">{details.laboratoryObservation}</p>
                    </div>
                  )}

                  {/* Parameters Table */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold text-[#191b23] uppercase tracking-wider">Parameters & Backend Data</h3>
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
                          {details.parameters && details.parameters.map((p, idx) => {
                            const paramResult = p.result !== undefined && p.result !== null ? p.result : (p.resultValue !== null && p.resultValue !== undefined ? `${p.resultValue}` : '—');
                            const paramRange = p.referenceRange || (p.minimumValue !== undefined && p.maximumValue !== undefined ? `${p.minimumValue} — ${p.maximumValue}` : '—');
                            const paramStatus = p.status || (p.isApproved ? 'Approved' : 'Rejected');
                            return (
                              <tr key={p.parameterId ?? idx} className="hover:bg-gray-50/50">
                                <td className="px-4 py-2.5 font-bold text-[#191b23]">{p.parameterName}</td>
                                <td className="px-4 py-2.5 text-center font-mono text-gray-500">{p.unit || '—'}</td>
                                <td className="px-4 py-2.5 text-center font-mono text-gray-600 bg-gray-50/50">
                                  {paramRange}
                                </td>
                                <td className="px-4 py-2.5 text-right font-mono font-bold text-[#004ac6]">
                                  {paramResult} {p.unit || ''}
                                </td>
                                <td className="px-4 py-2.5 text-center">
                                  <span className={`inline-flex px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                    String(paramStatus).toLowerCase() === 'valid' || String(paramStatus).toLowerCase() === 'approved' || String(paramStatus).toLowerCase() === 'conforms'
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}>
                                    {paramStatus}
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
                <div className="py-12 text-center text-xs text-red-600">Failed to load report details.</div>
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
                {details && (() => {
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

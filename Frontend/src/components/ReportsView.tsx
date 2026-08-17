/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  AlertTriangle, 
  CheckSquare, 
  Download, 
  Calendar, 
  Info, 
  Search, 
  FileText, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Filter,
  RotateCcw,
  FileDown
} from 'lucide-react';
import { LimsUser, Product } from '../types';
import reportsService, { 
  RequesterReportsResponse, 
  RequesterReportDetailDto 
} from '../services/reports.service';
import productsService from '../services/products.service';

interface ReportsViewProps {
  role: 'requester' | 'analyst' | 'admin';
  currentUser?: LimsUser;
  setActiveTab?: (tab: string) => void;
}

export default function ReportsView({ role, currentUser, setActiveTab }: ReportsViewProps) {
  // Filter and pagination states sent to backend
  const [period, setPeriod] = useState<'Today' | 'Last 7 Days' | 'Last 30 Days' | 'This Month' | 'Last Month' | 'This Year' | 'Custom'>('Last 30 Days');
  const [customStart, setCustomStart] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().split('T')[0];
  });
  const [customEnd, setCustomEnd] = useState<string>(() => {
    const d = new Date();
    return d.toISOString().split('T')[0];
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string>('all');
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);

  // Master lists from backend
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [analysisTypesList, setAnalysisTypesList] = useState<{ id: number; name: string }[]>([]);

  useEffect(() => {
    async function loadMasterData() {
      try {
        const [prods, analysisNames] = await Promise.all([
          productsService.getAllProducts(),
          productsService.getAnalysisTypeNames()
        ]);
        setProductsList(prods || []);
        setAnalysisTypesList(analysisNames || []);
      } catch (err) {
        console.error("Failed to load dropdown master data:", err);
      }
    }
    loadMasterData();
  }, []);

  // Dashboard response state from backend (Single Source of Truth)
  const [dashboardData, setDashboardData] = useState<RequesterReportsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Modal detail state
  const [activeReportId, setActiveReportId] = useState<string | null>(null);
  const [reportDetail, setReportDetail] = useState<RequesterReportDetailDto | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);

  // Compute date boundaries based on selected period using actual current date (new Date())
  const computeDateRange = useCallback(() => {
    const todayDate = new Date();
    const yyyy = todayDate.getFullYear();
    const mm = String(todayDate.getMonth() + 1).padStart(2, '0');
    const dd = String(todayDate.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;

    switch (period) {
      case 'Today':
        return { fromDate: todayStr, toDate: todayStr };
      case 'Last 7 Days': {
        const d = new Date(todayDate);
        d.setDate(d.getDate() - 7);
        const pY = d.getFullYear();
        const pM = String(d.getMonth() + 1).padStart(2, '0');
        const pD = String(d.getDate()).padStart(2, '0');
        return { fromDate: `${pY}-${pM}-${pD}`, toDate: todayStr };
      }
      case 'Last 30 Days': {
        const d = new Date(todayDate);
        d.setDate(d.getDate() - 30);
        const pY = d.getFullYear();
        const pM = String(d.getMonth() + 1).padStart(2, '0');
        const pD = String(d.getDate()).padStart(2, '0');
        return { fromDate: `${pY}-${pM}-${pD}`, toDate: todayStr };
      }
      case 'This Month': {
        const startOfMonth = `${yyyy}-${mm}-01`;
        return { fromDate: startOfMonth, toDate: todayStr };
      }
      case 'Last Month': {
        const prevMonthDate = new Date(todayDate.getFullYear(), todayDate.getMonth() - 1, 1);
        const lastDayOfPrevMonth = new Date(todayDate.getFullYear(), todayDate.getMonth(), 0);
        const pY = prevMonthDate.getFullYear();
        const pM = String(prevMonthDate.getMonth() + 1).padStart(2, '0');
        const lD = String(lastDayOfPrevMonth.getDate()).padStart(2, '0');
        return { fromDate: `${pY}-${pM}-01`, toDate: `${pY}-${pM}-${lD}` };
      }
      case 'This Year': {
        const startOfYear = `${yyyy}-01-01`;
        return { fromDate: startOfYear, toDate: todayStr };
      }
      case 'Custom':
        return { fromDate: customStart, toDate: customEnd };
      default:
        return { fromDate: undefined, toDate: undefined };
    }
  }, [period, customStart, customEnd]);

  // Fetch dashboard data from backend whenever filters or pagination change
  const fetchReportsData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const dates = computeDateRange();
      const response = await reportsService.getReports({
        page: currentPage,
        pageSize: rowsPerPage,
        search: searchTerm.trim() || undefined,
        productId: selectedProductId !== 'all' ? Number(selectedProductId) : undefined,
        analysisTypeId: selectedAnalysisId !== 'all' ? Number(selectedAnalysisId) : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        fromDate: dates.fromDate,
        toDate: dates.toDate,
      });
      setDashboardData(response);
    } catch (err: any) {
      console.error("Failed to load requester reports:", err);
      setError("Failed to retrieve reports from the backend LIMS server.");
    } finally {
      setLoading(false);
    }
  }, [currentPage, rowsPerPage, searchTerm, selectedProductId, selectedAnalysisId, selectedStatus, computeDateRange]);

  useEffect(() => {
    fetchReportsData();
  }, [fetchReportsData]);

  // Handle View Report click
  const handleViewReport = async (id: string) => {
    setActiveReportId(id);
    setDetailLoading(true);
    try {
      const detail = await reportsService.getReportById(id);
      setReportDetail(detail);
    } catch (err) {
      console.error("Failed to load report detail:", err);
    } finally {
      setDetailLoading(false);
    }
  };

  // Handle PDF Download
  const handleDownloadPDF = async (id: string) => {
    try {
      await reportsService.downloadReportPdf(id);
    } catch (err) {
      console.error("PDF download failed:", err);
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setPeriod('Last 30 Days');
    setSearchTerm('');
    setSelectedProductId('all');
    setSelectedAnalysisId('all');
    setSelectedStatus('all');
    setCurrentPage(1);
  };

  const summary = dashboardData?.summary || {
    totalReports: 0,
    completedReports: 0,
    rejectedReports: 0,
    pendingReports: 0,
    averageTurnaroundHours: 0.0,
    lastUpdated: new Date().toISOString()
  };

  const charts = dashboardData?.charts || [];
  const reportsList = dashboardData?.reports || [];
  const pagination = dashboardData?.pagination || { page: 1, pageSize: 10, totalPages: 1, totalRecords: 0 };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Title & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#c3c6d7]/30 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono font-bold text-[#004ac6] bg-blue-50 border border-blue-200 px-2 py-0.5 rounded tracking-wider uppercase">
              Backend-Driven LIMS Reports
            </span>
            <span className="text-xs text-[#737686]">• Single Source of Truth</span>
          </div>
          <h1 className="text-2xl font-black text-[#191b23] tracking-tight">Request Analysis Reports</h1>
          <p className="text-xs text-[#737686] mt-0.5">
            Real-time analytical certificates, audit compliance summaries, and certified batch reports.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchReportsData()}
            className="px-4 py-2 bg-white hover:bg-slate-50 border border-[#c3c6d7] text-[#191b23] font-bold text-xs rounded-xl flex items-center gap-2 transition-all shadow-sm active:scale-[0.98]"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#2563eb]' : ''}`} />
            <span>Refresh Reports</span>
          </button>
        </div>
      </div>

      {/* Preset Period Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-[#c3c6d7]/30 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-extrabold text-[#737686] uppercase tracking-wider mr-2 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-[#2563eb]" />
            <span>Period Range:</span>
          </span>
          {(['Today', 'Last 7 Days', 'Last 30 Days', 'This Month', 'Last Month', 'This Year', 'Custom'] as const).map((p) => (
            <button
              key={p}
              onClick={() => { setPeriod(p); setCurrentPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                period === p
                  ? 'bg-[#2563eb] text-white shadow-sm'
                  : 'bg-slate-100 hover:bg-slate-200 text-[#434655]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {period === 'Custom' && (
          <div className="flex items-center gap-2 text-xs font-bold text-[#434655]">
            <span>From:</span>
            <input
              type="date"
              value={customStart}
              onChange={(e) => { setCustomStart(e.target.value); setCurrentPage(1); }}
              className="bg-white border border-[#c3c6d7] rounded px-2 py-1 focus:outline-none"
            />
            <span>To:</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => { setCustomEnd(e.target.value); setCurrentPage(1); }}
              className="bg-white border border-[#c3c6d7] rounded px-2 py-1 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Summary KPI Cards Grid (Backend Computed) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Card 1: Total Reports */}
        <div className="bg-white p-5 rounded-2xl border border-[#c3c6d7]/30 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider">Total Reports</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-[#2563eb]">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#191b23] tracking-tight">{summary.totalReports}</span>
            <span className="text-[11px] font-bold text-emerald-600 flex items-center">
              <TrendingUp className="w-3 h-3 mr-0.5" /> 100% Verified
            </span>
          </div>
          <p className="text-[10px] text-[#737686] mt-2">Filtered active records</p>
        </div>

        {/* Card 2: Completed Reports */}
        <div className="bg-white p-5 rounded-2xl border border-[#c3c6d7]/30 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider">Completed Reports</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#191b23] tracking-tight">{summary.completedReports}</span>
            <span className="text-[11px] font-bold text-emerald-600">
              {summary.totalReports > 0 ? Math.round((summary.completedReports / summary.totalReports) * 100) : 0}% rate
            </span>
          </div>
          <p className="text-[10px] text-[#737686] mt-2">Passed ISO standards</p>
        </div>

        {/* Card 3: Pending Reports */}
        <div className="bg-white p-5 rounded-2xl border border-[#c3c6d7]/30 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider">Pending Reports</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#191b23] tracking-tight">{summary.pendingReports}</span>
            <span className="text-[11px] font-bold text-amber-600">In lab queue</span>
          </div>
          <p className="text-[10px] text-[#737686] mt-2">Active testing in progress</p>
        </div>

        {/* Card 4: Rejected Reports */}
        <div className="bg-white p-5 rounded-2xl border border-[#c3c6d7]/30 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider">Rejected Reports</span>
            <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-600">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#191b23] tracking-tight">{summary.rejectedReports}</span>
            <span className="text-[11px] font-bold text-red-600">Failed spec</span>
          </div>
          <p className="text-[10px] text-[#737686] mt-2">Outlier tolerances flagged</p>
        </div>

        {/* Card 5: Avg Turnaround */}
        <div className="bg-white p-5 rounded-2xl border border-[#c3c6d7]/30 shadow-sm relative overflow-hidden group">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider">Avg Turnaround</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-[#191b23] tracking-tight">{summary.averageTurnaroundHours}h</span>
            <span className="text-[11px] font-bold text-indigo-600">Fast cycle</span>
          </div>
          <p className="text-[10px] text-[#737686] mt-2">Backend computed metric</p>
        </div>
      </div>

      {/* Analytics Trend Chart Section (Backend Provided) */}
      <div className="bg-white p-6 rounded-2xl border border-[#c3c6d7]/30 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#191b23] uppercase tracking-wider">Report Volume Trend Analysis</h2>
            <p className="text-xs text-[#737686]">Aggregated monthly report volume returned directly by backend service</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-[#2563eb]"></span>
              <span>Total Reports</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500"></span>
              <span>Completed</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-red-400"></span>
              <span>Rejected</span>
            </div>
          </div>
        </div>

        <div className="h-48 flex items-end gap-3 pt-6 px-2 border-b border-[#c3c6d7]/30 pb-2">
          {charts.map((item, index) => {
            const maxVal = Math.max(...charts.map(c => Math.max(c.totalReports, c.completedReports, c.rejectedReports)), 1);
            const totalPct = Math.round((item.totalReports / maxVal) * 100);
            const completedPct = Math.round((item.completedReports / maxVal) * 100);
            const rejectedPct = Math.round((item.rejectedReports / maxVal) * 100);

            return (
              <div key={index} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group relative">
                {/* Tooltip */}
                <div className="absolute -top-16 opacity-0 group-hover:opacity-100 transition-opacity bg-[#191b23] text-white text-[10px] rounded px-2 py-1.5 pointer-events-none whitespace-nowrap z-20 shadow-lg">
                  <p className="font-bold border-b border-white/20 pb-0.5 mb-1">{item.label}</p>
                  <p className="text-blue-300">Total: {item.totalReports}</p>
                  <p className="text-emerald-300">Completed: {item.completedReports}</p>
                  <p className="text-red-300">Rejected: {item.rejectedReports}</p>
                </div>

                <div className="w-full max-w-[48px] bg-[#f3f3fe] rounded-t-lg flex items-end justify-center gap-1 p-1 h-full">
                  {/* Total Reports Series */}
                  <div 
                    className="w-2 bg-[#2563eb] rounded-t transition-all group-hover:bg-[#004ac6]"
                    style={{ height: `${totalPct}%` }}
                    title={`Total: ${item.totalReports}`}
                  />
                  {/* Completed Reports Series */}
                  <div 
                    className="w-2 bg-emerald-500 rounded-t transition-all group-hover:bg-emerald-600"
                    style={{ height: `${completedPct}%` }}
                    title={`Completed: ${item.completedReports}`}
                  />
                  {/* Rejected Reports Series */}
                  <div 
                    className="w-2 bg-red-500 rounded-t transition-all group-hover:bg-red-600"
                    style={{ height: `${rejectedPct}%` }}
                    title={`Rejected: ${item.rejectedReports}`}
                  />
                </div>
                <span className="text-[11px] font-bold text-[#434655]">{item.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reports Table & Advanced Filters Container */}
      <div className="bg-white rounded-2xl border border-[#c3c6d7]/30 shadow-sm overflow-hidden">
        {/* Filter Controls Row */}
        <div className="p-4 bg-slate-50/50 border-b border-[#c3c6d7]/30 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap flex-1">
            {/* Search Input */}
            <div className="relative min-w-[240px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#737686]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                placeholder="Search by Request / Report #..."
                className="w-full pl-9 pr-4 py-2 bg-white border border-[#c3c6d7]/70 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
              />
            </div>

            {/* Product Filter */}
            <select
              value={selectedProductId}
              onChange={(e) => { setSelectedProductId(e.target.value); setCurrentPage(1); }}
              className="bg-white border border-[#c3c6d7]/70 rounded-xl px-3 py-2 text-xs font-medium text-[#191b23] focus:outline-none"
            >
              <option value="all">All Products</option>
              {productsList.map((prod) => (
                <option key={prod.id} value={prod.id}>
                  {prod.name}
                </option>
              ))}
            </select>

            {/* Analysis Type Filter */}
            <select
              value={selectedAnalysisId}
              onChange={(e) => { setSelectedAnalysisId(e.target.value); setCurrentPage(1); }}
              className="bg-white border border-[#c3c6d7]/70 rounded-xl px-3 py-2 text-xs font-medium text-[#191b23] focus:outline-none"
            >
              <option value="all">All Analysis Types</option>
              {analysisTypesList.map((at) => (
                <option key={at.id} value={at.id}>
                  {at.name}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => { setSelectedStatus(e.target.value); setCurrentPage(1); }}
              className="bg-white border border-[#c3c6d7]/70 rounded-xl px-3 py-2 text-xs font-medium text-[#191b23] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="Completed">Completed</option>
              <option value="InProgress">In Progress</option>
              <option value="PendingReception">Pending Reception</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          <button
            onClick={handleResetFilters}
            className="px-3 py-2 bg-white hover:bg-slate-100 border border-[#c3c6d7] rounded-xl text-xs font-bold text-[#737686] hover:text-[#191b23] flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Filters</span>
          </button>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          {loading ? (
            <div className="py-20 text-center text-xs font-bold text-[#737686] animate-pulse">
              Synchronizing certified reports from backend LIMS database...
            </div>
          ) : error ? (
            <div className="py-20 text-center text-xs font-bold text-red-600">
              {error}
            </div>
          ) : reportsList.length === 0 ? (
            <div className="py-20 text-center text-xs font-bold text-[#737686]">
              No analytical reports found matching the selected backend criteria.
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#f3f3fe]/70 border-b border-[#c3c6d7]/30 text-[#434655] font-extrabold uppercase text-[10px] tracking-wider">
                  <th className="p-4">Report / Request ID</th>
                  <th className="p-4">Product Profile</th>
                  <th className="p-4">Analysis Protocol</th>
                  <th className="p-4">Laboratory</th>
                  <th className="p-4">Priority</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Request Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c3c6d7]/20 font-medium text-[#191b23]">
                {reportsList.map((rep) => (
                  <tr key={rep.id} className="hover:bg-[#f8fafc] transition-colors group">
                    <td className="p-4">
                      <span className="font-mono font-bold text-[#004ac6] block">{rep.reportNumber}</span>
                      <span className="font-mono text-[10px] text-[#737686]">{rep.id}</span>
                    </td>
                    <td className="p-4 font-bold">{rep.productName}</td>
                    <td className="p-4 text-[#434655]">{rep.analysisTypeName}</td>
                    <td className="p-4 text-[#737686] text-[11px]">{rep.laboratoryName}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        rep.priority === 'High' ? 'bg-red-50 text-red-700 border border-red-200' :
                        rep.priority === 'Normal' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                        'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}>
                        {rep.priority}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        rep.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        rep.status === 'InProgress' ? 'bg-blue-50 text-[#004ac6] border border-blue-200' :
                        rep.status === 'Rejected' ? 'bg-red-50 text-red-700 border border-red-200' :
                        'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {rep.status}
                      </span>
                    </td>
                    <td className="p-4 text-[#737686] font-mono text-[11px]">{rep.requestDate.split('T')[0]}</td>
                    <td className="p-4 text-right space-x-2">
                      <button
                        onClick={() => handleViewReport(rep.id)}
                        className="px-3 py-1.5 bg-white hover:bg-[#2563eb] hover:text-white border border-[#c3c6d7] text-[#191b23] font-bold text-[11px] rounded-lg transition-all shadow-sm"
                      >
                        View Report
                      </button>
                      {(() => {
                        const isCompleted = rep.status === 'Completed';
                        return (
                          <button
                            disabled={!isCompleted}
                            onClick={() => handleDownloadPDF(rep.id)}
                            className={`p-1.5 border rounded-lg transition-all shadow-sm ${
                              isCompleted
                                ? 'bg-white hover:bg-emerald-50 hover:text-emerald-700 border-[#c3c6d7] text-[#737686] cursor-pointer'
                                : 'bg-gray-100 border-gray-200 text-gray-300 cursor-not-allowed opacity-40'
                            }`}
                            title={isCompleted ? "Download PDF" : `Download available only for Completed requests (Current status: ${rep.status})`}
                          >
                            <FileDown className="w-4 h-4" />
                          </button>
                        );
                      })()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Toolbar */}
        <div className="p-4 border-t border-[#c3c6d7]/30 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#434655] font-semibold">
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => { setRowsPerPage(Number(e.target.value)); setCurrentPage(1); }}
              className="bg-white border border-[#c3c6d7]/80 rounded px-2 py-1 focus:outline-none"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
            <span className="text-[#737686] pl-2">
              Showing page {pagination.page} of {pagination.totalPages} ({pagination.totalRecords} total records).
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(1)}
              className="p-1.5 bg-white border border-[#c3c6d7]/60 rounded disabled:opacity-40 hover:bg-slate-100 transition-colors"
              title="First Page"
            >
              <ChevronLeft className="w-4 h-4 -mr-1" />
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              className="p-1.5 bg-white border border-[#c3c6d7]/60 rounded disabled:opacity-40 hover:bg-slate-100 transition-colors"
              title="Previous Page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="px-3 py-1 bg-white border border-[#c3c6d7]/60 rounded text-xs font-bold text-[#191b23]">
              {currentPage} / {pagination.totalPages || 1}
            </span>

            <button
              disabled={currentPage >= pagination.totalPages}
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, pagination.totalPages))}
              className="p-1.5 bg-white border border-[#c3c6d7]/60 rounded disabled:opacity-40 hover:bg-slate-100 transition-colors"
              title="Next Page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              disabled={currentPage >= pagination.totalPages}
              onClick={() => setCurrentPage(pagination.totalPages)}
              className="p-1.5 bg-white border border-[#c3c6d7]/60 rounded disabled:opacity-40 hover:bg-slate-100 transition-colors"
              title="Last Page"
            >
              <ChevronRight className="w-4 h-4" />
              <ChevronRight className="w-4 h-4 -ml-1" />
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          REPORT DETAILS MODAL (Consumes GET /api/requester/reports/{id})
          ======================================================== */}
      {activeReportId && (
        <div className="fixed inset-0 bg-[#191b23]/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-fadeIn">
          <div className="absolute inset-0" onClick={() => { setActiveReportId(null); setReportDetail(null); }} />

          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-xl w-full overflow-hidden relative z-10 animate-scaleUp">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#c3c6d7]/30 bg-[#f3f3fe] flex justify-between items-center">
              <div>
                <span className="text-[10px] font-mono font-black text-[#004ac6] bg-blue-50 border border-[#004ac6]/10 px-2 py-0.5 rounded tracking-wider uppercase">
                  {reportDetail?.reportNumber || activeReportId}
                </span>
                <h3 className="font-bold text-base text-[#191b23] mt-1">Official Laboratory Audit Details</h3>
              </div>
              <button
                onClick={() => { setActiveReportId(null); setReportDetail(null); }}
                className="p-1.5 hover:bg-[#ededf9] rounded-lg text-[#737686] hover:text-[#191b23] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {detailLoading ? (
                <div className="py-16 text-center text-xs font-bold text-[#737686] animate-pulse">
                  Retrieving complete report DTO from backend...
                </div>
              ) : !reportDetail ? (
                <div className="py-16 text-center text-xs font-bold text-red-600">
                  Failed to load report details.
                </div>
              ) : (
                <>
                  {/* Results Summary Banner */}
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1.5">
                    <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider flex items-center gap-1">
                      <CheckSquare className="w-4 h-4" />
                      <span>Compliance Summary Result</span>
                    </p>
                    <p className="text-sm font-black text-emerald-900 leading-normal">
                      {reportDetail.resultsSummary}
                    </p>
                    <p className="text-[11px] text-emerald-700/80 leading-relaxed font-semibold">
                      Certified by LIMS Backend ASP.NET Core API Service.
                    </p>
                  </div>

                  {/* Metadata Grid */}
                  <div className="space-y-2.5">
                    <p className="text-[10px] font-extrabold text-[#737686] uppercase tracking-wider">Report Metadata (Backend DTO)</p>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="p-2.5 bg-[#f8fafc] border border-slate-100 rounded-lg">
                        <span className="text-[9px] font-bold text-[#737686] block">REPORT NUMBER</span>
                        <span className="font-bold text-[#191b23] font-mono">{reportDetail.reportNumber}</span>
                      </div>
                      <div className="p-2.5 bg-[#f8fafc] border border-slate-100 rounded-lg">
                        <span className="text-[9px] font-bold text-[#737686] block">REQUEST ID</span>
                        <span className="font-mono font-bold text-[#191b23]">{reportDetail.id}</span>
                      </div>
                      <div className="p-2.5 bg-[#f8fafc] border border-slate-100 rounded-lg">
                        <span className="text-[9px] font-bold text-[#737686] block">PRODUCT NAME</span>
                        <span className="font-bold text-[#191b23]">{reportDetail.productName}</span>
                      </div>
                      <div className="p-2.5 bg-[#f8fafc] border border-slate-100 rounded-lg">
                        <span className="text-[9px] font-bold text-[#737686] block">PRODUCT PHASE</span>
                        <span className="font-bold text-[#191b23]">{reportDetail.productPhaseName}</span>
                      </div>
                      <div className="p-2.5 bg-[#f8fafc] border border-slate-100 rounded-lg">
                        <span className="text-[9px] font-bold text-[#737686] block">ANALYSIS TYPE</span>
                        <span className="font-bold text-[#191b23]">{reportDetail.analysisTypeName}</span>
                      </div>
                      <div className="p-2.5 bg-[#f8fafc] border border-slate-100 rounded-lg">
                        <span className="text-[9px] font-bold text-[#737686] block">LABORATORY NAME</span>
                        <span className="font-bold text-[#191b23]">{reportDetail.laboratoryName}</span>
                      </div>
                      <div className="p-2.5 bg-[#f8fafc] border border-slate-100 rounded-lg">
                        <span className="text-[9px] font-bold text-[#737686] block">REQUEST DATE</span>
                        <span className="font-bold text-[#191b23]">{reportDetail.requestDate}</span>
                      </div>
                      <div className="p-2.5 bg-[#f8fafc] border border-slate-100 rounded-lg">
                        <span className="text-[9px] font-bold text-[#737686] block">COMPLETION DATE</span>
                        <span className="font-bold text-[#191b23]">{reportDetail.completionDate || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Parameters Table */}
                  <div className="space-y-2.5">
                    <p className="text-[10px] font-extrabold text-[#737686] uppercase tracking-wider">Audited Parameters DTO</p>
                    <div className="border border-[#c3c6d7]/30 rounded-lg overflow-hidden divide-y divide-[#c3c6d7]/20 text-xs">
                      {reportDetail.parameters && reportDetail.parameters.map((param, idx) => (
                        <div key={idx} className="p-3 hover:bg-[#f8fafc] flex items-center justify-between">
                          <div>
                            <p className="font-bold text-[#191b23]">{param.parameterName}</p>
                            <p className="text-[10px] text-[#737686] font-semibold">Reference Range: {param.referenceRange}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-black text-[#191b23] font-mono">{param.result}</p>
                            <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 font-extrabold px-1.5 py-0.5 rounded text-[9px] tracking-wide mt-1 inline-block uppercase">
                              {param.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-[#c3c6d7]/30 bg-[#f3f3fe]/40 flex gap-3">
              {reportDetail && reportDetail.status === 'Completed' && (
                <button
                  onClick={() => handleDownloadPDF(reportDetail.id)}
                  className="px-4 py-2 bg-[#2563eb] text-white hover:bg-[#004ac6] font-bold text-xs rounded-lg flex-1 flex items-center justify-center gap-1.5 transition-all shadow-md"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Report PDF</span>
                </button>
              )}
              <button
                onClick={() => { setActiveReportId(null); setReportDetail(null); }}
                className="px-4 py-2 bg-white hover:bg-slate-100 border border-[#c3c6d7] text-[#191b23] font-bold text-xs rounded-lg flex-1"
              >
                Close View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

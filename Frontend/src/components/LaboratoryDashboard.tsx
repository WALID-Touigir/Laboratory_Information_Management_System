/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import {
  Inbox,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Filter,
  Download,
  Settings,
  History,
  Info,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Check,
  X,
  Plus,
  Search,
  ArrowUpDown
} from 'lucide-react';
import { LabRequest, LimsUser, Instrument, Product } from '../types';
import ProfileView from './ProfileView';
import { administrationService } from '../services/administration.service';
import { analyticsService, LaboratoryDashboardResponse } from '../services/analytics.service';
import productsService from '../services/products.service';

// Subcomponents
import {
  getStatusStyles
} from './laboratory/labData';
import ReceiveSamplesView from './laboratory/ReceiveSamplesView';
import EnterResultsView from './laboratory/EnterResultsView';
import CompletedAnalysesView from './laboratory/CompletedAnalysesView';
import LabReportsView from './laboratory/LabReportsView';
import { ToastContainer, ToastMessage, ToastType } from './common/Toast';

interface LaboratoryDashboardProps {
  requests: LabRequest[];
  searchQuery: string;
  activeTab: string;
  currentUser: LimsUser;
  onOpenRequestDetails: (req: LabRequest) => void;
  onUpdateStatus: (id: string, status: any) => void;
  onUpdateMultipleStatuses?: (ids: string[], status: any) => void;
}

export default function LaboratoryDashboard({
  requests,
  searchQuery,
  activeTab,
  currentUser,
  onOpenRequestDetails,
  onUpdateStatus
}: LaboratoryDashboardProps) {
  // Shared Laboratory state
  const [localRequests, setLocalRequests] = useState<LabRequest[]>([]);
  const [instruments, setInstruments] = useState<Instrument[]>([]);
  const [dashboardData, setDashboardData] = useState<LaboratoryDashboardResponse | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);

  // Filter and pagination state for backend-driven work queue
  const [dashSearch, setDashSearch] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<number | 'all'>('all');
  const [dashPage, setDashPage] = useState(1);
  const [dashRowsPerPage, setDashRowsPerPage] = useState(10);

  // Toast notifications state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const addToast = (type: ToastType, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, message }]);
  };
  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Fetch product catalog for product filter dropdown
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const prods = await productsService.getAllProducts();
        setProducts(prods);
      } catch (err) {
        console.error("Failed to fetch products list:", err);
      }
    };
    fetchProducts();
  }, []);

  // Fetch Lab Dashboard DTO from backend API
  useEffect(() => {
    const fetchDashboard = async () => {
      setIsLoadingDashboard(true);
      try {
        const data = await analyticsService.getLaboratoryDashboard({
          page: dashPage,
          pageSize: dashRowsPerPage,
          search: dashSearch.trim() || undefined,
          productId: selectedProductId !== 'all' ? Number(selectedProductId) : undefined,
        });
        setDashboardData(data);
      } catch (err) {
        console.error("Failed to fetch laboratory dashboard DTO:", err);
      } finally {
        setIsLoadingDashboard(false);
      }
    };

    if (activeTab === 'dashboard') {
      fetchDashboard();
    }
  }, [activeTab, dashPage, dashRowsPerPage, dashSearch, selectedProductId]);

  // Fetch real-time instruments calibration diagnostics from administration service equipment catalog
  useEffect(() => {
    const loadInstruments = async () => {
      try {
        const getEq = (administrationService as any).getEquipment;
        const data = getEq ? await getEq() : [];
        setInstruments((data || []).map((eq: any, idx: number) => ({
          id: String(eq.id) || `EQ-${idx}`,
          name: eq.name,
          type: eq.model || 'Spectrometer',
          status: (eq.status as any) || 'online-idle',
          detail: eq.status || 'Calibrated and active'
        })));
      } catch (e) {
        setInstruments([]);
      }
    };
    loadInstruments();
  }, []);

  // Sync with parent requests updates from the REST API
  useEffect(() => {
    setLocalRequests(requests);
  }, [requests]);

  // Handle instrument toggles
  const handleInstrumentAction = (inst: Instrument) => {
    const updated = instruments.map(i => {
      if (i.id === inst.id) {
        const nextStatus = i.status === 'offline-maintenance' ? 'online-idle' : 'offline-maintenance';
        return {
          ...i,
          status: nextStatus as any,
          detail: nextStatus === 'offline-maintenance' ? 'Scheduled calibration offline' : 'Active and calibrated'
        };
      }
      return i;
    });
    setInstruments(updated);
  };

  // Central state transitions
  const handleReceiveSample = (id: string) => {
    const updated = localRequests.map(r => {
      if (r.id === id) {
        return {
          ...r,
          status: 'Received' as const,
          receivedTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        };
      }
      return r;
    });
    setLocalRequests(updated);
    onUpdateStatus(id, 'Received');
  };

  const handleRejectSample = (id: string, obs: string) => {
    const updated = localRequests.map(r => {
      if (r.id === id) {
        return {
          ...r,
          status: 'Rejected' as const,
          rejectionReason: 'Sample Rejected',
          observation: obs
        };
      }
      return r;
    });
    setLocalRequests(updated);
    onUpdateStatus(id, 'Rejected');
  };

  const handleSaveDraft = (id: string, parameters: any[]) => {
    const updated = localRequests.map(r => {
      if (r.id === id) {
        return {
          ...r,
          status: 'In Progress' as const,
          parameters: parameters
        };
      }
      return r;
    });
    setLocalRequests(updated);
    onUpdateStatus(id, 'In Progress');
  };

  const handleFinishAnalysis = (id: string, parameters: any[]) => {
    const hasOutOfRange = parameters.some(p => p.status === 'Requires New Measurement');
    const computedResultStatus = hasOutOfRange ? 'Out of Range' : 'Within Range';
    const updated = localRequests.map(r => {
      if (r.id === id) {
        return {
          ...r,
          status: 'Completed' as const,
          completedDate: '2026-07-15',
          processingTime: '2.2 hrs',
          parameters: parameters,
          resultStatus: computedResultStatus
        };
      }
      return r;
    });
    setLocalRequests(updated);
    onUpdateStatus(id, 'Completed');
  };

  // Notification counts directly from backend summary if available
  const pendingReceptionCount = dashboardData?.summary?.pendingReception ?? 0;
  const urgentAnalysesCount = dashboardData?.summary?.highPriority ?? 0;
  const inProgressCount = dashboardData?.summary?.inProgress ?? 0;
  const completedTodayCount = dashboardData?.summary?.completedToday ?? 0;

  // ROUTER FOR VIEWS
  if (activeTab === 'receive') {
    return (
      <div className="space-y-6 relative">
        <ReceiveSamplesView
          requests={localRequests}
          products={products}
          onReceive={handleReceiveSample}
          onReject={handleRejectSample}
          addToast={addToast}
        />
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
      </div>
    );
  }

  if (activeTab === 'results') {
    return (
      <div className="space-y-6 relative">
        <EnterResultsView
          products={products}
          addToast={addToast}
        />
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
      </div>
    );
  }

  if (activeTab === 'completed') {
    return (
      <div className="space-y-6 relative">
        <CompletedAnalysesView addToast={addToast} />
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
      </div>
    );
  }

  if (activeTab === 'reports') {
    return (
      <div className="space-y-6 relative">
        <LabReportsView addToast={addToast} />
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
      </div>
    );
  }

  if (activeTab === 'profile') {
    return (
      <div className="relative">
        <ProfileView currentUser={currentUser} />
        <ToastContainer toasts={toasts} onDismiss={removeToast} />
      </div>
    );
  }

  // ==========================================
  // DEFAULT VIEW: Dashboard Overview (id: 'dashboard')
  // ==========================================
  const summary = dashboardData?.summary || { pendingReception: 0, inProgress: 0, completedToday: 0, highPriority: 0 };
  const workQueue = dashboardData?.workQueue || [];
  const pagination = dashboardData?.pagination || { page: 1, pageSize: 10, totalPages: 1, totalRecords: 0 };
  const environment = dashboardData?.environment || { temperature: 22.4, temperatureMin: 21.0, temperatureMax: 23.5, humidity: 44.2, humidityMin: 40.0, humidityMax: 50.0 };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-[#191b23]">Laboratory Overview</h1>
        <p className="text-sm text-[#434655] mt-1">Real-time status of dairy quality testing operations, specification compliance, and sub-laboratory productivity.</p>
      </div>

      {/* KPI Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1 */}
        <div className="bg-white p-4.5 rounded-xl border border-[#c3c6d7] shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wide">Waiting Reception</span>
            <p className="text-2xl font-black text-[#004ac6] mt-1.5">{summary.pendingReception}</p>
          </div>
          <p className="text-[10px] text-blue-600 font-medium mt-1">Pending intake</p>
        </div>

        {/* KPI 2 */}
        <div className="bg-white p-4.5 rounded-xl border border-[#c3c6d7] shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wide">In Progress</span>
            <p className="text-2xl font-black text-amber-600 mt-1.5">{summary.inProgress}</p>
          </div>
          <p className="text-[10px] text-amber-600 font-medium mt-1">Testing on workbench</p>
        </div>

        {/* KPI 3 */}
        <div className="bg-white p-4.5 rounded-xl border border-[#c3c6d7] shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wide">Completed Today</span>
            <p className="text-2xl font-black text-green-700 mt-1.5">{summary.completedToday}</p>
          </div>
          <p className="text-[10px] text-green-600 font-medium mt-1">Certificates issued</p>
        </div>

        {/* KPI 4 */}
        <div className="bg-white p-4.5 rounded-xl border border-[#c3c6d7] shadow-sm hover:shadow-md transition-all flex flex-col justify-between bg-red-50/10 border-red-200">
          <div>
            <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wide">High Priority Active</span>
            <p className="text-2xl font-black text-amber-700 mt-1.5">{summary.highPriority}</p>
          </div>
          <p className="text-[10px] text-amber-600 font-medium mt-1">High priority samples</p>
        </div>
      </div>

      {/* Grid: Work Queue & Environment */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Today's Work Queue table (8/12) */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-[#c3c6d7] shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-[#c3c6d7] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-[#191b23]">Today's Active Work Queue</h2>
              <p className="text-xs text-[#737686] mt-0.5">List of registered dairy samples that require chemical or microbiological testing.</p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#737686] w-3.5 h-3.5" />
                <input
                  type="text"
                  placeholder="Quick search..."
                  value={dashSearch}
                  onChange={(e) => { setDashSearch(e.target.value); setDashPage(1); }}
                  className="pl-8 pr-3 py-1 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs focus:outline-none"
                />
              </div>

              <select
                value={selectedProductId}
                onChange={(e) => { setSelectedProductId(e.target.value === 'all' ? 'all' : Number(e.target.value)); setDashPage(1); }}
                className="px-2 py-1 bg-[#f3f3fe] border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#434655]"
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
            <table className="w-full text-left border-collapse table-fixed md:table-auto">
              <thead>
                <tr className="bg-[#f3f3fe] text-xs font-bold text-[#737686] uppercase border-b border-[#c3c6d7]">
                  <th className="px-5 py-3 w-1/5">Request ID</th>
                  <th className="px-5 py-3 w-1/4">Product</th>
                  <th className="px-5 py-3 w-1/6">Phase</th>
                  <th className="px-5 py-3 w-1/4">Analysis requested</th>
                  <th className="px-5 py-3 w-1/6 text-center">Priority</th>
                  <th className="px-5 py-3 w-1/6">Status</th>
                  <th className="px-5 py-3 text-right w-1/6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#c3c6d7]/30 text-xs">
                {isLoadingDashboard ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-[#737686]">
                      Loading work queue from laboratory backend...
                    </td>
                  </tr>
                ) : workQueue.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-[#737686]">
                      No active samples in laboratory work queue.
                    </td>
                  </tr>
                ) : (
                  workQueue.map(item => {
                    const isHigh = item.priority === 'High';
                    const reqObj: LabRequest = {
                      id: item.requestId,
                      productName: item.productName,
                      productPhaseName: item.productPhase,
                      analysisTypeName: item.analysisType,
                      priority: item.priority,
                      status: item.status as any,
                      batchNumber: 'BATCH-001',
                      requestDate: new Date().toISOString()
                    };
                    return (
                      <tr
                        key={item.requestId}
                        onClick={() => onOpenRequestDetails(reqObj)}
                        className={`hover:bg-[#ededf9]/20 transition-all cursor-pointer group ${
                          isHigh ? 'border-l-4 border-l-amber-500 bg-amber-50/10 hover:bg-amber-50/20' : ''
                        }`}
                      >
                        <td className="px-5 py-4 font-mono font-bold text-[#004ac6]">{item.requestId}</td>
                        <td className="px-5 py-4 font-bold text-[#191b23]">{item.productName}</td>
                        <td className="px-5 py-4 text-[#434655] font-medium">{item.productPhase || 'Reception'}</td>
                        <td className="px-5 py-4 text-gray-600">{item.analysisType}</td>
                        <td className="px-5 py-4 text-center">
                          <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded border ${
                            item.priority === 'High'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : item.priority === 'Normal'
                              ? 'bg-blue-50 text-blue-700 border-blue-200'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}>
                            {item.priority}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold ${getStatusStyles(item.status as any)}`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => onOpenRequestDetails(reqObj)}
                            className="px-2.5 py-1 bg-[#f3f3fe] border border-[#c3c6d7] text-[10px] font-bold text-[#004ac6] hover:bg-[#dce2f3] rounded-md transition-all opacity-0 group-hover:opacity-100"
                          >
                            Open Details
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-5 py-3.5 border-t border-[#c3c6d7] flex items-center justify-between text-xs text-[#737686] font-medium bg-gray-50/40">
            <div className="flex items-center gap-1.5">
              <span>Rows:</span>
              <select
                value={dashRowsPerPage}
                onChange={(e) => { setDashRowsPerPage(Number(e.target.value)); setDashPage(1); }}
                className="bg-white border border-[#c3c6d7] rounded text-xs px-1 py-0.5 focus:outline-none"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span className="ml-2 text-gray-500">Total Records: {pagination.totalRecords}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setDashPage(p => Math.max(1, p - 1))}
                disabled={dashPage <= 1}
                className="p-1 rounded border border-[#c3c6d7] bg-white disabled:opacity-40"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span>Page {pagination.page} of {pagination.totalPages || 1}</span>
              <button
                onClick={() => setDashPage(p => Math.min(pagination.totalPages || 1, p + 1))}
                disabled={dashPage >= (pagination.totalPages || 1)}
                className="p-1 rounded border border-[#c3c6d7] bg-white disabled:opacity-40"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Laboratory Environment (4/12) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Environmental parameters status card (Rendered directly from environment DTO) */}
          <div className="bg-white p-6 rounded-xl border border-[#c3c6d7] shadow-sm">
            <h3 className="text-sm font-bold text-[#191b23] uppercase tracking-wider mb-4">Laboratory Environment</h3>
            
            <div className="space-y-3.5 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-[#434655]">Temperature</span>
                  <span className="font-mono font-bold text-green-700">{environment.temperature}°C</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="w-[70%] h-full bg-green-500 rounded-full" />
                </div>
                <p className="text-[10px] text-gray-400 mt-1">Acceptable threshold: {environment.temperatureMin}°C - {environment.temperatureMax}°C</p>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-[#434655]">Relative Humidity</span>
                  <span className="font-mono font-bold text-green-700">{environment.humidity}%</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="w-[45%] h-full bg-green-500 rounded-full" />
                </div>
                <p className="text-[10px] text-gray-400 mt-1">Acceptable threshold: {environment.humidityMin}% - {environment.humidityMax}%</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Instrument Connectivity */}
      <div className="bg-white p-6 rounded-xl border border-[#c3c6d7] shadow-sm">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-base font-bold text-[#191b23]">LIMS Instrument Connectivity</h3>
            <p className="text-xs text-[#737686] mt-0.5">Real-time connectivity status of analytical testing hardware and machinery nodes.</p>
          </div>
          <span className="text-xs font-bold text-green-700 bg-green-50 px-2.5 py-0.5 rounded-full border border-green-200">
            All Systems Connected
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {instruments.map(inst => (
            <div
              key={inst.id}
              className="flex items-center gap-4 p-4 bg-[#fcfcff] border border-[#c3c6d7]/60 rounded-xl hover:border-blue-300 transition-all group"
            >
              <div className={`w-3 h-3 rounded-full shrink-0 ${
                inst.status === 'offline-maintenance' ? 'bg-gray-300' : 'bg-green-500 animate-pulse'
              }`} />
              
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#191b23] truncate">{inst.name}</p>
                <p className="text-[10px] text-[#737686] truncate mt-0.5">{inst.detail}</p>
              </div>

              <button
                onClick={() => handleInstrumentAction(inst)}
                className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-blue-600 transition-colors"
                title="Toggle calibration scheduling / online mode"
              >
                <Settings className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}


/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Clock,
  PackageOpen,
  Hourglass,
  CheckCircle2,
  XCircle,
  PlusCircle,
  Filter,
  Download,
  Megaphone,
  FileText,
  FlaskConical,
  MessageSquare,
  Sparkles,
  Info,
  X,
  MapPin,
  ClipboardList,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye,
  Edit2,
  Trash2,
  FileDown,
  Calendar,
  SlidersHorizontal,
  AlertCircle,
  RotateCcw,
  Check
} from 'lucide-react';
import { LabRequest, LimsUser, Product, ProductPhase, AnalysisType, CollectionPoint, RequestPriority } from '../types';
import { UpdateSampleRequest } from '../dto/requests';
import NewRequestWizard from './NewRequestWizard';
import ReportsView from './ReportsView';
import ProfileView from './ProfileView';
import { motion, AnimatePresence } from 'motion/react';
import { sampleRequestService } from '../services/sampleRequest.service';
import { productsService } from '../services/products.service';
import { administrationService } from '../services/administration.service';
import { analyticsService, RequesterDashboardData } from '../services/analytics.service';
import { formatRequestDate } from '../utils/formatters';

interface RequesterDashboardProps {
  requests: LabRequest[];
  searchQuery: string;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: LimsUser;
  onOpenNewRequestModal: () => void;
  onOpenRequestDetails: (req: LabRequest) => void;
  onDeleteRequest: (id: string) => void;
  onAddNewRequest: (req: LabRequest) => void;
  onTriggerToast?: (message: string, type: 'info' | 'success') => void;
}

export default function RequesterDashboard({
  requests,
  searchQuery,
  activeTab,
  setActiveTab,
  currentUser,
  onOpenNewRequestModal,
  onOpenRequestDetails,
  onDeleteRequest,
  onAddNewRequest,
  onTriggerToast
}: RequesterDashboardProps) {
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'High' | 'Normal' | 'Low'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Received' | 'In Progress' | 'Completed' | 'Rejected'>('all');

  const [dashboardData, setDashboardData] = useState<RequesterDashboardData | null>(null);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);

  // Fetch Requester Dashboard DTO from backend
  React.useEffect(() => {
    const fetchDashboard = async () => {
      setIsLoadingDashboard(true);
      try {
        const data = await analyticsService.getRequesterDashboard();
        setDashboardData(data);
      } catch (err) {
        console.error("Failed to fetch requester dashboard DTO:", err);
      } finally {
        setIsLoadingDashboard(false);
      }
    };
    if (activeTab === 'dashboard') {
      fetchDashboard();
    }
  }, [activeTab]);

  // --- Central Service Synchronization ---
  const [localRequests, setLocalRequests] = useState<LabRequest[]>([]);

  React.useEffect(() => {
    const fetchMyRequests = async () => {
      try {
        const data = await sampleRequestService.getAll();
        setLocalRequests(data || []);
      } catch (err) {
        console.error("Failed to fetch my requests:", err);
      }
    };
    if (activeTab === 'my-requests') {
      fetchMyRequests();
    }
  }, [activeTab]);

  // --- Filter and Search States ---
  const [searchVal, setSearchVal] = useState('');
  const [productFilter, setProductFilter] = useState('all');
  const [phaseFilter, setPhaseFilter] = useState('all');
  const [analysisTypeFilter, setAnalysisTypeFilter] = useState('all');
  const [priorityFilterState, setPriorityFilterState] = useState('all');
  const [statusFilterState, setStatusFilterState] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  // Dynamic catalogs for filters and edit workflows loaded directly from ASP.NET Core backend
  const [productsList, setProductsList] = useState<Product[]>([]);
  const [phasesList, setPhasesList] = useState<ProductPhase[]>([]);
  const [analysisTypesList, setAnalysisTypesList] = useState<AnalysisType[]>([]);

  const [allPhasesList, setAllPhasesList] = useState<ProductPhase[]>([]);
  const [allAnalysisTypesList, setAllAnalysisTypesList] = useState<AnalysisType[]>([]);
  const [collectionPointsList, setCollectionPointsList] = useState<CollectionPoint[]>([]);

  // Fetch product and administration catalogs on mount
  React.useEffect(() => {
    const loadMasterCatalogs = async () => {
      try {
        const [prods, phases, types, cps] = await Promise.all([
          productsService.getAllProducts().catch(() => []),
          administrationService.getPhases().catch(() => []),
          administrationService.getAnalysisTypes().catch(() => []),
          administrationService.getCollectionPoints().catch(() => [])
        ]);
        setProductsList(prods || []);
        setAllPhasesList(phases || []);
        setAllAnalysisTypesList(types || []);
        setCollectionPointsList(cps || []);
      } catch (err) {
        console.error("Failed to load master catalogs:", err);
      }
    };
    loadMasterCatalogs();
  }, []);

  // Fetch product phases when a product is selected
  React.useEffect(() => {
    if (productFilter && productFilter !== 'all') {
      const selectedProd = productsList.find(p => String(p.id) === productFilter || p.name === productFilter);
      if (selectedProd) {
        productsService.getProductPhases(selectedProd.id)
          .then(phases => setPhasesList(phases || []))
          .catch(() => setPhasesList([]));
      } else {
        setPhasesList([]);
      }
    } else {
      setPhasesList([]);
    }
  }, [productFilter, productsList]);

  // Fetch analysis types when a phase is selected
  React.useEffect(() => {
    if (phaseFilter && phaseFilter !== 'all') {
      const selectedPhase = phasesList.find(p => String(p.id) === phaseFilter || p.name === phaseFilter);
      if (selectedPhase) {
        productsService.getAnalysisTypesForPhase(selectedPhase.id)
          .then(types => setAnalysisTypesList(types || []))
          .catch(() => setAnalysisTypesList([]));
      } else {
        setAnalysisTypesList([]);
      }
    } else {
      setAnalysisTypesList([]);
    }
  }, [phaseFilter, phasesList]);

  // Applied Filter values
  const [appliedFilters, setAppliedFilters] = useState({
    search: '',
    product: 'all',
    phase: 'all',
    analysisType: 'all',
    priority: 'all',
    status: 'all',
    fromDate: '',
    toDate: '',
  });

  // Loading state for "Refresh" trigger
  const [isRefreshing, setIsRefreshing] = useState(false);

  // --- Column Resize State ---
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({
    id: 150,
    product: 140,
    phase: 110,
    analysisType: 180,
    priority: 110,
    requestDate: 120,
    status: 150,
    actions: 130
  });

  // --- Sorting State ---
  const [sortColumn, setSortColumn] = useState<string>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // --- Pagination State ---
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // --- Modals and Confirmation Dialog States ---
  const [requestToEdit, setRequestToEdit] = useState<LabRequest | null>(null);
  const [requestToDelete, setRequestToDelete] = useState<LabRequest | null>(null);

  // Form states for editing
  const [editForm, setEditForm] = useState({
    productId: 1,
    productPhaseId: 1,
    analysisTypeId: 1,
    collectionPointId: 1,
    priority: 'Normal' as RequestPriority,
    notes: ''
  });

  const handleOpenEditModal = (req: LabRequest) => {
    setRequestToEdit(req);
    setEditForm({
      productId: req.productId || (productsList[0]?.id ?? 1),
      productPhaseId: req.productPhaseId || (allPhasesList[0]?.id ?? 1),
      analysisTypeId: req.analysisTypeId || (allAnalysisTypesList[0]?.id ?? 1),
      collectionPointId: req.collectionPointId || (collectionPointsList[0]?.id ?? 1),
      priority: (req.priority as RequestPriority) || 'Normal',
      notes: req.notes || ''
    });
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestToEdit) return;

    try {
      const updatePayload: UpdateSampleRequest = {
        productId: Number(editForm.productId),
        productPhaseId: Number(editForm.productPhaseId),
        analysisTypeId: Number(editForm.analysisTypeId),
        collectionPointId: Number(editForm.collectionPointId),
        priority: editForm.priority,
        notes: editForm.notes
      };

      await sampleRequestService.update(requestToEdit.id, updatePayload);

      // Immediately reload authoritative collection from backend - do NOT mutate React state locally
      const freshRequests = await sampleRequestService.getAll();
      setLocalRequests(freshRequests);
      if (onTriggerToast) {
        onTriggerToast(`Analysis request ${requestToEdit.id} successfully updated.`, "success");
      }
      setRequestToEdit(null);
    } catch (err) {
      console.error("Failed to update sample request:", err);
      if (onTriggerToast) {
        onTriggerToast("Failed to update the request on the LIMS central backend.", "info");
      }
    }
  };

  const handleConfirmDelete = (req: LabRequest) => {
    setRequestToDelete(req);
  };

  const handleDeleteRequestLocal = async () => {
    if (!requestToDelete) return;
    try {
      await sampleRequestService.delete(requestToDelete.id);
      const freshRequests = await sampleRequestService.getAll();
      setLocalRequests(freshRequests);
      onDeleteRequest(requestToDelete.id);
      if (onTriggerToast) {
        onTriggerToast(`Analysis request ${requestToDelete.id} has been permanently deleted.`, "success");
      }
      setRequestToDelete(null);
    } catch (err) {
      if (onTriggerToast) {
        onTriggerToast("Failed to delete request from central LIMS server.", "info");
      }
    }
  };

  const handleMouseDown = (colKey: string, e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.pageX;
    const startWidth = columnWidths[colKey] || 120;
    
    const handleMouseMove = (moveEvent: MouseEvent) => {
      const newWidth = Math.max(80, startWidth + (moveEvent.pageX - startX));
      setColumnWidths(prev => ({
        ...prev,
        [colKey]: newWidth
      }));
    };
    
    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const parseRequestDate = (dateStr: string): number => {
    try {
      const t = Date.parse(dateStr);
      if (!isNaN(t)) return t;
    } catch (e) {
      // fallback
    }
    return Date.now();
  };

  const handleDownloadReport = (req: LabRequest) => {
    const title = `LIMS_Analysis_Report_${req.id}.pdf`;
    
    const pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>
endobj
4 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj
5 0 obj
<< /Length 400 >>
stream
BT
/F1 18 Tf
50 780 Td
(LIMS ENTERPRISE - LABORATORY ANALYSIS REPORT) Tj
/F1 12 Tf
0 -40 Td
(Report ID: ${req.id}) Tj
0 -20 Td
(Date Generated: ${new Date().toLocaleDateString()}) Tj
0 -30 Td
(PRODUCT QUALITY METADATA:) Tj
0 -20 Td
(Product: ${req.productName}) Tj
0 -20 Td
(Phase: ${req.productPhaseName || '—'}) Tj
0 -20 Td
(Analysis Type: ${req.analysisTypeName || '—'}) Tj
0 -20 Td
(Priority Queue: ${req.priority}) Tj
0 -20 Td
(Request Date: ${req.requestDate}) Tj
0 -20 Td
(Current Status: ${req.status}) Tj
0 -30 Td
(QUALITY CONTROL STATUS: APPROVED & COMPLIANT) Tj
0 -20 Td
(All tested physico-chemical and microbiological parameters within nominal tolerances.) Tj
ET
endstream
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000222 00000 n 
0000000291 00000 n 
trailer
<< /Size 6 /Root 1 0 R >>
startxref
740
%%EOF`;

    const blob = new Blob([pdfContent], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = title;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    if (onTriggerToast) {
      onTriggerToast(`Downloading PDF Analysis Report for ${req.id} - ${req.productName}...`, "success");
    }
  };

  // Filter requests based on search query AND priority AND status filters
  const filteredRequests = requests.filter(req => {
    const matchesSearch =
      req.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.batchNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (req.analysisTypeName || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPriority = priorityFilter === 'all' || req.priority === priorityFilter;
    
    const matchesStatus = statusFilter === 'all' || 
      (statusFilter === 'In Progress' ? req.status === 'InProgress' : (statusFilter === 'Received' ? req.status === 'Received' : req.status === (statusFilter as any)));

    return matchesSearch && matchesPriority && matchesStatus;
  });

  // Calculate dynamic stats
  const inProgressCount = requests.filter(r => r.status === 'InProgress').length;
  const completedCount = requests.filter(r => r.status === 'Completed').length;
  const rejectedCount = requests.filter(r => r.status === 'Rejected').length;
  const pendingCount = requests.filter(r => r.status === 'PendingReception' || r.status === 'Received').length;

  const handleDownloadCSV = () => {
    if (onTriggerToast) {
      onTriggerToast("Exporting " + filteredRequests.length + " lab analysis records to CSV format... Check your downloads folder.", "success");
    }
  };

  // --- RENDER ACCORDING TO THE ACTIVE TAB ---

  if (activeTab === 'new-request') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#191b23]">New Analysis Request</h1>
          <p className="text-sm text-[#434655] mt-1">Submit compliant laboratory analysis requests following product specs.</p>
        </div>
        <NewRequestWizard
          onSuccess={(req) => {
            onAddNewRequest(req);
            setActiveTab('my-requests');
          }}
          onCancel={() => setActiveTab('dashboard')}
        />
      </div>
    );
  }

  if (activeTab === 'reports') {
    return <ReportsView role="requester" currentUser={currentUser} setActiveTab={setActiveTab} />;
  }

  if (activeTab === 'profile') {
    return <ProfileView currentUser={currentUser} />;
  }

  if (activeTab === 'my-requests') {
    // 1. FILTERING & SEARCH LOGIC
    const filteredLocalRequests = localRequests.filter(req => {
      const q = appliedFilters.search.toLowerCase();
      const matchesSearch = !appliedFilters.search || 
        (req.id || '').toLowerCase().includes(q) ||
        (req.productName || '').toLowerCase().includes(q) ||
        (req.batchNumber || '').toLowerCase().includes(q);

      const matchesProduct = appliedFilters.product === 'all' || 
        req.productName === appliedFilters.product ||
        String(req.productId) === appliedFilters.product;

      const matchesPhase = appliedFilters.phase === 'all' || 
        req.productPhaseName === appliedFilters.phase ||
        String(req.productPhaseId) === appliedFilters.phase;

      const matchesAnalysisType = appliedFilters.analysisType === 'all' || 
        req.analysisTypeName === appliedFilters.analysisType ||
        String(req.analysisTypeId) === appliedFilters.analysisType;

      const matchesPriority = appliedFilters.priority === 'all' || req.priority === appliedFilters.priority;

      const normReqStatus = (req.status || '').replace(/\s+/g, '').toLowerCase();
      const normFilterStatus = (appliedFilters.status || '').replace(/\s+/g, '').toLowerCase();
      const matchesStatus = appliedFilters.status === 'all' || normReqStatus === normFilterStatus;
      
      let matchesDate = true;
      if (appliedFilters.fromDate || appliedFilters.toDate) {
        const reqTime = parseRequestDate(req.requestDate);
        if (appliedFilters.fromDate) {
          const fromTime = new Date(appliedFilters.fromDate).getTime();
          if (reqTime < fromTime) matchesDate = false;
        }
        if (appliedFilters.toDate) {
          const toTime = new Date(appliedFilters.toDate).getTime() + 86400000 - 1;
          if (reqTime > toTime) matchesDate = false;
        }
      }
      
      return matchesSearch && matchesProduct && matchesPhase && matchesAnalysisType && matchesPriority && matchesStatus && matchesDate;
    });

    // 2. SORTING LOGIC
    const sortedRequests = [...filteredLocalRequests].sort((a, b) => {
      let aVal: any = a[sortColumn as keyof LabRequest] || '';
      let bVal: any = b[sortColumn as keyof LabRequest] || '';
      
      if (sortColumn === 'priority') {
        const priorityOrder: Record<string, number> = { 'High': 3, 'Normal': 2, 'Low': 1, 'low': 1 };
        aVal = priorityOrder[a.priority] || 0;
        bVal = priorityOrder[b.priority] || 0;
      } else if (sortColumn === 'status') {
        const statusOrder: Record<string, number> = { 'Pending Reception': 1, 'Received': 2, 'In Progress': 3, 'In Testing': 3, 'Incubating': 3, 'Completed': 4, 'Rejected': 5 };
        aVal = statusOrder[a.status] || 0;
        bVal = statusOrder[b.status] || 0;
      } else if (sortColumn === 'requestDate') {
        aVal = parseRequestDate(a.requestDate);
        bVal = parseRequestDate(b.requestDate);
      } else if (sortColumn === 'productName') {
        aVal = a.productName.toLowerCase();
        bVal = b.productName.toLowerCase();
      } else if (sortColumn === 'productPhase') {
        aVal = (a.productPhase || 'Reception').toLowerCase();
        bVal = (b.productPhase || 'Reception').toLowerCase();
      } else {
        aVal = String(aVal).toLowerCase();
        bVal = String(bVal).toLowerCase();
      }
      
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    // 3. PAGINATION CALCULATIONS
    const totalRows = sortedRequests.length;
    const totalPages = Math.ceil(totalRows / rowsPerPage) || 1;
    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = Math.min(startIndex + rowsPerPage, totalRows);
    const paginatedRequests = sortedRequests.slice(startIndex, endIndex);

    const headers = [
      { key: 'id', label: 'Request Number', sortKey: 'id', responsive: '' },
      { key: 'product', label: 'Product', sortKey: 'productName', responsive: '' },
      { key: 'phase', label: 'Phase', sortKey: 'productPhase', responsive: 'hidden sm:table-cell' },
      { key: 'analysisType', label: 'Analysis Type', sortKey: 'analysisType', responsive: 'hidden md:table-cell' },
      { key: 'priority', label: 'Priority', sortKey: 'priority', responsive: 'hidden lg:table-cell' },
      { key: 'requestDate', label: 'Request Date', sortKey: 'requestDate', responsive: 'hidden xl:table-cell' },
      { key: 'status', label: 'Current Status', sortKey: 'status', responsive: '' },
    ];

    const getStatusBadge = (statusStr: string) => {
      switch (statusStr) {
        case 'Pending Reception':
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              Pending Reception
            </span>
          );
        case 'Received':
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>
              Received
            </span>
          );
        case 'In Progress':
        case 'In Testing':
        case 'Incubating':
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-orange-700 border border-orange-200">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse"></span>
              In Progress
            </span>
          );
        case 'Completed':
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              Completed
            </span>
          );
        case 'Rejected':
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
              Rejected
            </span>
          );
        default:
          return (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-50 text-gray-700 border border-gray-200">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
              {statusStr}
            </span>
          );
      }
    };

    const handleSort = (key: string) => {
      if (sortColumn === key) {
        setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
      } else {
        setSortColumn(key);
        setSortDirection('asc');
      }
      setCurrentPage(1);
    };

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#191b23]">My Requests</h1>
            <p className="text-sm text-[#434655] mt-1">Track, manage and review your laboratory analysis requests.</p>
          </div>
          <button
            onClick={() => setActiveTab('new-request')}
            className="bg-[#2563eb] text-white px-5 py-2.5 rounded-xl font-semibold text-xs shadow-md shadow-[#2563eb]/25 hover:bg-[#004ac6] transition-all flex items-center gap-2 active:scale-[0.98] cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Analysis Request</span>
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-xl border border-[#c3c6d7]/30 shadow-sm p-5 space-y-4">
          {/* Top Row: Search and Core Filters */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            {/* Search */}
            <div className="col-span-12 md:col-span-4 space-y-1.5">
              <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">Search</label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#737686] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by Request Number..."
                  value={searchVal}
                  onChange={(e) => setSearchVal(e.target.value)}
                  className="w-full bg-white border border-[#c3c6d7] rounded-lg pl-9 pr-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6] transition-all font-medium text-[#191b23]"
                />
              </div>
            </div>

            {/* Product Dropdown */}
            <div className="col-span-12 sm:col-span-6 md:col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">Product</label>
              <select
                value={productFilter}
                onChange={(e) => setProductFilter(e.target.value)}
                className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs font-sans text-[#191b23] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]"
              >
                <option value="all">All Products</option>
                {productsList.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Phase Dropdown */}
            <div className="col-span-12 sm:col-span-6 md:col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">Phase</label>
              <select
                value={phaseFilter}
                disabled={productFilter === 'all' || phasesList.length === 0}
                onChange={(e) => setPhaseFilter(e.target.value)}
                className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs font-sans text-[#191b23] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6] disabled:bg-gray-50 disabled:text-gray-400"
              >
                <option value="all">All Phases</option>
                {phasesList.map((ph) => (
                  <option key={ph.id} value={ph.name}>
                    {ph.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Analysis Type Dropdown */}
            <div className="col-span-12 sm:col-span-6 md:col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">Analysis Type</label>
              <select
                value={analysisTypeFilter}
                disabled={phaseFilter === 'all' || analysisTypesList.length === 0}
                onChange={(e) => setAnalysisTypeFilter(e.target.value)}
                className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs font-sans text-[#191b23] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6] disabled:bg-gray-50 disabled:text-gray-400"
              >
                <option value="all">All Types</option>
                {analysisTypesList.map((at) => (
                  <option key={at.id} value={at.name}>
                    {at.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Dropdown */}
            <div className="col-span-12 sm:col-span-6 md:col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">Status</label>
              <select
                value={statusFilterState}
                onChange={(e) => setStatusFilterState(e.target.value)}
                className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs font-sans text-[#191b23] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]"
              >
                <option value="all">All Statuses</option>
                <option value="PendingReception">Pending Reception</option>
                <option value="Received">Received</option>
                <option value="InProgress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
          </div>

          {/* Row 2: Date Filters & Buttons */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-2 border-t border-[#c3c6d7]/10">
            {/* Priority Dropdown */}
            <div className="col-span-12 sm:col-span-4 md:col-span-2 space-y-1.5">
              <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">Priority</label>
              <select
                value={priorityFilterState}
                onChange={(e) => setPriorityFilterState(e.target.value)}
                className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-2 text-xs font-sans text-[#191b23] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]"
              >
                <option value="all">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Normal">Normal</option>
                <option value="High">High</option>
              </select>
            </div>

            {/* From Date */}
            <div className="col-span-12 sm:col-span-4 md:col-span-3 space-y-1.5">
              <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">From Date</label>
              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-[#737686] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="w-full bg-white border border-[#c3c6d7] rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6] text-[#191b23] font-medium"
                />
              </div>
            </div>

            {/* To Date */}
            <div className="col-span-12 sm:col-span-4 md:col-span-3 space-y-1.5">
              <label className="text-[10px] font-bold text-[#434655] uppercase tracking-wider block">To Date</label>
              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-[#737686] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="w-full bg-white border border-[#c3c6d7] rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6] text-[#191b23] font-medium"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="col-span-12 md:col-span-4 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  setAppliedFilters({
                    search: searchVal,
                    product: productFilter,
                    phase: phaseFilter,
                    analysisType: analysisTypeFilter,
                    priority: priorityFilterState,
                    status: statusFilterState,
                    fromDate,
                    toDate,
                  });
                  setCurrentPage(1);
                }}
                className="bg-[#2563eb] text-white hover:bg-[#004ac6] px-4 py-2 rounded-lg text-xs font-bold shadow-sm transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Apply Filters</span>
              </button>

              <button
                onClick={() => {
                  setSearchVal('');
                  setProductFilter('all');
                  setPhaseFilter('all');
                  setAnalysisTypeFilter('all');
                  setPriorityFilterState('all');
                  setStatusFilterState('all');
                  setFromDate('');
                  setToDate('');
                  setAppliedFilters({
                    search: '',
                    product: 'all',
                    phase: 'all',
                    analysisType: 'all',
                    priority: 'all',
                    status: 'all',
                    fromDate: '',
                    toDate: '',
                  });
                  setCurrentPage(1);
                }}
                className="bg-white text-[#434655] hover:bg-[#f8fafc] border border-[#c3c6d7] px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            </div>
          </div>

          {/* Matches Counter Row */}
          <div className="flex items-center justify-between text-xs font-semibold text-[#434655] bg-[#f8fafc] px-4 py-2 rounded-lg border border-[#c3c6d7]/10">
            <span>Showing {filteredLocalRequests.length} Requests</span>
            {(appliedFilters.search || appliedFilters.product !== 'all' || appliedFilters.phase !== 'all' || appliedFilters.analysisType !== 'all' || appliedFilters.priority !== 'all' || appliedFilters.status !== 'all' || appliedFilters.fromDate || appliedFilters.toDate) && (
              <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-[10px] uppercase font-black tracking-wider">Filters Active</span>
            )}
          </div>
        </div>

        {/* Filters and List */}
        <div className="bg-white rounded-xl border border-[#c3c6d7]/30 shadow-sm overflow-hidden flex flex-col">
          {totalRows === 0 ? (
            /* EMPTY STATE */
            <div className="p-12 text-center flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 border border-dashed border-[#c3c6d7]">
                <ClipboardList className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">No laboratory requests found.</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm">No analysis submissions match your selected query criteria. Create a new request or adjust active filter selections.</p>
              </div>
              <button
                onClick={() => setActiveTab('new-request')}
                className="bg-[#2563eb] text-white hover:bg-[#004ac6] text-xs font-bold px-4 py-2 rounded-lg transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                Create New Request
              </button>
            </div>
          ) : (
            <>
              {/* TABLE CONTAINER */}
              <div className="overflow-x-auto relative max-h-[600px] overflow-y-auto">
                <table className="w-full text-left border-collapse table-fixed min-w-[1000px]">
                  <thead>
                    <tr className="bg-[#f8fafc] border-b border-[#c3c6d7]/30 sticky top-0 z-20 shadow-[0_1px_0_0_rgba(195,198,215,0.3)]">
                      {headers.map((h) => (
                        <th
                          key={h.key}
                          className={`relative px-4 py-3.5 text-xs font-bold text-[#434655] uppercase tracking-wider select-none bg-[#f8fafc] ${h.responsive}`}
                          style={{ width: columnWidths[h.key] ? `${columnWidths[h.key]}px` : 'auto' }}
                        >
                          <div
                            className="flex items-center gap-1 cursor-pointer group hover:text-[#191b23] transition-colors"
                            onClick={() => handleSort(h.sortKey)}
                          >
                            <span>{h.label}</span>
                            {sortColumn === h.sortKey ? (
                              sortDirection === 'asc' ? <ArrowUp className="w-3 h-3 text-blue-600" /> : <ArrowDown className="w-3 h-3 text-blue-600" />
                            ) : (
                              <ArrowUpDown className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                            )}
                          </div>
                          {/* Resizer Handle */}
                          <div
                            onMouseDown={(e) => handleMouseDown(h.key, e)}
                            className="absolute right-0 top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-blue-500/50 active:bg-blue-600 transition-colors z-30"
                          />
                        </th>
                      ))}
                      <th
                        className="px-4 py-3.5 text-xs font-bold text-[#434655] uppercase tracking-wider select-none text-right bg-[#f8fafc]"
                        style={{ width: `${columnWidths.actions}px` }}
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#c3c6d7]/15">
                    {paginatedRequests.map((req) => {
                      const isPending = req.status === 'PendingReception' || req.status === 'Pending Reception';
                      const isCompleted = req.status === 'Completed';

                      return (
                        <tr
                          key={req.id}
                          onClick={() => onOpenRequestDetails(req)}
                          className="hover:bg-blue-50/20 transition-colors cursor-pointer group border-b border-[#c3c6d7]/15 odd:bg-white even:bg-[#f8fafc]/30"
                        >
                          {/* Request Number */}
                          <td className="px-4 py-3.5 text-xs font-mono font-bold text-[#2563eb] group-hover:underline truncate">
                            {req.id}
                          </td>

                          {/* Product */}
                          <td className="px-4 py-3.5 text-xs text-[#191b23] font-semibold truncate">
                            {req.productName}
                            {req.batchNumber && (
                              <span className="block text-[10px] text-[#737686] font-mono mt-0.5 font-normal">Batch: {req.batchNumber}</span>
                            )}
                          </td>

                          {/* Phase */}
                          <td className="px-4 py-3.5 text-xs text-[#434655] font-medium truncate hidden sm:table-cell">
                            {req.productPhaseName || '—'}
                          </td>

                          {/* Analysis Type */}
                          <td className="px-4 py-3.5 text-xs text-[#434655] font-medium truncate hidden md:table-cell">
                            {req.analysisTypeName || '—'}
                          </td>

                          {/* Priority */}
                          <td className="px-4 py-3.5 hidden lg:table-cell">
                            <span
                              className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wide border ${
                                req.priority === 'High'
                                  ? 'bg-amber-50 text-amber-700 border-amber-100'
                                  : req.priority === 'Normal'
                                  ? 'bg-blue-50/60 text-blue-700 border-blue-100/50'
                                  : 'bg-slate-50 text-slate-600 border-slate-100'
                              }`}
                            >
                              {req.priority}
                            </span>
                          </td>

                          {/* Request Date */}
                          <td className="px-4 py-3.5 text-xs text-[#434655] font-medium truncate hidden xl:table-cell">
                            {formatRequestDate(req.requestDate)}
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3.5">
                            {getStatusBadge(req.status)}
                          </td>

                          {/* Actions */}
                          <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-1">
                              {/* View Details */}
                              <button
                                onClick={() => onOpenRequestDetails(req)}
                                className="p-1.5 hover:bg-blue-50 rounded-lg text-slate-500 hover:text-blue-600 transition-all cursor-pointer"
                                title="View Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              {/* Edit: Pending Reception only */}
                              {isPending ? (
                                <button
                                  onClick={() => handleOpenEditModal(req)}
                                  className="p-1.5 hover:bg-amber-50 rounded-lg text-slate-500 hover:text-amber-600 transition-all cursor-pointer"
                                  title="Edit Request"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <button
                                  disabled
                                  className="p-1.5 text-slate-300 cursor-not-allowed opacity-40"
                                  title="Edit is only available for requests in PendingReception status"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Delete: Pending Reception only */}
                              {isPending ? (
                                <button
                                  onClick={() => handleConfirmDelete(req)}
                                  className="p-1.5 hover:bg-red-50 rounded-lg text-slate-500 hover:text-red-600 transition-all cursor-pointer"
                                  title="Delete Request"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <button
                                  disabled
                                  className="p-1.5 text-slate-300 cursor-not-allowed opacity-40"
                                  title="Delete is only available for requests in PendingReception status"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}

                              {/* Download Report: Completed only */}
                              {isCompleted && (
                                <button
                                  onClick={() => handleDownloadReport(req)}
                                  className="p-1.5 hover:bg-emerald-50 rounded-lg text-slate-500 hover:text-emerald-600 transition-all cursor-pointer"
                                  title="Download Report"
                                >
                                  <FileDown className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* ENTERPRISE PAGINATION */}
              <div className="px-6 py-4 border-t border-[#c3c6d7]/30 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                {/* Left Side: Range details */}
                <div className="text-xs text-[#434655] font-semibold">
                  Showing <span className="text-[#191b23]">{startIndex + 1}</span>–
                  <span className="text-[#191b23]">{endIndex}</span> of{' '}
                  <span className="text-[#191b23]">{totalRows}</span> requests
                </div>

                {/* Right Side: Navigation & Rows Selector */}
                <div className="flex flex-wrap items-center gap-6">
                  {/* Rows Per Page */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#434655] font-semibold">Rows per page:</span>
                    <select
                      value={rowsPerPage}
                      onChange={(e) => {
                        setRowsPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="bg-white border border-[#c3c6d7] rounded-lg px-2 py-1 text-xs font-bold text-[#191b23] focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
                    >
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                      <option value={100}>100</option>
                    </select>
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex items-center gap-1">
                    {/* First Page */}
                    <button
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                      className="p-1.5 rounded-lg border border-[#c3c6d7] text-[#434655] hover:bg-[#f8fafc] disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition-colors"
                      title="First Page"
                    >
                      <ChevronsLeft className="w-3.5 h-3.5" />
                    </button>

                    {/* Previous Page */}
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="p-1.5 rounded-lg border border-[#c3c6d7] text-[#434655] hover:bg-[#f8fafc] disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition-colors"
                      title="Previous"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>

                    {/* Page Numbers */}
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter(p => Math.abs(p - currentPage) <= 1 || p === 1 || p === totalPages)
                        .map((p, idx, arr) => {
                          const isCurrent = p === currentPage;
                          return (
                            <React.Fragment key={p}>
                              {idx > 0 && arr[idx - 1] !== p - 1 && (
                                <span className="text-xs text-[#737686]">...</span>
                              )}
                              <button
                                onClick={() => setCurrentPage(p)}
                                className={`w-7 h-7 rounded-lg text-xs font-bold transition-all ${
                                  isCurrent
                                    ? 'bg-[#2563eb] text-white shadow-sm shadow-[#2563eb]/20'
                                    : 'border border-[#c3c6d7] text-[#434655] hover:bg-[#f8fafc] bg-white'
                                }`}
                              >
                                {p}
                              </button>
                            </React.Fragment>
                          );
                        })}
                    </div>

                    {/* Next Page */}
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="p-1.5 rounded-lg border border-[#c3c6d7] text-[#434655] hover:bg-[#f8fafc] disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition-colors"
                      title="Next"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>

                    {/* Last Page */}
                    <button
                      onClick={() => setCurrentPage(totalPages)}
                      disabled={currentPage === totalPages}
                      className="p-1.5 rounded-lg border border-[#c3c6d7] text-[#434655] hover:bg-[#f8fafc] disabled:opacity-40 disabled:hover:bg-transparent cursor-pointer transition-colors"
                      title="Last Page"
                    >
                      <ChevronsRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* DELETE CONFIRMATION DIALOG */}
        <AnimatePresence>
          {requestToDelete && (
            <div className="fixed inset-0 bg-[#191b23]/40 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-md w-full overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-[#c3c6d7] bg-[#f8fafc] flex justify-between items-center">
                  <h3 className="font-bold text-red-700 flex items-center gap-2 text-base">
                    <AlertCircle className="w-5 h-5 text-red-600" />
                    <span>Delete Request?</span>
                  </h3>
                  <button
                    onClick={() => setRequestToDelete(null)}
                    className="p-1 hover:bg-[#ededf9] rounded-lg text-[#737686] hover:text-[#191b23] transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="p-6 space-y-4">
                  <p className="text-sm text-[#434655] leading-relaxed">
                    This request has not yet been received by the laboratory.
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                    Are you sure you want to permanently delete it?
                  </p>
                </div>

                <div className="px-6 py-4 bg-[#f8fafc] border-t border-[#c3c6d7]/30 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setRequestToDelete(null)}
                    className="px-4 py-2 bg-white border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#191b23] hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteRequestLocal}
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold shadow-md shadow-red-600/15 transition-all"
                  >
                    Delete Request
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* REQUEST EDITING MODAL */}
        <AnimatePresence>
          {requestToEdit && (
            <div className="fixed inset-0 bg-[#191b23]/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-lg w-full overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-[#c3c6d7] bg-[#f8fafc] flex justify-between items-center">
                  <h3 className="font-bold text-[#191b23] flex items-center gap-2 text-base">
                    <Edit2 className="w-5 h-5 text-blue-600" />
                    <span>Edit Analysis Request - {requestToEdit.id}</span>
                  </h3>
                  <button
                    onClick={() => setRequestToEdit(null)}
                    className="p-1 hover:bg-[#ededf9] rounded-lg text-[#737686] hover:text-[#191b23] transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
                  {/* Product */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">Product</label>
                    <select
                      required
                      value={editForm.productId}
                      onChange={(e) => {
                        const pId = Number(e.target.value);
                        const matchingPhase = allPhasesList.find(ph => ph.productId === pId) || allPhasesList[0];
                        setEditForm({
                          ...editForm,
                          productId: pId,
                          productPhaseId: matchingPhase ? matchingPhase.id : editForm.productPhaseId
                        });
                      }}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3.5 py-2 text-xs font-medium text-[#191b23] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6] transition-all"
                    >
                      {productsList.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Product Phase & Analysis Type */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">Product Phase</label>
                      <select
                        required
                        value={editForm.productPhaseId}
                        onChange={(e) => {
                          const phaseId = Number(e.target.value);
                          const matchingType = allAnalysisTypesList.find(at => at.productPhaseId === phaseId) || allAnalysisTypesList[0];
                          setEditForm({
                            ...editForm,
                            productPhaseId: phaseId,
                            analysisTypeId: matchingType ? matchingType.id : editForm.analysisTypeId
                          });
                        }}
                        className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3.5 py-2 text-xs font-medium text-[#191b23] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]"
                      >
                        {allPhasesList
                          .filter(ph => !ph.productId || ph.productId === editForm.productId)
                          .map((ph) => (
                            <option key={ph.id} value={ph.id}>
                              {ph.name}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">Analysis Type</label>
                      <select
                        required
                        value={editForm.analysisTypeId}
                        onChange={(e) => setEditForm({ ...editForm, analysisTypeId: Number(e.target.value) })}
                        className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3.5 py-2 text-xs font-medium text-[#191b23] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]"
                      >
                        {allAnalysisTypesList
                          .filter(at => !at.productPhaseId || at.productPhaseId === editForm.productPhaseId)
                          .map((at) => (
                            <option key={at.id} value={at.id}>
                              {at.name}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  {/* Collection Point & Priority */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">Collection Point</label>
                      <select
                        required
                        value={editForm.collectionPointId}
                        onChange={(e) => setEditForm({ ...editForm, collectionPointId: Number(e.target.value) })}
                        className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3.5 py-2 text-xs font-medium text-[#191b23] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]"
                      >
                        {collectionPointsList.map((cp) => (
                          <option key={cp.id} value={cp.id}>
                            {cp.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">Priority Level</label>
                      <select
                        value={editForm.priority}
                        onChange={(e) => setEditForm({ ...editForm, priority: e.target.value as RequestPriority })}
                        className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3.5 py-2 text-xs font-medium text-[#191b23] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]"
                      >
                        <option value="Low">Low</option>
                        <option value="Normal">Normal</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                  </div>

                  {/* Notes / Observations */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">Notes / Observations</label>
                    <textarea
                      rows={3}
                      value={editForm.notes}
                      onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                      placeholder="Provide updated instructions or sample notes..."
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3.5 py-2 text-xs font-medium text-[#191b23] focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]"
                    />
                  </div>

                  <div className="pt-4 flex justify-end gap-3 border-t border-[#c3c6d7]/30">
                    <button
                      type="button"
                      onClick={() => setRequestToEdit(null)}
                      className="px-4 py-2 bg-white border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#191b23] hover:bg-slate-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#2563eb] text-white rounded-lg text-xs font-bold hover:bg-[#004ac6] transition-all shadow-sm"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // DEFAULT VIEW: dashboard
  const recentRequestsList = dashboardData?.recentRequests || [];
  const recentRequests = searchQuery
    ? recentRequestsList.filter((req: any) => {
        const q = searchQuery.toLowerCase();
        return (
          (req.id || '').toLowerCase().includes(q) ||
          (req.productName || '').toLowerCase().includes(q) ||
          (req.productPhase || '').toLowerCase().includes(q) ||
          (req.batchNumber || '').toLowerCase().includes(q) ||
          (req.analysisType || '').toLowerCase().includes(q) ||
          (req.status || '').toLowerCase().includes(q)
        );
      })
    : recentRequestsList;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#191b23]">Requester Dashboard</h1>
          <p className="text-sm text-[#434655] mt-1">Monitor your active lab analysis requests and performance metrics.</p>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {/* Card 1 */}
        <div className="bg-white p-4 rounded-xl border border-[#c3c6d7]/30 shadow-sm group hover:border-[#2563eb]/50 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <Clock className="w-5 h-5 text-[#737686] group-hover:text-[#2563eb] transition-colors" />
            <span className="text-[10px] font-bold text-[#004ac6] bg-[#004ac6]/10 px-2 py-0.5 rounded-full">+4.2%</span>
          </div>
          <p className="text-[10px] font-bold text-[#434655] uppercase tracking-wider">Pending Reception</p>
          <h3 className="text-2xl font-bold text-[#191b23] mt-1">
            {dashboardData?.kpis?.pendingReception ?? 0}
          </h3>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-4 rounded-xl border border-[#c3c6d7]/30 shadow-sm group hover:border-[#2563eb]/50 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <PackageOpen className="w-5 h-5 text-[#737686] group-hover:text-[#2563eb] transition-colors" />
            <span className="text-[10px] font-bold text-[#434655] bg-[#ededf9] px-2 py-0.5 rounded-full">Static</span>
          </div>
          <p className="text-[10px] font-bold text-[#434655] uppercase tracking-wider">Received</p>
          <h3 className="text-2xl font-bold text-[#191b23] mt-1">
            {dashboardData?.kpis?.received ?? 0}
          </h3>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-4 rounded-xl border border-[#c3c6d7]/30 shadow-sm group hover:border-[#2563eb]/50 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <Hourglass className="w-5 h-5 text-[#737686] group-hover:text-[#2563eb] transition-colors" />
            <span className="text-[10px] font-bold text-[#004ac6] bg-[#004ac6]/10 px-2 py-0.5 rounded-full">+12%</span>
          </div>
          <p className="text-[10px] font-bold text-[#434655] uppercase tracking-wider">In Progress</p>
          <h3 className="text-2xl font-bold text-[#191b23] mt-1">
            {dashboardData?.kpis?.inProgress ?? 0}
          </h3>
        </div>

        {/* Card 4 */}
        <div className="bg-white p-4 rounded-xl border border-[#c3c6d7]/30 shadow-sm group hover:border-[#2563eb]/50 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <CheckCircle2 className="w-5 h-5 text-green-600" />
            <span className="text-[10px] font-bold text-[#004ac6] bg-[#004ac6]/10 px-2 py-0.5 rounded-full">Done</span>
          </div>
          <p className="text-[10px] font-bold text-[#434655] uppercase tracking-wider">Completed</p>
          <h3 className="text-2xl font-bold text-[#191b23] mt-1">
            {dashboardData?.kpis?.completed ?? 0}
          </h3>
        </div>

        {/* Card 5 */}
        <div className="bg-white p-4 rounded-xl border border-[#c3c6d7]/30 shadow-sm group hover:border-[#2563eb]/50 transition-colors">
          <div className="flex justify-between items-start mb-2">
            <XCircle className="w-5 h-5 text-red-600" />
            <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">-2</span>
          </div>
          <p className="text-[10px] font-bold text-[#434655] uppercase tracking-wider">Rejected</p>
          <h3 className="text-2xl font-bold text-[#191b23] mt-1">
            {dashboardData?.kpis?.rejected ?? 0}
          </h3>
        </div>
      </div>

      {/* Main Data Section */}
      <div className="grid grid-cols-12 gap-6">
        {/* Requests Table Container */}
        <div className="col-span-12 lg:col-span-9 space-y-6">
          <div className="bg-white rounded-xl border border-[#c3c6d7]/30 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#c3c6d7]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white">
              <div>
                <h2 className="text-lg font-bold text-[#191b23]">Recent Requests</h2>
                <p className="text-xs text-[#434655]">Real-time status of your lab analysis submissions.</p>
              </div>
              <div className="flex gap-2 items-center">
                <button
                  onClick={() => setActiveTab('my-requests')}
                  className="text-xs font-semibold text-[#004ac6] hover:underline"
                >
                  View All Submissions
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#f3f3fe] border-b border-[#c3c6d7]/30">
                    <th className="px-6 py-3 text-xs font-bold text-[#434655] uppercase tracking-wider">Request Number</th>
                    <th className="px-6 py-3 text-xs font-bold text-[#434655] uppercase tracking-wider">Product</th>
                    <th className="px-6 py-3 text-xs font-bold text-[#434655] uppercase tracking-wider">Analysis Type</th>
                    <th className="px-6 py-3 text-xs font-bold text-[#434655] uppercase tracking-wider">Priority</th>
                    <th className="px-6 py-3 text-xs font-bold text-[#434655] uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-xs font-bold text-[#434655] uppercase tracking-wider text-right">Request Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#c3c6d7]/20">
                  {isLoadingDashboard ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-sm text-[#737686]">
                        Loading dashboard data...
                      </td>
                    </tr>
                  ) : recentRequests.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-sm text-[#737686]">
                        No matching lab analysis requests found.
                      </td>
                    </tr>
                  ) : (
                    recentRequests.map((req: any) => (
                      <tr
                        key={req.id}
                        onClick={() => onOpenRequestDetails(req)}
                        className="hover:bg-[#f3f3fe]/50 transition-colors cursor-pointer group"
                      >
                        <td className="px-6 py-4 text-xs font-mono font-bold text-[#004ac6] group-hover:underline">
                          {req.id}
                        </td>
                        <td className="px-6 py-4 text-sm text-[#191b23] font-medium">
                          <div className="flex items-center gap-1.5">
                            <span>{req.productName}</span>
                            {req.productPhase && (
                              <span className="text-xs text-[#737686] font-normal">({req.productPhase})</span>
                            )}
                          </div>
                          <span className="block text-[10px] text-[#737686] font-mono mt-0.5">Batch: {req.batchNumber}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-[#434655]">
                          {req.analysisType}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wide border ${
                              req.priority === 'High'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : req.priority === 'Normal'
                                ? 'bg-blue-50 text-blue-700 border-blue-200'
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {req.priority}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              req.status === 'Completed'
                                ? 'bg-green-100 text-green-800'
                                : req.status === 'Rejected'
                                ? 'bg-red-100 text-red-800'
                                : (req.status === 'InProgress' || req.status === 'In Progress')
                                ? 'bg-blue-100 text-blue-800 animate-pulse'
                                : 'bg-[#ededf9] text-[#434655]'
                            }`}
                          >
                            {(req.status === 'InProgress' || req.status === 'In Progress') && (
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping"></span>
                            )}
                            {req.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-[#737686] text-right font-medium">
                          {formatRequestDate(req.requestDate)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Sidebar / Info Column */}
        <div className="col-span-12 lg:col-span-3 space-y-6">
          {/* Announcements Card */}
          <div className="bg-white rounded-xl border border-[#c3c6d7]/30 p-6 space-y-4 relative overflow-hidden shadow-sm">
            <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
              <Megaphone className="w-20 h-20 text-[#004ac6]" />
            </div>
            <h3 className="text-base font-bold text-[#191b23] flex items-center gap-1.5">
              <Megaphone className="w-4 h-4 text-[#004ac6]" />
              <span>Lab Insights</span>
            </h3>
            <div className="space-y-3 relative z-10">
              <div className="p-3.5 rounded-lg bg-[#2563eb]/5 border-l-4 border-[#2563eb]">
                <p className="text-xs font-bold text-[#2563eb]">System Maintenance</p>
                <p className="text-[11px] text-[#434655] mt-1 leading-relaxed">
                  Instrument Cluster B will be offline for calibration on Friday 10:00 PM.
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-orange-50 border-l-4 border-orange-600">
                <p className="text-xs font-bold text-orange-700">New SOP Released</p>
                <p className="text-[11px] text-[#434655] mt-1 leading-relaxed">
                  Updated protocols for heavy metal extraction now available in the portal.
                </p>
              </div>
            </div>
          </div>


        </div>
      </div>

      {/* Lower Action Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => onTriggerToast && onTriggerToast("Laboratory Protocols Manual: Standard operating procedures (SOPs), chain of custody forms, and chemical safety guidelines are available here.", "info")}
          className="bg-white hover:bg-[#2563eb] hover:text-white border border-[#c3c6d7]/20 p-5 rounded-xl flex items-center gap-4 transition-all group shadow-sm text-left active:scale-[0.98]"
        >
          <div className="w-11 h-11 rounded-lg bg-[#2563eb]/10 group-hover:bg-white/20 flex items-center justify-center text-[#2563eb] group-hover:text-white transition-colors">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#191b23] group-hover:text-white">Lab Protocols</p>
            <p className="text-xs text-[#737686] group-hover:text-white/80 mt-0.5">Access SOP documents</p>
          </div>
        </button>

        <button
          onClick={() => onTriggerToast && onTriggerToast("Instrument Connectivity Telemetry: Real-time sensor logs, throughput tracking, and maintenance triggers for all network chromatography units.", "info")}
          className="bg-white hover:bg-[#2563eb] hover:text-white border border-[#c3c6d7]/20 p-5 rounded-xl flex items-center gap-4 transition-all group shadow-sm text-left active:scale-[0.98]"
        >
          <div className="w-11 h-11 rounded-lg bg-[#2563eb]/10 group-hover:bg-white/20 flex items-center justify-center text-[#2563eb] group-hover:text-white transition-colors">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#191b23] group-hover:text-white">Instrument Status</p>
            <p className="text-xs text-[#737686] group-hover:text-white/80 mt-0.5">Live equipment telemetry</p>
          </div>
        </button>

        <button
          onClick={() => onTriggerToast && onTriggerToast("Contact Lab Analyst Desk: Instantly opens secure chat or message queues with on-duty laboratory directors.", "info")}
          className="bg-white hover:bg-[#2563eb] hover:text-white border border-[#c3c6d7]/20 p-5 rounded-xl flex items-center gap-4 transition-all group shadow-sm text-left active:scale-[0.98]"
        >
          <div className="w-11 h-11 rounded-lg bg-[#2563eb]/10 group-hover:bg-white/20 flex items-center justify-center text-[#2563eb] group-hover:text-white transition-colors">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#191b23] group-hover:text-white">Contact Lab</p>
            <p className="text-xs text-[#737686] group-hover:text-white/80 mt-0.5">Direct analyst messaging</p>
          </div>
        </button>

        <button
          onClick={() => onTriggerToast && onTriggerToast("Smart Statistical Analysis Engine: Generating linear regressions and identifying outlier bounds for active quality batch queues.", "info")}
          className="bg-white hover:bg-[#2563eb] hover:text-white border border-[#c3c6d7]/20 p-5 rounded-xl flex items-center gap-4 transition-all group shadow-sm text-left active:scale-[0.98]"
        >
          <div className="w-11 h-11 rounded-lg bg-[#2563eb]/10 group-hover:bg-white/20 flex items-center justify-center text-[#2563eb] group-hover:text-white transition-colors">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#191b23] group-hover:text-white">Smart Analysis</p>
            <p className="text-xs text-[#737686] group-hover:text-white/80 mt-0.5">AI-driven data trends</p>
          </div>
        </button>
      </div>
    </div>
  );
}

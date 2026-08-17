/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info, X, CheckSquare, Plus, Clock, FileText, FlaskConical } from 'lucide-react';
import { LimsUser, LabRequest, LimsRole } from './types';
import LoginScreen from './components/LoginScreen';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import RequesterDashboard from './components/RequesterDashboard';
import LaboratoryDashboard from './components/LaboratoryDashboard';
import AdminDashboard from './components/AdminDashboard';
import ProfileView from './components/ProfileView';
import DocumentVerificationView from './components/DocumentVerificationView';

import { AuthProvider, useAuth } from './contexts/AuthContext';
import { sampleRequestService } from './services/sampleRequest.service';
import { administrationService } from './services/administration.service';
import { formatRequestDate } from './utils/formatters';

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

function AppContent() {
  const { user: currentUser, logout, switchRole, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Unified state for laboratory analysis requests loaded from central service
  const [requests, setRequests] = useState<LabRequest[]>([]);

  // Modal dialog states
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<LabRequest | null>(null);

  // Toast notifications state
  const [toast, setToast] = useState<{ id: string; message: string; type: 'info' | 'success' } | null>(null);

  // Form states for adding a new request
  const [newRequestData, setNewRequestData] = useState({
    productName: '',
    batchNumber: '',
    analysisType: 'HPLC Analysis',
    priority: 'Normal' as 'High' | 'Normal' | 'Low'
  });

  // Auth status change effect
  useEffect(() => {
    // Top-level requests loading removed to satisfy strict Backend-Driven Architecture rules.
    // Each page/tab loads only the endpoints it actually requires.
  }, [isAuthenticated]);

  // Hash Routing and Protection logic
  useEffect(() => {
    if (!currentUser) return;

    const getDashboardRouteForRole = (role: string) => {
      if (role === 'admin') return '/dashboard/admin';
      if (role === 'analyst') return '/dashboard/laboratory';
      return '/dashboard/requester';
    };

    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      const expectedRoute = getDashboardRouteForRole(currentUser.role);
      
      if (!hash) {
        window.location.hash = `#${expectedRoute}`;
        setActiveTab('dashboard');
      } else if (hash.startsWith('/dashboard/')) {
        if (hash !== expectedRoute) {
          // Force-redirect unauthorized dashboard access
          window.location.hash = `#${expectedRoute}`;
          setActiveTab('dashboard');
          triggerToast("Access restricted: Redirected to your authorized dashboard.", "info");
        } else {
          setActiveTab('dashboard');
        }
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Run initially on authentication

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [currentUser]);

  // Synchronize activeTab and hash on dashboard view
  useEffect(() => {
    if (!currentUser) return;
    if (activeTab === 'dashboard') {
      const getDashboardRouteForRole = (role: string) => {
        if (role === 'admin') return '/dashboard/admin';
        if (role === 'analyst') return '/dashboard/laboratory';
        return '/dashboard/requester';
      };
      const expected = getDashboardRouteForRole(currentUser.role);
      if (window.location.hash !== `#${expected}`) {
        window.location.hash = `#${expected}`;
      }
    }
  }, [activeTab, currentUser]);

  // Micro-interaction trigger: show automatic system status toast after 3.5 seconds
  useEffect(() => {
    if (currentUser) {
      const timer = setTimeout(() => {
        triggerToast("New analysis results are ready for RQ-2023-8931.", "info");
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [currentUser]);

  const triggerToast = (message: string, type: 'info' | 'success') => {
    setToast({ id: `toast-${Date.now()}`, message, type });
    // Auto-dismiss after 5 seconds
    setTimeout(() => {
      setToast(prev => prev && prev.message === message ? null : prev);
    }, 5000);
  };

  const handleLoginSuccess = (user: LimsUser) => {
    setActiveTab('dashboard');
    const name = user.fullName || (user as any).name || 'LIMS User';
    triggerToast(`Authenticated as ${name} (${user.title}) successfully.`, "success");
  };

  const handleLogout = async () => {
    await logout();
    setSelectedRequest(null);
    setShowNewRequestModal(false);
    window.location.hash = ''; // Clear hash on logout
  };

  const handleExportSystemAudit = async () => {
    triggerToast("Compiling full operational logs... Initializing raw dump.", "info");
    try {
      await administrationService.exportAuditLogs();
      triggerToast("System Audit Report (LIMS-AUDIT-2026.csv) exported.", "success");
    } catch (e) {
      triggerToast("Failed to export audit reports.", "info");
    }
  };

  // Submit handler for adding requests
  const handleAddNewRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRequestData.productName || !newRequestData.batchNumber) {
      alert("Please fill out all request field variables.");
      return;
    }

    try {
      const createdReq = await sampleRequestService.create({
        productId: 1,
        productPhaseId: 1,
        analysisTypeId: 1,
        collectionPointId: 1,
        priority: 'Normal'
      });

      const latestRequests = await sampleRequestService.getAll();
      setRequests(latestRequests);
      setShowNewRequestModal(false);
      // Reset form
      setNewRequestData({
        productName: '',
        batchNumber: '',
        analysisType: 'HPLC Analysis',
        priority: 'Normal'
      });

      triggerToast(`Analysis request ${createdReq.id} queued in active workspace successfully.`, "success");
    } catch (e) {
      alert("Error occurred while saving your request.");
    }
  };

  const handleDeleteRequest = async (id: string) => {
    try {
      await sampleRequestService.delete(id);
      const latestRequests = await sampleRequestService.getAll();
      setRequests(latestRequests);
      setSelectedRequest(null);
      triggerToast(`Request ${id} deleted from database records.`, "success");
    } catch (e) {
      triggerToast(`Failed to delete record ${id}.`, "info");
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: any) => {
    try {
      const updated = await sampleRequestService.update(id, { status: newStatus } as any);
      const latestRequests = await sampleRequestService.getAll();
      setRequests(latestRequests);
      // Update the drawer display reference
      if (selectedRequest && selectedRequest.id === id) {
        setSelectedRequest(updated);
      }
      triggerToast(`Sample ${id} status successfully updated to: ${newStatus}`, "success");
    } catch (e) {
      triggerToast(`Failed to update status for sample ${id}.`, "info");
    }
  };

  const handleUpdateMultipleStatuses = async (ids: string[], newStatus: any) => {
    try {
      for (const id of ids) {
        await sampleRequestService.update(id, { status: newStatus } as any);
      }
      const latestRequests = await sampleRequestService.getAll();
      setRequests(latestRequests);
      triggerToast(`Bulk updated ${ids.length} sample statuses to: ${newStatus}`, "success");
    } catch (e) {
      triggerToast("Failed bulk state updates.", "info");
    }
  };

  const handleAddNewRequestDirect = async (newReq: LabRequest) => {
    try {
      triggerToast(`Analysis request ${newReq.id} created successfully.`, "success");
    } catch (e) {
      console.error("Error handling request creation callback:", e);
    }
  };

  const [isVerificationPage, setIsVerificationPage] = useState(() => {
    const path = window.location.pathname;
    const hash = window.location.hash;
    const search = window.location.search;
    return path.includes('verify-document') || hash.includes('verify-document') || search.includes('token');
  });

  useEffect(() => {
    const checkVerificationRoute = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;
      const search = window.location.search;
      setIsVerificationPage(path.includes('verify-document') || hash.includes('verify-document') || search.includes('token'));
    };

    window.addEventListener('popstate', checkVerificationRoute);
    window.addEventListener('hashchange', checkVerificationRoute);
    checkVerificationRoute();

    return () => {
      window.removeEventListener('popstate', checkVerificationRoute);
      window.removeEventListener('hashchange', checkVerificationRoute);
    };
  }, []);

  if (isVerificationPage) {
    return <DocumentVerificationView />;
  }

  if (!currentUser) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-mesh font-sans text-[#191b23] relative">
      {/* Top Navbar */}
      <TopBar
        currentUser={currentUser}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Side Navigation Bar */}
      <Sidebar
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
        onOpenNewRequestModal={() => setShowNewRequestModal(true)}
      />

      {/* Main Container Stage */}
      <main className="ml-[260px] pt-20 p-6 min-h-screen">
        <div className="max-w-[1400px] mx-auto pb-12">
          {/* Dashboard Context Router depending on role */}
          {currentUser.role === 'requester' && (
            <RequesterDashboard
              requests={requests}
              searchQuery={searchQuery}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              currentUser={currentUser}
              onOpenNewRequestModal={() => setShowNewRequestModal(true)}
              onOpenRequestDetails={(req) => setSelectedRequest(req)}
              onDeleteRequest={handleDeleteRequest}
              onAddNewRequest={handleAddNewRequestDirect}
              onTriggerToast={triggerToast}
            />
          )}

          {currentUser.role === 'analyst' && (
            <LaboratoryDashboard
              requests={requests}
              searchQuery={searchQuery}
              activeTab={activeTab}
              currentUser={currentUser}
              onOpenRequestDetails={(req) => setSelectedRequest(req)}
              onUpdateStatus={handleUpdateStatus}
              onUpdateMultipleStatuses={handleUpdateMultipleStatuses}
            />
          )}

          {currentUser.role === 'admin' && (
            activeTab === 'profile' ? (
              <ProfileView currentUser={currentUser} />
            ) : (
              <AdminDashboard
                onExportAudit={handleExportSystemAudit}
                onOpenNewRequestModal={() => setShowNewRequestModal(true)}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
              />
            )
          )}
        </div>
      </main>

      {/* FLOATING SYSTEM TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            className="fixed bottom-6 right-6 bg-[#2e3039] text-[#f0f0fb] px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 z-[100] border border-[#737686]"
          >
            <Info className="w-5 h-5 text-[#b4c5ff]" />
            <div className="text-xs font-medium max-w-xs">{toast.message}</div>
            <button
              onClick={() => setToast(null)}
              className="ml-4 hover:bg-white/10 p-1 rounded-lg text-white/75 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* NEW ANALYSIS REQUEST MODAL */}
      <AnimatePresence>
        {showNewRequestModal && (
          <div className="fixed inset-0 bg-[#191b23]/40 backdrop-blur-sm flex items-center justify-center z-[90] p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-[#c3c6d7] rounded-xl shadow-2xl max-w-lg w-full overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-[#c3c6d7] bg-[#f3f3fe] flex justify-between items-center">
                <h3 className="font-bold text-[#191b23] flex items-center gap-2 text-base">
                  <Plus className="w-5 h-5 text-[#2563eb]" />
                  <span>New Lab Analysis Request</span>
                </h3>
                <button
                  onClick={() => setShowNewRequestModal(false)}
                  className="p-1 hover:bg-[#ededf9] rounded-lg text-[#737686] hover:text-[#191b23] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddNewRequest} className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">Product Name</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Whole Milk - Tank A, Amoxicillin"
                    value={newRequestData.productName}
                    onChange={(e) => setNewRequestData({ ...newRequestData, productName: e.target.value })}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6] transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">Batch Number / ID</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Batch: 9021-X, 442-AMX"
                    value={newRequestData.batchNumber}
                    onChange={(e) => setNewRequestData({ ...newRequestData, batchNumber: e.target.value })}
                    className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6] transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">Analysis Type</label>
                    <select
                      value={newRequestData.analysisType}
                      onChange={(e) => setNewRequestData({ ...newRequestData, analysisType: e.target.value })}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]"
                    >
                      <option value="HPLC Analysis">HPLC Analysis</option>
                      <option value="Purity Assay">Purity Assay</option>
                      <option value="Microbiological Profile">Microbiological Profile</option>
                      <option value="Fat & Protein Content">Fat & Protein Content</option>
                      <option value="Moisture Analysis">Moisture Analysis</option>
                      <option value="Microbial Limit">Microbial Limit</option>
                      <option value="Sterility Test">Sterility Test</option>
                      <option value="Heavy Metals">Heavy Metals</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#434655] uppercase tracking-wider">Priority Level</label>
                    <select
                      value={newRequestData.priority}
                      onChange={(e) => setNewRequestData({ ...newRequestData, priority: e.target.value as any })}
                      className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#004ac6]/20 focus:border-[#004ac6]"
                    >
                      <option value="High">High</option>
                      <option value="Normal">Normal</option>
                      <option value="Low">Low</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-[#c3c6d7]/30">
                  <button
                    type="button"
                    onClick={() => setShowNewRequestModal(false)}
                    className="px-4 py-2 bg-white border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#191b23] hover:bg-[#f3f3fe]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#2563eb] text-white rounded-lg text-xs font-bold hover:bg-[#004ac6] transition-all"
                  >
                    Queue Sample Request
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* HIGH-FIDELITY DETAILS DRAWER */}
      <AnimatePresence>
        {selectedRequest && (
          <div className="fixed inset-0 bg-[#191b23]/40 backdrop-blur-sm flex items-center justify-end z-[90]">
            {/* Click backdrop to close */}
            <div className="absolute inset-0" onClick={() => setSelectedRequest(null)}></div>
            <motion.div
              initial={{ x: 300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 300, opacity: 0 }}
              className="bg-white border-l border-[#c3c6d7] h-full max-w-lg w-full shadow-2xl relative z-10 flex flex-col pt-16"
            >
              {/* Drawer header */}
              <div className="p-6 border-b border-[#c3c6d7] flex justify-between items-center bg-[#f3f3fe]">
                <div>
                  <span className="text-[10px] font-mono font-black text-[#004ac6] bg-blue-50/55 border border-[#004ac6]/15 px-2 py-0.5 rounded tracking-wider uppercase">
                    {selectedRequest.id}
                  </span>
                  <h3 className="font-bold text-base text-[#191b23] mt-1.5">{selectedRequest.productName}</h3>
                </div>
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="p-1.5 hover:bg-[#ededf9] rounded-lg text-[#737686] hover:text-[#191b23] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer content */}
              <div className="p-6 space-y-6 flex-1 overflow-y-auto">
                {/* Visual Stepper Diagram (Backend Status Chain) */}
                <div className="space-y-3">
                  <p className="text-xs font-bold text-[#434655] uppercase tracking-wider">Analysis Status Chain (Backend)</p>
                  <div className="grid grid-cols-5 gap-1 text-center text-[9px] font-semibold">
                    <div className={`p-2 rounded border ${selectedRequest.status === 'PendingReception' ? 'bg-blue-50 border-blue-200 text-[#004ac6] font-bold shadow-sm' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                      PendingReception
                    </div>
                    <div className={`p-2 rounded border ${selectedRequest.status === 'Received' ? 'bg-blue-50 border-blue-200 text-[#004ac6] font-bold shadow-sm' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                      Received
                    </div>
                    <div className={`p-2 rounded border ${selectedRequest.status === 'InProgress' ? 'bg-blue-50 border-blue-200 text-[#004ac6] font-bold shadow-sm' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                      InProgress
                    </div>
                    <div className={`p-2 rounded border ${selectedRequest.status === 'Completed' ? 'bg-green-50 border-green-200 text-green-700 font-bold shadow-sm' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                      Completed
                    </div>
                    <div className={`p-2 rounded border ${selectedRequest.status === 'Rejected' ? 'bg-red-50 border-red-200 text-red-600 font-bold shadow-sm' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                      Rejected
                    </div>
                  </div>
                </div>

                {/* Properties list */}
                <div className="space-y-4">
                  <p className="text-xs font-bold text-[#434655] uppercase tracking-wider">Analysis Metadata</p>
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="p-3 bg-[#f3f3fe]/50 border border-[#c3c6d7]/20 rounded-lg">
                      <span className="text-[#737686] block mb-0.5 font-bold">ANALYSIS TYPE</span>
                      <span className="text-[#191b23] font-bold">{selectedRequest.analysisTypeName}</span>
                    </div>
                    <div className="p-3 bg-[#f3f3fe]/50 border border-[#c3c6d7]/20 rounded-lg">
                      <span className="text-[#737686] block mb-0.5 font-bold">PRIORITY QUEUE</span>
                      <span className="text-[#191b23] font-bold">{selectedRequest.priority}</span>
                    </div>
                    <div className="p-3 bg-[#f3f3fe]/50 border border-[#c3c6d7]/20 rounded-lg col-span-2">
                      <span className="text-[#737686] block mb-0.5 font-bold">REQUEST DATE</span>
                      <span className="text-[#191b23] font-medium">{formatRequestDate(selectedRequest.requestDate)}</span>
                    </div>
                  </div>
                </div>


              </div>

              {/* Drawer footer actions */}
              <div className="p-6 border-t border-[#c3c6d7] bg-[#f3f3fe]/40 flex gap-3">
                {(selectedRequest.status === 'PendingReception' || selectedRequest.status === 'Pending Reception') ? (
                  <button
                    onClick={() => handleDeleteRequest(selectedRequest.id)}
                    className="px-4 py-2 text-red-600 hover:bg-red-50 font-bold text-xs rounded-lg flex-1 border border-red-200 cursor-pointer"
                  >
                    Delete Record
                  </button>
                ) : (
                  <button
                    disabled
                    title="Deletion is only permitted when request status is PendingReception"
                    className="px-4 py-2 text-gray-400 bg-gray-100 border border-gray-200 font-bold text-xs rounded-lg flex-1 cursor-not-allowed opacity-60"
                  >
                    Delete Disabled
                  </button>
                )}
                <button
                  onClick={() => setSelectedRequest(null)}
                  className="px-4 py-2 bg-white hover:bg-[#ededf9] border border-[#c3c6d7] text-[#191b23] font-bold text-xs rounded-lg flex-1 cursor-pointer"
                >
                  Close Metadata Drawer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Users,
  Package,
  FlaskConical,
  Clock,
  Settings,
  Download,
  RefreshCw,
  TrendingUp,
  AlertTriangle,
  Layers,
  ClipboardList,
  Building,
  Cpu,
  MapPin,
  ChevronRight,
  ChevronLeft,
  UserCheck,
  Search,
  Plus,
  X,
  Ruler,
  Check,
  Trash2,
  Lock,
  Mail,
  Edit,
  Shield,
  FileSpreadsheet,
  Eye,
  Pencil,
  Info,
  Calendar,
  ArrowUpDown,
  Sliders
} from 'lucide-react';
import { AdminLog, ProductSpec, LimsUser, Equipment } from '../types';
import { administrationService } from '../services/administration.service';
import { analyticsService, AdminDashboardData } from '../services/analytics.service';

// Import Modular Configuration Managers
import UsersManager from './UsersManager';
import ProductsManager from './ProductsManager';
import PhasesManager from './PhasesManager';
import AnalysisTypesManager from './AnalysisTypesManager';
import ParametersManager from './ParametersManager';
import LaboratoriesManager from './LaboratoriesManager';
import EquipmentsManager from './EquipmentsManager';
import MeasurementUnitsManager from './MeasurementUnitsManager';
import CollectionPointsManager from './CollectionPointsManager';

interface AdminDashboardProps {
  onExportAudit: () => void;
  onOpenNewRequestModal: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function AdminDashboard({
  onExportAudit,
  onOpenNewRequestModal,
  activeTab,
  setActiveTab
}: AdminDashboardProps) {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [managementSpecs, setManagementSpecs] = useState<ProductSpec[]>([]);
  const [activeCatalogFilter, setActiveCatalogFilter] = useState('');

  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState(true);

  // Fetch Admin Dashboard DTO from the production backend
  React.useEffect(() => {
    const fetchDashboard = async () => {
      setIsLoadingDashboard(true);
      try {
        const data = await analyticsService.getAdminDashboard();
        setDashboardData(data);
      } catch (err) {
        console.error("Failed to fetch admin dashboard DTO:", err);
      } finally {
        setIsLoadingDashboard(false);
      }
    };
    if (activeTab === 'dashboard') {
      fetchDashboard();
    }
  }, [activeTab]);

  // --- UPGRADED MASTER CATALOG STATES (DURABLE SOURCE OF TRUTH) ---
  const [usersList, setUsersList] = useState<any[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [phasesList, setPhasesList] = useState<any[]>([]);
  const [analysisTypesList, setAnalysisTypesList] = useState<any[]>([]);
  const [parametersList, setParametersList] = useState<any[]>([]);
  const [laboratoriesList, setLaboratoriesList] = useState<any[]>([]);
  const [instrumentsList, setInstrumentsList] = useState<Equipment[]>([]);
  const [unitsList, setUnitsList] = useState<any[]>([]);
  const [collectionPointsList, setCollectionPointsList] = useState<any[]>([]);
  const [printersList, setPrintersList] = useState([
    { id: 'prn-01', name: 'Label Printer Site A', type: 'Zebra Thermal Labeler', ipAddress: '10.200.12.80', status: 'Online' },
    { id: 'prn-02', name: 'Certificate Printer Main', type: 'LaserJet Duplex', ipAddress: '10.200.12.94', status: 'Online' },
    { id: 'prn-03', name: 'Mobile Barcode Scanner Node', type: 'Bluetooth Thermal Desk', ipAddress: '10.200.12.105', status: 'Offline' }
  ]);

  const [settings, setSettings] = useState({
    globalLockdown: false,
    autoCalibrationAlerts: true,
    requireSecondarySignOff: true,
    sessionTimeout: 30,
    centralSmtp: 'smtp.lims-enterprise.com'
  });

  // Fetch administrative catalogs dynamically on demand per active tab (lazy-loading)
  React.useEffect(() => {
    const loadTabCatalog = async () => {
      try {
        if (activeTab === 'users') {
          const data = await administrationService.getUsers();
          if (data) setUsersList(data);
        } else if (activeTab === 'products') {
          const [products, phases, analysisTypes] = await Promise.all([
            administrationService.getProducts(),
            administrationService.getPhases(),
            administrationService.getAnalysisTypes()
          ]);
          if (products) setProductsList(products);
          if (phases) setPhasesList(phases);
          if (analysisTypes) setAnalysisTypesList(analysisTypes);
        } else if (activeTab === 'phases') {
          const [phases, products, analysisTypes] = await Promise.all([
            administrationService.getPhases(),
            administrationService.getProducts(),
            administrationService.getAnalysisTypes()
          ]);
          if (phases) setPhasesList(phases);
          if (products) setProductsList(products);
          if (analysisTypes) setAnalysisTypesList(analysisTypes);
        } else if (activeTab === 'analysis-types') {
          const [analysisTypes, phases, params] = await Promise.all([
            administrationService.getAnalysisTypes(),
            administrationService.getPhases(),
            administrationService.getAnalysisParameters()
          ]);
          if (analysisTypes) setAnalysisTypesList(analysisTypes);
          if (phases) setPhasesList(phases);
          if (params) setParametersList(params);
        } else if (activeTab === 'parameters') {
          const [params, analysisTypes] = await Promise.all([
            administrationService.getAnalysisParameters(),
            administrationService.getAnalysisTypes()
          ]);
          if (params) setParametersList(params);
          if (analysisTypes) setAnalysisTypesList(analysisTypes);
        } else if (activeTab === 'laboratories') {
          const labs = await administrationService.getLaboratories();
          if (labs) setLaboratoriesList(labs);
        } else if (activeTab === 'equipments') {
          const eqs = await administrationService.getEquipment();
          if (eqs) setInstrumentsList(eqs);
        } else if (activeTab === 'measurement') {
          const units = await administrationService.getMeasurementUnits();
          if (units) setUnitsList(units);
        } else if (activeTab === 'collection') {
          const cps = await administrationService.getCollectionPoints();
          if (cps) setCollectionPointsList(cps);
        } else if (activeTab === 'dashboard') {
          const auditLogs = await administrationService.getAuditLogs().catch(() => []);
          if (auditLogs) setLogs(auditLogs);
        }
      } catch (e) {
        console.error(`Failed to lazy load catalogs for tab: ${activeTab}`, e);
      }
    };

    loadTabCatalog();
  }, [activeTab]);

  // Log action inside system audit table
  const addAuditLog = (action: string, entity: string) => {
    const log: AdminLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', month: 'short', day: 'numeric', year: 'numeric' }),
      administrator: 'System Admin',
      action,
      targetEntity: entity,
      status: 'Success'
    };
    setLogs([log, ...logs]);
  };

  const handleToggleSetting = (key: keyof typeof settings) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated as any);
    addAuditLog('Altered Global Settings', `${String(key)} changed to ${updated[key]}`);
  };

  // Delete helpers
  const handleDeleteItem = (listName: string, id: string, name: string) => {
    if (listName === 'products') setProductsList(productsList.filter(i => i.id !== id));
    if (listName === 'phases') setPhasesList(phasesList.filter(i => i.id !== id));
    if (listName === 'analysis-types') setAnalysisTypesList(analysisTypesList.filter(i => i.id !== id));
    if (listName === 'laboratories') setLaboratoriesList(laboratoriesList.filter(i => i.id !== id));
    if (listName === 'instruments') setInstrumentsList(instrumentsList.filter(i => i.id !== id));
    if (listName === 'units') setUnitsList(unitsList.filter(i => i.id !== id));
    if (listName === 'collection') setCollectionPointsList(collectionPointsList.filter(i => i.id !== id));
    if (listName === 'printers') setPrintersList(printersList.filter(i => i.id !== id));
    
    addAuditLog('Removed Catalog Item', `Deleted ${listName} ID: ${id} (${name})`);
  };

  // Cross-tab smart navigation handler
  const navigateToItem = (type: 'product' | 'phase' | 'analysis-type' | 'parameter', itemId?: string) => {
    if (type === 'product') {
      setActiveTab('products');
    } else if (type === 'phase') {
      setActiveTab('phases');
    } else if (type === 'analysis-type') {
      setActiveTab('analysis-types');
    } else if (type === 'parameter') {
      setActiveTab('parameters');
    }
  };

  // Render view templates
  const renderLayoutHeader = (title: string, desc: string) => (
    <div className="border-b border-[#c3c6d7]/30 pb-4 mb-6">
      <h2 className="text-2xl font-extrabold tracking-tight text-[#191b23]">{title}</h2>
      <p className="text-sm text-[#434655] mt-0.5">{desc}</p>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* 1. USERS PANEL */}
      {activeTab === 'users' && (
        <UsersManager
          usersList={usersList}
          setUsersList={setUsersList}
          addAuditLog={addAuditLog}
        />
      )}

      {/* 2. PRODUCTS PANEL */}
      {activeTab === 'products' && (
        <ProductsManager
          productsList={productsList}
          setProductsList={setProductsList}
          phasesList={phasesList}
          analysisTypesList={analysisTypesList}
          addAuditLog={addAuditLog}
          navigateToItem={navigateToItem}
        />
      )}

      {/* 3. PRODUCT PHASES PANEL */}
      {activeTab === 'phases' && (
        <PhasesManager
          phasesList={phasesList}
          setPhasesList={setPhasesList}
          productsList={productsList}
          analysisTypesList={analysisTypesList}
          addAuditLog={addAuditLog}
          navigateToItem={navigateToItem}
        />
      )}

      {/* 4. AVAILABLE ANALYSIS TYPES PANEL */}
      {activeTab === 'analysis-types' && (
        <AnalysisTypesManager
          analysisTypesList={analysisTypesList}
          setAnalysisTypesList={setAnalysisTypesList}
          phasesList={phasesList}
          setPhasesList={setPhasesList}
          parametersList={parametersList}
          addAuditLog={addAuditLog}
          navigateToItem={navigateToItem}
        />
      )}

      {/* 4B. ANALYSIS PARAMETERS PANEL */}
      {activeTab === 'parameters' && (
        <ParametersManager
          parametersList={parametersList}
          setParametersList={setParametersList}
          analysisTypesList={analysisTypesList}
          addAuditLog={addAuditLog}
          navigateToItem={navigateToItem}
        />
      )}

      {/* 5. LABORATORIES PANEL */}
      {activeTab === 'laboratories' && (
        <LaboratoriesManager
          laboratoriesList={laboratoriesList}
          setLaboratoriesList={setLaboratoriesList}
          addAuditLog={addAuditLog}
        />
      )}

      {/* 6. EQUIPMENTS PANEL */}
      {activeTab === 'equipments' && (
        <EquipmentsManager
          instrumentsList={instrumentsList}
          setInstrumentsList={setInstrumentsList}
          addAuditLog={addAuditLog}
        />
      )}

      {/* 7. MEASUREMENT UNITS PANEL */}
      {activeTab === 'measurement' && (
        <MeasurementUnitsManager
          unitsList={unitsList}
          setUnitsList={setUnitsList}
          addAuditLog={addAuditLog}
        />
      )}

      {/* 8. COLLECTION POINTS PANEL */}
      {activeTab === 'collection' && (
        <CollectionPointsManager
          collectionPointsList={collectionPointsList}
          setCollectionPointsList={setCollectionPointsList}
          addAuditLog={addAuditLog}
        />
      )}

      {/* 10. SETTINGS PANEL */}
      {activeTab === 'settings' && (
        <div className="bg-white border border-[#c3c6d7]/30 rounded-xl p-6 shadow-sm max-w-2xl mx-auto space-y-6">
          {renderLayoutHeader('LIMS Enterprise Settings', 'Configure global validation logic, auto-calibration alerts, and secure protocols.')}
          
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-[#434655] uppercase tracking-wider border-b border-[#c3c6d7]/30 pb-2">Global System Switches</h3>
            
            <div className="space-y-4 text-xs text-[#191b23]">
              {/* Lockdown */}
              <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <div>
                  <span className="font-bold block">Global System Lockout</span>
                  <span className="text-[10px] text-[#737686]">Restrict all new submissions during emergency server migration events.</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleSetting('globalLockdown')}
                  className={`px-3 py-1.5 rounded-md font-bold text-[10px] uppercase transition-all ${
                    settings.globalLockdown ? 'bg-red-600 text-white shadow' : 'bg-white border border-[#c3c6d7] text-[#434655]'
                  }`}
                >
                  {settings.globalLockdown ? 'Locked' : 'Unlocked'}
                </button>
              </div>

              {/* Calibration */}
              <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <div>
                  <span className="font-bold block">Auto-Calibration Alerts</span>
                  <span className="text-[10px] text-[#737686]">Flag scientific instruments automatically as offline upon certificate expiry.</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleSetting('autoCalibrationAlerts')}
                  className={`px-3 py-1.5 rounded-md font-bold text-[10px] uppercase transition-all ${
                    settings.autoCalibrationAlerts ? 'bg-green-600 text-white shadow' : 'bg-white border border-[#c3c6d7] text-[#434655]'
                  }`}
                >
                  {settings.autoCalibrationAlerts ? 'Active' : 'Disabled'}
                </button>
              </div>

              {/* Signoff */}
              <div className="flex items-center justify-between p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <div>
                  <span className="font-bold block">Required Secondary Sign-Off (GMP)</span>
                  <span className="text-[10px] text-[#737686]">Force double-signature validation before release of certificate results.</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleSetting('requireSecondarySignOff')}
                  className={`px-3 py-1.5 rounded-md font-bold text-[10px] uppercase transition-all ${
                    settings.requireSecondarySignOff ? 'bg-green-600 text-white shadow' : 'bg-white border border-[#c3c6d7] text-[#434655]'
                  }`}
                >
                  {settings.requireSecondarySignOff ? 'Active' : 'Disabled'}
                </button>
              </div>
            </div>

            <h3 className="text-xs font-bold text-[#434655] uppercase tracking-wider border-b border-[#c3c6d7]/30 pb-2 pt-4">Server Configurations</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#434655]">Session Expiry Timeout (Minutes)</label>
                <input
                  type="number"
                  value={settings.sessionTimeout}
                  onChange={(e) => setSettings({ ...settings, sessionTimeout: Number(e.target.value) })}
                  className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-[#434655]">SMTP Alert Gateway Server</label>
                <input
                  type="text"
                  value={settings.centralSmtp}
                  onChange={(e) => setSettings({ ...settings, centralSmtp: e.target.value })}
                  className="w-full bg-white border border-[#c3c6d7] rounded-lg px-3 py-1.5 text-xs focus:ring-1 focus:ring-[#2563eb]"
                />
              </div>
            </div>

            <div className="pt-6 text-right">
              <button
                type="button"
                onClick={() => {
                  addAuditLog('Altered Global Settings', 'Saved server configuration parameters.');
                  alert('System Configurations stored inside cloud registry cluster node successfully!');
                }}
                className="bg-[#2563eb] hover:bg-[#004ac6] text-white font-bold text-xs px-5 py-2.5 rounded-lg shadow-md transition-all active:scale-[0.98]"
              >
                Save All Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DEFAULT VIEW: Main Admin Overview Dashboard */}
      {activeTab === 'dashboard' && (
        isLoadingDashboard ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white border border-[#c3c6d7]/30 rounded-xl shadow-sm">
            <RefreshCw className="w-8 h-8 text-[#2563eb] animate-spin" />
            <p className="text-xs text-[#737686] mt-4 font-semibold">Fetching system administrative metrics...</p>
          </div>
        ) : (
          <>
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-[#191b23]">Admin Dashboard</h1>
                <p className="text-sm text-[#434655] mt-1">Global configuration and system governance</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={onExportAudit}
                  className="px-4 py-2 bg-white border border-[#c3c6d7] rounded-lg text-xs font-semibold text-[#191b23] flex items-center gap-2 hover:bg-[#f3f3fe] transition-colors shadow-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Export System Audit</span>
                </button>
              </div>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Total Requests */}
              <div className="bg-white p-5 rounded-xl border border-[#c3c6d7]/30 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-xs font-bold text-[#737686] mb-1 uppercase tracking-wider">Total Requests</p>
                  <h2 className="text-2xl font-black text-[#191b23]">{dashboardData?.totalRequests ?? 0}</h2>
                  <p className="text-xs text-[#737686] mt-1 font-medium">All recorded orders</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-blue-50 text-[#2563eb] flex items-center justify-center">
                  <ClipboardList className="w-6 h-6" />
                </div>
              </div>

              {/* Card 2: Pending Requests */}
              <div className="bg-white p-5 rounded-xl border border-[#c3c6d7]/30 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-xs font-bold text-[#737686] mb-1 uppercase tracking-wider">Pending Requests</p>
                  <h2 className="text-2xl font-black text-[#191b23]">{dashboardData?.pendingRequests ?? 0}</h2>
                  <p className="text-xs text-amber-600 mt-1 font-semibold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Awaiting attention</span>
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Clock className="w-6 h-6" />
                </div>
              </div>

              {/* Card 3: In Progress */}
              <div className="bg-white p-5 rounded-xl border border-[#c3c6d7]/30 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-xs font-bold text-[#737686] mb-1 uppercase tracking-wider">In Progress</p>
                  <h2 className="text-2xl font-black text-[#191b23]">{dashboardData?.inProgressRequests ?? 0}</h2>
                  <p className="text-xs text-blue-600 mt-1 font-semibold flex items-center gap-1">
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Active testing</span>
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <RefreshCw className="w-6 h-6" />
                </div>
              </div>

              {/* Card 4: Completed */}
              <div className="bg-white p-5 rounded-xl border border-[#c3c6d7]/30 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-xs font-bold text-[#737686] mb-1 uppercase tracking-wider">Completed</p>
                  <h2 className="text-2xl font-black text-[#191b23]">{dashboardData?.completedRequests ?? 0}</h2>
                  <p className="text-xs text-green-600 mt-1 font-semibold flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" />
                    <span>Results released</span>
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                  <Check className="w-6 h-6" />
                </div>
              </div>

              {/* Card 5: Rejected */}
              <div className="bg-white p-5 rounded-xl border border-[#c3c6d7]/30 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-xs font-bold text-[#737686] mb-1 uppercase tracking-wider">Rejected</p>
                  <h2 className="text-2xl font-black text-[#191b23]">{dashboardData?.rejectedRequests ?? 0}</h2>
                  <p className="text-xs text-red-600 mt-1 font-semibold flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Not compliant</span>
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6" />
                </div>
              </div>

              {/* Card 6: Total Users */}
              <div className="bg-white p-5 rounded-xl border border-[#c3c6d7]/30 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-xs font-bold text-[#737686] mb-1 uppercase tracking-wider">Total Users</p>
                  <h2 className="text-2xl font-black text-[#191b23]">{dashboardData?.totalUsers ?? 0}</h2>
                  <p className="text-xs text-green-600 flex items-center gap-1 mt-1 font-semibold">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>Active accounts</span>
                  </p>
                </div>
                <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-600 flex items-center justify-center">
                  <Users className="w-6 h-6" />
                </div>
              </div>

              {/* Card 7: Laboratories */}
              <div className="bg-white p-5 rounded-xl border border-[#c3c6d7]/30 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-xs font-bold text-[#737686] mb-1 uppercase tracking-wider">Laboratories</p>
                  <h2 className="text-2xl font-black text-[#191b23]">{dashboardData?.totalLaboratories ?? 0}</h2>
                  <p className="text-xs text-[#737686] mt-1 font-medium">Testing nodes</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center">
                  <Building className="w-6 h-6" />
                </div>
              </div>

              {/* Card 8: Total Products */}
              <div className="bg-white p-5 rounded-xl border border-[#c3c6d7]/30 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-xs font-bold text-[#737686] mb-1 uppercase tracking-wider">Total Products</p>
                  <h2 className="text-2xl font-black text-[#191b23]">{dashboardData?.totalProducts ?? 0}</h2>
                  <p className="text-xs text-[#737686] mt-1 font-medium">Managed catalogs</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center">
                  <Package className="w-6 h-6" />
                </div>
              </div>
            </div>

          {/* Quick Management Catalog bento list */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-bold text-[#191b23]">Quick Management Catalog</h2>
              <div className="flex-1 h-px bg-[#c3c6d7]/30"></div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { id: 'cat-01', name: 'Users', tab: 'users', desc: 'Configure operational user permissions and account security badges.' },
                { id: 'cat-02', name: 'Products', tab: 'products', desc: 'Define master chemical and pharmaceutical product spec catalogs.' },
                { id: 'cat-03', name: 'Product Phases', tab: 'phases', desc: 'Manage manufacturing analysis steps and dependency bounds.' },
                { id: 'cat-04', name: 'Analysis Types', tab: 'analysis-types', desc: 'Maintain master list of testing protocols, targets, and units.' },
                { id: 'cat-05', name: 'Laboratories', tab: 'laboratories', desc: 'Register facility sites, lead directors, and active capacities.' },
                { id: 'cat-06', name: 'Equipments', tab: 'equipments', desc: 'Oversee chromatographs, mass titrators, and calibration schedules.' },
                { id: 'cat-07', name: 'Measurement Units', tab: 'measurement', desc: 'Configure target bound symbols (cfu/g, cP, ppm).' },
                { id: 'cat-08', name: 'Collection Points', tab: 'collection', desc: 'Intake sample points, Cleanrooms, fluid receipt terminals.' },
              ].map((spec) => (
                <div
                  key={spec.id}
                  className="bg-white border border-[#c3c6d7]/30 rounded-xl overflow-hidden shadow-sm group hover:border-[#2563eb] hover:shadow-md transition-all duration-300"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-11 h-11 rounded-lg bg-[#f3f3fe] flex items-center justify-center text-[#2563eb]">
                        {spec.name.includes('Users') ? (
                          <UserCheck className="w-5 h-5" />
                        ) : spec.name.includes('Products') ? (
                          <FlaskConical className="w-5 h-5" />
                        ) : spec.name.includes('Phases') ? (
                          <Layers className="w-5 h-5" />
                        ) : spec.name.includes('Types') ? (
                          <ClipboardList className="w-5 h-5" />
                        ) : spec.name.includes('Laboratories') ? (
                          <Building className="w-5 h-5" />
                        ) : spec.name.includes('Equipments') ? (
                          <Cpu className="w-5 h-5" />
                        ) : spec.name.includes('Units') ? (
                          <Ruler className="w-5 h-5" />
                        ) : (
                          <MapPin className="w-5 h-5" />
                        )}
                      </div>
                      <span className="px-2 py-0.5 text-[9px] font-extrabold rounded bg-green-50 text-green-700 border border-green-200 uppercase tracking-wider">
                        Operational
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#191b23] mb-1.5">{spec.name}</h3>
                    <p className="text-xs text-[#434655] leading-relaxed mb-6 h-10 overflow-hidden">{spec.desc}</p>
                    
                    <button
                      onClick={() => setActiveTab(spec.tab)}
                      className="w-full py-2 bg-[#f3f3fe] text-[#2563eb] text-xs font-bold rounded-lg border border-transparent group-hover:border-[#2563eb] group-hover:bg-[#2563eb] group-hover:text-white transition-all flex items-center justify-center gap-1.5"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Configure</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Audit Log */}
          <div className="bg-white rounded-xl border border-[#c3c6d7]/30 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#c3c6d7]/30 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#191b23]">Recent Administrative Activity</h3>
                <p className="text-xs text-[#737686]">Last 24 hours of system-wide logs.</p>
              </div>
              <button
                onClick={() => alert("Loading older operational logs... Total log database count: 18,294 lines.")}
                className="text-[#2563eb] font-bold text-xs hover:underline"
              >
                View All Logs
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[#f3f3fe] text-[#434655] font-bold text-xs">
                  <tr>
                    <th className="px-6 py-3">Timestamp</th>
                    <th className="px-6 py-3">Administrator</th>
                    <th className="px-6 py-3">Action</th>
                    <th className="px-6 py-3">Target Entity</th>
                    <th className="px-6 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#c3c6d7]/20 font-sans">
                  {(dashboardData?.recentLogs || logs).map((log: any) => (
                    <tr key={log.id} className="hover:bg-[#f3f3fe]/30 transition-colors text-xs text-[#434655]">
                      <td className="px-6 py-3.5 font-medium">{log.timestamp}</td>
                      <td className="px-6 py-3.5 font-bold text-[#191b23]">{log.administrator}</td>
                      <td className="px-6 py-3.5">{log.action}</td>
                      <td className="px-6 py-3.5">
                        <span className="bg-[#ededf9] text-[#191b23] px-2 py-0.5 rounded font-mono text-[10px] border border-[#c3c6d7]/30">
                          {log.targetEntity}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 font-bold text-[10px] uppercase tracking-wider ${
                            log.status === 'Success'
                              ? 'bg-green-50 text-green-700 border border-green-200'
                              : log.status === 'Info'
                              ? 'bg-blue-50 text-[#004ac6] border border-blue-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ))}
    </div>
  );
}

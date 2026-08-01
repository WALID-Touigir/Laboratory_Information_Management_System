/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  ChevronDown,
  Clock,
  Inbox,
  FlaskConical,
  CheckCircle,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowLeft,
  ArrowRight,
  Edit,
  PlusCircle,
  ClipboardList,
  Layers,
  MapPin,
  Check,
  FileText
} from 'lucide-react';
import { LabRequest, Product, ProductPhase, AnalysisType, CollectionPoint } from '../types';
import { productsService } from '../services/products.service';
import { administrationService } from '../services/administration.service';
import { sampleRequestService } from '../services/sampleRequest.service';

interface NewRequestWizardProps {
  onSuccess: (request: LabRequest) => void;
  onCancel: () => void;
}

export default function NewRequestWizard({ onSuccess, onCancel }: NewRequestWizardProps) {
  // Selected object tracking
  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [selectedProductName, setSelectedProductName] = useState<string>('');
  
  const [selectedPhaseId, setSelectedPhaseId] = useState<number | null>(null);
  const [selectedPhaseName, setSelectedPhaseName] = useState<string>('');

  const [selectedAnalysisTypeId, setSelectedAnalysisTypeId] = useState<number | null>(null);
  const [selectedAnalysisTypeName, setSelectedAnalysisTypeName] = useState<string>('');

  const [selectedCollectionPointId, setSelectedCollectionPointId] = useState<number | null>(null);
  const [selectedCollectionPointName, setSelectedCollectionPointName] = useState<string>('');

  // Dropdown open states
  const [isProductOpen, setIsProductOpen] = useState(false);
  const [isPhaseOpen, setIsPhaseOpen] = useState(false);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  const [isPointOpen, setIsPointOpen] = useState(false);

  // Search input state
  const [productSearch, setProductSearch] = useState('');

  // Additional request info states
  const [priority, setPriority] = useState<'High' | 'Normal' | 'Low'>('Normal');
  const [notes, setNotes] = useState('');

  // Workflow steps
  const [isReviewing, setIsReviewing] = useState(false);
  const [createdRequest, setCreatedRequest] = useState<any | null>(null);

  // Dynamic state loaded from backend
  const [products, setProducts] = useState<Product[]>([]);
  const [phases, setPhases] = useState<ProductPhase[]>([]);
  const [analyses, setAnalysisTypes] = useState<AnalysisType[]>([]);
  const [collectionPoints, setCollectionPoints] = useState<CollectionPoint[]>([]);

  // Load initial products and collection points on mount
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [prods, pts] = await Promise.all([
          productsService.getAllProducts(),
          administrationService.getCollectionPoints()
        ]);
        setProducts(prods || []);
        setCollectionPoints(pts || []);
        
        // Auto-select first collection point if available from backend DTO list
        if (pts && pts.length > 0) {
          setSelectedCollectionPointId(pts[0].id);
          setSelectedCollectionPointName(pts[0].name);
        }
      } catch (err) {
        console.error("Failed to load initial wizard data:", err);
      }
    };
    loadInitialData();
  }, []);

  // Filter products based on search term
  const filteredProducts = products.filter((prod) =>
    prod.name.toLowerCase().includes(productSearch.toLowerCase())
  );

  const availablePhases = phases;
  const availableAnalyses = analyses;

  const handleProductSelect = async (prod: Product) => {
    setSelectedProductId(prod.id);
    setSelectedProductName(prod.name);
    setSelectedPhaseId(null);
    setSelectedPhaseName('');
    setSelectedAnalysisTypeId(null);
    setSelectedAnalysisTypeName('');
    setAnalysisTypes([]);
    
    try {
      const phs = await productsService.getProductPhases(prod.id);
      setPhases(phs || []);
    } catch (err) {
      console.error("Failed to fetch product phases:", err);
      setPhases([]);
    }
  };

  const handlePhaseSelect = async (phase: ProductPhase) => {
    setSelectedPhaseId(phase.id);
    setSelectedPhaseName(phase.name);
    setSelectedAnalysisTypeId(null);
    setSelectedAnalysisTypeName('');
    
    try {
      const ans = await productsService.getAnalysisTypesForPhase(phase.id);
      setAnalysisTypes(ans || []);
    } catch (err) {
      console.error("Failed to fetch analysis types:", err);
      setAnalysisTypes([]);
    }
  };

  const handleAnalysisSelect = (analysis: AnalysisType) => {
    setSelectedAnalysisTypeId(analysis.id);
    setSelectedAnalysisTypeName(analysis.name);
  };

  const handleCollectionPointSelect = (pt: CollectionPoint) => {
    setSelectedCollectionPointId(pt.id);
    setSelectedCollectionPointName(pt.name);
  };

  const isFormValid = selectedProductId !== null && selectedPhaseId !== null && selectedAnalysisTypeId !== null;

  const handleNextToReview = () => {
    if (isFormValid) {
      setIsReviewing(true);
    }
  };

  const handleBackToForm = () => {
    setIsReviewing(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid || selectedProductId === null || selectedPhaseId === null || selectedAnalysisTypeId === null) return;

    try {
      const responseDto = await sampleRequestService.create({
        productId: selectedProductId,
        productPhaseId: selectedPhaseId,
        analysisTypeId: selectedAnalysisTypeId,
        collectionPointId: selectedCollectionPointId ?? 0,
        priority: priority,
        notes: notes.trim() !== '' ? notes : undefined
      });

      // Bind directly to backend response DTO with no client-side overrides/derivations
      setCreatedRequest(responseDto);
    } catch (err) {
      console.error("Failed to create request on backend:", err);
    }
  };

  const handleCreateAnother = () => {
    // Reset all selection states
    setSelectedProductId(null);
    setSelectedProductName('');
    setSelectedPhaseId(null);
    setSelectedPhaseName('');
    setSelectedAnalysisTypeId(null);
    setSelectedAnalysisTypeName('');
    setPriority('Normal');
    if (collectionPoints.length > 0) {
      setSelectedCollectionPointId(collectionPoints[0].id);
      setSelectedCollectionPointName(collectionPoints[0].name);
    } else {
      setSelectedCollectionPointId(null);
      setSelectedCollectionPointName('');
    }
    setNotes('');
    setIsReviewing(false);
    setCreatedRequest(null);
  };

  const handleViewRequests = () => {
    if (createdRequest) {
      onSuccess(createdRequest);
    }
  };

  // Render Success Page
  if (createdRequest) {
    return (
      <div className="max-w-xl mx-auto bg-white border border-[#c3c6d7] rounded-xl shadow-xl overflow-hidden mt-6">
        <div className="p-8 text-center space-y-6">
          <div className="inline-flex items-center justify-center p-4 bg-green-50 text-green-600 rounded-full border border-green-200">
            <CheckCircle2 className="w-16 h-16" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-extrabold text-[#191b23]">Request Successfully Created</h2>
            <p className="text-sm text-[#434655]">
              The laboratory analysis request has been logged in the LIMS system queue.
            </p>
          </div>

          <div className="bg-gray-50 border border-[#c3c6d7] rounded-xl p-5 text-left divide-y divide-gray-200 space-y-3.5 text-xs">
            <div className="flex justify-between items-center pt-1">
              <span className="text-[#737686] font-bold uppercase tracking-wider">Assigned Request Number:</span>
              <span className="font-mono font-black text-[#2563eb] text-sm bg-blue-50 px-3 py-1 border border-blue-200 rounded-lg">
                {createdRequest.id}
              </span>
            </div>
            <div className="flex justify-between items-center pt-3.5">
              <span className="text-[#737686] font-bold uppercase tracking-wider">Product:</span>
              <span className="font-semibold text-[#191b23]">{createdRequest.productName}</span>
            </div>
            <div className="flex justify-between items-center pt-3.5">
              <span className="text-[#737686] font-bold uppercase tracking-wider">Product Phase:</span>
              <span className="font-semibold text-[#191b23]">{createdRequest.productPhaseName}</span>
            </div>
            <div className="flex justify-between items-center pt-3.5">
              <span className="text-[#737686] font-bold uppercase tracking-wider">Analysis Type:</span>
              <span className="font-semibold text-gray-900 bg-gray-100 px-2.5 py-0.5 rounded-full text-[10px]">
                {createdRequest.analysisTypeName}
              </span>
            </div>
            <div className="flex justify-between items-center pt-3.5">
              <span className="text-[#737686] font-bold uppercase tracking-wider">Priority:</span>
              <span className={`font-bold px-2 py-0.5 rounded text-[10px] uppercase ${
                createdRequest.priority === 'High'
                  ? 'bg-amber-50 text-amber-700 border border-amber-100'
                  : createdRequest.priority === 'Normal'
                  ? 'bg-blue-50 text-blue-700 border border-blue-100'
                  : 'bg-slate-100 text-slate-700 border border-slate-200'
              }`}>
                {createdRequest.priority}
              </span>
            </div>
            <div className="flex justify-between items-center pt-3.5">
              <span className="text-[#737686] font-bold uppercase tracking-wider">Collection Point:</span>
              <span className="font-semibold text-[#191b23]">{createdRequest.collectionPointName || '—'}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 justify-center pt-4">
            <button
              onClick={handleViewRequests}
              className="px-6 py-2.5 bg-white border border-[#c3c6d7] rounded-xl text-xs font-bold text-[#191b23] hover:bg-gray-50 hover:shadow-sm active:scale-[0.98] transition-all flex items-center gap-1.5"
            >
              <FileText className="w-4 h-4 text-gray-500" />
              <span>View My Requests</span>
            </button>
            <button
              onClick={handleCreateAnother}
              className="px-6 py-2.5 bg-[#2563eb] text-white rounded-xl text-xs font-bold hover:bg-[#004ac6] hover:shadow-lg active:scale-[0.98] transition-all flex items-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Another Request</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto mt-4">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* LEFT COLUMN: ACTIVE INTERFACE (FORM OR REVIEW) */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {!isReviewing ? (
              <motion.div
                key="form-filling"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white border border-[#c3c6d7] rounded-xl shadow-sm overflow-hidden"
              >
                {/* Section Header */}
                <div className="px-6 py-5 border-b border-[#ededf9] bg-[#f8f8fd]">
                  <h3 className="text-base font-bold text-[#191b23] flex items-center gap-2">
                    <FlaskConical className="w-5 h-5 text-[#2563eb]" />
                    <span>LIMS Sample Specification Configuration</span>
                  </h3>
                  <p className="text-xs text-[#737686] mt-0.5">
                    Define the target product, processing stage, and target analysis metrics.
                  </p>
                </div>

                {/* Form fields */}
                <div className="p-6 space-y-6">
                  {/* STEP 1: PRODUCT (SEARCHABLE DROPDOWN) */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-[#434655] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <span>1. Product Selection</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setIsProductOpen(!isProductOpen);
                        setIsPhaseOpen(false);
                        setIsAnalysisOpen(false);
                        setIsPriorityOpen(false);
                        setIsPointOpen(false);
                      }}
                      className="w-full flex items-center justify-between bg-white border border-[#c3c6d7] rounded-xl px-4 py-2.5 text-sm hover:border-gray-400 text-left transition-all focus:outline-none focus:ring-1 focus:ring-[#2563eb] focus:border-[#2563eb]"
                    >
                      <span className={selectedProductName ? 'font-semibold text-gray-900' : 'text-gray-400 font-normal'}>
                        {selectedProductName || 'Select a Product...'}
                      </span>
                      <ChevronDown className={`w-4 h-4 text-[#737686] transition-transform ${isProductOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {isProductOpen && (
                        <>
                          <div className="fixed inset-0 z-40" onClick={() => setIsProductOpen(false)} />
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="absolute z-50 left-0 right-0 mt-1.5 bg-white border border-[#c3c6d7] rounded-xl shadow-xl overflow-hidden max-h-64 flex flex-col"
                          >
                            <div className="p-2 border-b border-[#ededf9] sticky top-0 bg-white flex items-center">
                              <Search className="w-4 h-4 text-gray-400 ml-2 mr-2" />
                              <input
                                type="text"
                                value={productSearch}
                                onChange={(e) => setProductSearch(e.target.value)}
                                placeholder="Search products..."
                                className="w-full py-1.5 pr-8 text-xs focus:outline-none bg-transparent"
                                onClick={(e) => e.stopPropagation()}
                                autoFocus
                              />
                              {productSearch && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setProductSearch('');
                                  }}
                                  className="p-1 hover:bg-gray-100 rounded-full"
                                >
                                  <X className="w-3.5 h-3.5 text-gray-400" />
                                </button>
                              )}
                            </div>
                             <div className="overflow-y-auto p-1 divide-y divide-gray-50">
                              {filteredProducts.map((prod) => (
                                <button
                                  key={prod.id}
                                  type="button"
                                  onClick={() => {
                                    handleProductSelect(prod);
                                    setIsProductOpen(false);
                                  }}
                                  className={`w-full text-left px-4 py-2.5 text-xs rounded-lg transition-colors flex items-center justify-between ${
                                    selectedProductId === prod.id
                                      ? 'bg-blue-50 text-[#004ac6] font-semibold'
                                      : 'text-[#191b23] hover:bg-[#f3f3fe]'
                                  }`}
                                >
                                  <span>{prod.name}</span>
                                  {selectedProductId === prod.id && <CheckCircle className="w-3.5 h-3.5 text-[#2563eb]" />}
                                </button>
                              ))}
                              {filteredProducts.length === 0 && (
                                <div className="p-4 text-xs text-center text-gray-400">
                                  No dairy products matched your query.
                                </div>
                              )}
                            </div>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* STEP 2: PRODUCT PHASE (DISABLED UNTIL PRODUCT SELECTED) */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-[#434655] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <span>2. Product Phase</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      disabled={!selectedProductId}
                      onClick={() => {
                        setIsPhaseOpen(!isPhaseOpen);
                        setIsProductOpen(false);
                        setIsAnalysisOpen(false);
                        setIsPriorityOpen(false);
                        setIsPointOpen(false);
                      }}
                      className={`w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-sm text-left transition-all focus:outline-none focus:ring-1 focus:ring-[#2563eb] focus:border-[#2563eb] border ${
                        !selectedProductId
                          ? 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
                          : 'bg-white border-[#c3c6d7] hover:border-gray-400 text-gray-900'
                      }`}
                    >
                      <span className={selectedPhaseName ? 'font-semibold text-gray-900' : 'text-gray-400 font-normal'}>
                        {selectedPhaseName || (selectedProductId ? 'Select a Product Phase...' : 'Prerequisite: Select product first')}
                      </span>
                      <ChevronDown className={`w-4 h-4 text-[#737686] transition-transform ${isPhaseOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {isPhaseOpen && selectedProductId && (
                        <>
                          <div className="fixed inset-0 z-40" onClick={() => setIsPhaseOpen(false)} />
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="absolute z-50 left-0 right-0 mt-1.5 bg-white border border-[#c3c6d7] rounded-xl shadow-xl overflow-hidden max-h-60 overflow-y-auto p-1"
                          >
                            {availablePhases.map((phase) => (
                              <button
                                key={phase.id}
                                type="button"
                                onClick={() => {
                                  handlePhaseSelect(phase);
                                  setIsPhaseOpen(false);
                                }}
                                className={`w-full text-left px-4 py-2.5 text-xs rounded-lg transition-colors flex items-center justify-between ${
                                  selectedPhaseId === phase.id
                                    ? 'bg-blue-50 text-[#004ac6] font-semibold'
                                    : 'text-[#191b23] hover:bg-[#f3f3fe]'
                                }`}
                              >
                                <span>{phase.name}</span>
                                {selectedPhaseId === phase.id && <CheckCircle className="w-3.5 h-3.5 text-[#2563eb]" />}
                              </button>
                            ))}
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* STEP 3: ANALYSIS TYPE (DISABLED UNTIL PHASE SELECTED) */}
                  <div className="relative">
                    <label className="block text-xs font-bold text-[#434655] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <span>3. Analysis Type</span>
                      <span className="text-red-500">*</span>
                    </label>
                    <button
                      type="button"
                      disabled={!selectedPhaseId}
                      onClick={() => {
                        setIsAnalysisOpen(!isAnalysisOpen);
                        setIsProductOpen(false);
                        setIsPhaseOpen(false);
                        setIsPriorityOpen(false);
                        setIsPointOpen(false);
                      }}
                      className={`w-full flex items-center justify-between rounded-xl px-4 py-2.5 text-sm text-left transition-all focus:outline-none focus:ring-1 focus:ring-[#2563eb] focus:border-[#2563eb] border ${
                        !selectedPhaseId
                          ? 'bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed'
                          : 'bg-white border-[#c3c6d7] hover:border-gray-400 text-gray-900'
                      }`}
                    >
                      <span className={selectedAnalysisTypeName ? 'font-semibold text-gray-900' : 'text-gray-400 font-normal'}>
                        {selectedAnalysisTypeName || (selectedPhaseId ? 'Select an Analysis Type...' : 'Prerequisite: Select phase first')}
                      </span>
                      <ChevronDown className={`w-4 h-4 text-[#737686] transition-transform ${isAnalysisOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {isAnalysisOpen && selectedPhaseId && (
                        <>
                          <div className="fixed inset-0 z-40" onClick={() => setIsAnalysisOpen(false)} />
                          <motion.div
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="absolute z-50 left-0 right-0 mt-1.5 bg-white border border-[#c3c6d7] rounded-xl shadow-xl overflow-hidden max-h-60 overflow-y-auto p-1"
                          >
                            {availableAnalyses.map((analysis) => (
                              <button
                                key={analysis.id}
                                type="button"
                                onClick={() => {
                                  handleAnalysisSelect(analysis);
                                  setIsAnalysisOpen(false);
                                }}
                                className={`w-full text-left px-4 py-2.5 text-xs rounded-lg transition-colors flex items-center justify-between ${
                                  selectedAnalysisTypeId === analysis.id
                                    ? 'bg-blue-50 text-[#004ac6] font-semibold'
                                    : 'text-[#191b23] hover:bg-[#f3f3fe]'
                                }`}
                              >
                                <span>{analysis.name}</span>
                                {selectedAnalysisTypeId === analysis.id && <CheckCircle className="w-3.5 h-3.5 text-[#2563eb]" />}
                              </button>
                            ))}
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* STEP 4: REQUEST INFORMATION SECTION */}
                  <div className="border-t border-[#ededf9] pt-6 mt-6 space-y-5">
                    <h4 className="text-xs font-bold text-[#191b23] uppercase tracking-wider">
                      Request Information
                    </h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* PRIORITY DROPDOWN */}
                      <div className="relative">
                        <label className="block text-xs font-bold text-[#434655] uppercase tracking-wider mb-1.5">
                          Priority
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setIsPriorityOpen(!isPriorityOpen);
                            setIsProductOpen(false);
                            setIsPhaseOpen(false);
                            setIsAnalysisOpen(false);
                            setIsPointOpen(false);
                          }}
                          className="w-full flex items-center justify-between bg-white border border-[#c3c6d7] rounded-xl px-4 py-2.5 text-sm hover:border-gray-400 text-left transition-all focus:outline-none focus:ring-1 focus:ring-[#2563eb] focus:border-[#2563eb]"
                        >
                          <span className="font-semibold text-gray-900">
                            {priority}
                          </span>
                          <ChevronDown className={`w-4 h-4 text-[#737686] transition-transform ${isPriorityOpen ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                          {isPriorityOpen && (
                            <>
                              <div className="fixed inset-0 z-40" onClick={() => setIsPriorityOpen(false)} />
                              <motion.div
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                className="absolute z-50 left-0 right-0 mt-1.5 bg-white border border-[#c3c6d7] rounded-xl shadow-xl overflow-hidden p-1"
                              >
                                {['Low', 'Normal', 'High'].map((pri) => (
                                  <button
                                    key={pri}
                                    type="button"
                                    onClick={() => {
                                      setPriority(pri as any);
                                      setIsPriorityOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-2.5 text-xs rounded-lg transition-colors flex items-center justify-between ${
                                      priority === pri
                                        ? 'bg-blue-50 text-[#004ac6] font-semibold'
                                        : 'text-[#191b23] hover:bg-[#f3f3fe]'
                                    }`}
                                  >
                                    <span>{pri}</span>
                                    {priority === pri && <CheckCircle className="w-3.5 h-3.5 text-[#2563eb]" />}
                                  </button>
                                ))}
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* COLLECTION POINT DROPDOWN */}
                      <div className="relative">
                        <label className="block text-xs font-bold text-[#434655] uppercase tracking-wider mb-1.5">
                          Collection Point
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setIsPointOpen(!isPointOpen);
                            setIsProductOpen(false);
                            setIsPhaseOpen(false);
                            setIsAnalysisOpen(false);
                            setIsPriorityOpen(false);
                          }}
                          className="w-full flex items-center justify-between bg-white border border-[#c3c6d7] rounded-xl px-4 py-2.5 text-sm hover:border-gray-400 text-left transition-all focus:outline-none focus:ring-1 focus:ring-[#2563eb] focus:border-[#2563eb]"
                        >
                          <span className="font-semibold text-gray-900">
                            {selectedCollectionPointName}
                          </span>
                          <ChevronDown className={`w-4 h-4 text-[#737686] transition-transform ${isPointOpen ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                          {isPointOpen && (
                            <>
                              <div className="fixed inset-0 z-40" onClick={() => setIsPointOpen(false)} />
                              <motion.div
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -4 }}
                                className="absolute z-50 left-0 right-0 mt-1.5 bg-white border border-[#c3c6d7] rounded-xl shadow-xl overflow-hidden max-h-60 overflow-y-auto p-1"
                              >
                                {collectionPoints.map((pt) => (
                                  <button
                                    key={pt.id}
                                    type="button"
                                    onClick={() => {
                                      handleCollectionPointSelect(pt);
                                      setIsPointOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-2.5 text-xs rounded-lg transition-colors flex items-center justify-between ${
                                      selectedCollectionPointId === pt.id
                                        ? 'bg-blue-50 text-[#004ac6] font-semibold'
                                        : 'text-[#191b23] hover:bg-[#f3f3fe]'
                                    }`}
                                  >
                                    <span>{pt.name}</span>
                                    {selectedCollectionPointId === pt.id && <CheckCircle className="w-3.5 h-3.5 text-[#2563eb]" />}
                                  </button>
                                ))}
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>

                    {/* NOTES TEXTBOX */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-[#434655] uppercase tracking-wider">
                        Notes <span className="text-gray-400 font-normal lowercase">(optional)</span>
                      </label>
                      <textarea
                        rows={4}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Add any special instructions or observations..."
                        className="w-full bg-white border border-[#c3c6d7] rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#2563eb] focus:border-[#2563eb] placeholder-gray-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Validation and Navigation Area */}
                <div className="px-6 py-5 bg-[#f8f8fd] border-t border-[#ededf9] flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    {!selectedProductId && (
                      <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50/70 border border-amber-200/50 px-3 py-2 rounded-lg">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Select a product to load available phases.</span>
                      </div>
                    )}
                    {selectedProductId && !selectedPhaseId && (
                      <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50/70 border border-amber-200/50 px-3 py-2 rounded-lg">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Select a phase to load available analysis types.</span>
                      </div>
                    )}
                    {selectedProductId && selectedPhaseId && !selectedAnalysisTypeId && (
                      <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50/70 border border-amber-200/50 px-3 py-2 rounded-lg">
                        <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>Select an analysis type to proceed.</span>
                      </div>
                    )}
                    {isFormValid && (
                      <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50/70 border border-green-200/50 px-3 py-2 rounded-lg">
                        <CheckCircle className="w-4 h-4 text-green-600 shrink-0" />
                        <span>All prerequisite LIMS specifications mapped successfully.</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={onCancel}
                      className="px-5 py-2.5 bg-white border border-[#c3c6d7] hover:bg-gray-50 text-gray-700 font-bold text-xs rounded-xl transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleNextToReview}
                      disabled={!isFormValid}
                      className="px-6 py-2.5 bg-[#2563eb] text-white font-bold text-xs rounded-xl shadow-md shadow-blue-500/10 hover:bg-[#004ac6] disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center gap-1.5"
                    >
                      <span>Continue</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              /* STEP 5: REVIEW SCREEN */
              <motion.div
                key="review-screen"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="bg-white border border-[#c3c6d7] rounded-xl shadow-sm overflow-hidden"
              >
                {/* Section Header */}
                <div className="px-6 py-5 border-b border-[#ededf9] bg-[#f8f8fd]">
                  <h3 className="text-base font-bold text-[#191b23] flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-[#2563eb]" />
                    <span>Review Analysis Request</span>
                  </h3>
                  <p className="text-xs text-[#737686] mt-0.5">
                    Review and confirm analysis details prior to queueing sample into LIMS registry.
                  </p>
                </div>

                {/* Review Card */}
                <div className="p-6 space-y-6">
                  <div className="p-6 bg-gray-50 rounded-xl border border-gray-200/70 space-y-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-8 text-xs">
                      <div>
                        <span className="text-[#737686] font-bold uppercase tracking-wider block mb-1">
                          Product Profile
                        </span>
                        <span className="font-semibold text-sm text-[#191b23]">
                          {selectedProductName}
                        </span>
                      </div>

                      <div>
                        <span className="text-[#737686] font-bold uppercase tracking-wider block mb-1">
                          Product Phase
                        </span>
                        <span className="font-semibold text-sm text-[#191b23]">
                          {selectedPhaseName}
                        </span>
                      </div>

                      <div className="col-span-1 md:col-span-2">
                        <span className="text-[#737686] font-bold uppercase tracking-wider block mb-1">
                          Target Analysis Protocol
                        </span>
                        <span className="font-semibold text-sm text-[#004ac6] bg-blue-50 border border-blue-100 px-3 py-1 rounded-lg inline-block">
                          {selectedAnalysisTypeName}
                        </span>
                      </div>

                      <div>
                        <span className="text-[#737686] font-bold uppercase tracking-wider block mb-1">
                          Priority Queue Level
                        </span>
                        <span className={`font-bold px-2.5 py-0.5 rounded text-[10px] uppercase border inline-block ${
                          priority === 'High'
                            ? 'bg-amber-50 text-amber-700 border-amber-100'
                            : priority === 'Normal'
                            ? 'bg-blue-50 text-blue-700 border-blue-100'
                            : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {priority}
                        </span>
                      </div>

                      <div>
                        <span className="text-[#737686] font-bold uppercase tracking-wider block mb-1">
                          Sample Collection Point
                        </span>
                        <span className="font-semibold text-sm text-[#191b23]">
                          {selectedCollectionPointName}
                        </span>
                      </div>

                      <div className="col-span-1 md:col-span-2 border-t border-gray-200/50 pt-4 mt-1">
                        <span className="text-[#737686] font-bold uppercase tracking-wider block mb-1.5">
                          Additional Notes / Special Instructions
                        </span>
                        <p className="text-[#191b23] text-sm whitespace-pre-wrap leading-relaxed bg-white p-3.5 rounded-lg border border-gray-100">
                          {notes.trim() || 'No additional notes provided.'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Certification statement */}
                  <div className="flex items-start gap-2.5 p-3.5 bg-blue-50/50 border border-blue-200/50 rounded-xl text-xs text-[#004ac6]">
                    <CheckCircle className="w-4.5 h-4.5 text-blue-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      Submission of this request authorizes LIMS automated scheduling systems to allocate laboratory queue time and analyst hours. Data is logged as GMP compliant.
                    </p>
                  </div>
                </div>

                {/* Footer Navigation */}
                <form onSubmit={handleSubmit} className="px-6 py-5 bg-[#f8f8fd] border-t border-[#ededf9] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={handleBackToForm}
                    className="px-5 py-2.5 bg-white border border-[#c3c6d7] hover:bg-gray-50 text-gray-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back / Edit</span>
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold text-xs rounded-xl shadow-md shadow-green-500/10 transition-all flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    <span>Submit Analysis Request</span>
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT COLUMN: STICKY SUMMARY PANEL */}
        <div className="lg:col-span-1 space-y-6 sticky top-24">
          <div className="bg-white border border-[#c3c6d7] rounded-xl shadow-sm p-6 space-y-5">
            <h3 className="text-sm font-bold text-[#191b23] uppercase tracking-wider border-b border-gray-100 pb-3">
              Request Summary
            </h3>

            {/* Dynamic selected values */}
            <div className="space-y-4">
              <div className="text-xs">
                <span className="text-[#737686] font-bold uppercase tracking-wider block mb-0.5">Product</span>
                <p className={`font-semibold ${selectedProductName ? 'text-[#191b23]' : 'text-gray-400 italic'}`}>
                  {selectedProductName || 'Not Selected'}
                </p>
              </div>

              <div className="text-xs">
                <span className="text-[#737686] font-bold uppercase tracking-wider block mb-0.5">Product Phase</span>
                <p className={`font-semibold ${selectedPhaseName ? 'text-[#191b23]' : 'text-gray-400 italic'}`}>
                  {selectedPhaseName || 'Not Selected'}
                </p>
              </div>

              <div className="text-xs">
                <span className="text-[#737686] font-bold uppercase tracking-wider block mb-0.5">Analysis Type</span>
                <p className={`font-semibold ${selectedAnalysisTypeName ? 'text-[#2563eb]' : 'text-gray-400 italic'}`}>
                  {selectedAnalysisTypeName || 'Not Selected'}
                </p>
              </div>

              <div className="text-xs">
                <span className="text-[#737686] font-bold uppercase tracking-wider block mb-0.5">Priority</span>
                <span className={`inline-block font-bold mt-0.5 ${
                  priority === 'High'
                    ? 'text-amber-600'
                    : priority === 'Normal'
                    ? 'text-blue-600'
                    : 'text-slate-600'
                }`}>
                  {priority}
                </span>
              </div>

              <div className="text-xs">
                <span className="text-[#737686] font-bold uppercase tracking-wider block mb-0.5">Collection Point</span>
                <p className="font-semibold text-[#191b23]">
                  {selectedCollectionPointName}
                </p>
              </div>
            </div>

            {/* Estimated Workflow Vertical Timeline */}
            <div className="border-t border-gray-100 pt-5 mt-5">
              <h4 className="text-xs font-bold text-[#191b23] uppercase tracking-wider mb-4">
                Estimated Workflow
              </h4>
              <div className="space-y-6 relative pl-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-gray-100">
                {/* Step 1: Pending Reception */}
                <div className="relative">
                  <div className="absolute -left-[21px] top-0.5 w-4.5 h-4.5 rounded-full bg-blue-50 border-2 border-[#2563eb] flex items-center justify-center">
                    <Clock className="w-2.5 h-2.5 text-[#2563eb]" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[#191b23]">Pending Reception</p>
                    <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">Assigned to queue upon submission</p>
                  </div>
                </div>

                {/* Step 2: Received */}
                <div className="relative">
                  <div className="absolute -left-[21px] top-0.5 w-4.5 h-4.5 rounded-full bg-gray-50 border-2 border-gray-200 flex items-center justify-center">
                    <Inbox className="w-2.5 h-2.5 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500">Received</p>
                    <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">Logged in laboratory inventory</p>
                  </div>
                </div>

                {/* Step 3: In Progress */}
                <div className="relative">
                  <div className="absolute -left-[21px] top-0.5 w-4.5 h-4.5 rounded-full bg-gray-50 border-2 border-gray-200 flex items-center justify-center">
                    <FlaskConical className="w-2.5 h-2.5 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500">In Progress</p>
                    <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">Undergoing laboratory analysis</p>
                  </div>
                </div>

                {/* Step 4: Completed */}
                <div className="relative">
                  <div className="absolute -left-[21px] top-0.5 w-4.5 h-4.5 rounded-full bg-gray-50 border-2 border-gray-200 flex items-center justify-center">
                    <CheckCircle className="w-2.5 h-2.5 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-500">Completed</p>
                    <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">Approved & certificate issued</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

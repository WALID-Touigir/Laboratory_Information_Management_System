import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, AlertCircle, Loader2, ShieldCheck, ArrowLeft, FileText } from 'lucide-react';
import reportsService, { VerificationDto } from '../services/reports.service';
import { formatRequestDate } from '../utils/formatters';

export default function DocumentVerificationView() {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [result, setResult] = useState<VerificationDto | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let extractedToken = params.get('token');
    if (!extractedToken && window.location.hash.includes('?')) {
      const hashQuery = window.location.hash.split('?')[1];
      const hashParams = new URLSearchParams(hashQuery);
      extractedToken = hashParams.get('token');
    }
    if (!extractedToken && window.location.hash.includes('token=')) {
      const match = window.location.hash.match(/token=([^&]+)/);
      if (match) extractedToken = match[1];
    }

    setToken(extractedToken);

    if (!extractedToken) {
      setLoading(false);
      return;
    }

    const verify = async () => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const data = await reportsService.verifyDocument(extractedToken);
        setResult(data);
      } catch (err: any) {
        console.error("Document verification error:", err);
        setErrorMessage(err.response?.data?.message || err.message || "Failed to verify document.");
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, []);

  const handleReturnHome = () => {
    window.location.href = window.location.origin + window.location.pathname;
  };

  return (
    <div className="min-h-screen bg-mesh font-sans text-[#191b23] flex flex-col justify-between py-12 px-4 sm:px-6 lg:px-8">
      {/* Header bar */}
      <div className="max-w-2xl mx-auto w-full text-center mb-8">
        <div className="inline-flex items-center gap-2.5 px-4 py-2 bg-white/80 backdrop-blur-md border border-[#c3c6d7] rounded-full shadow-sm mb-4">
          <ShieldCheck className="w-5 h-5 text-[#2563eb]" />
          <span className="text-xs font-bold tracking-wider uppercase text-[#191b23]">LIMS Enterprise Authenticator</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-[#191b23] tracking-tight">Document Verification Portal</h1>
        <p className="text-sm text-[#737686] mt-1">Cryptographic certificate authenticity verification system</p>
      </div>

      {/* Main Card */}
      <div className="max-w-xl mx-auto w-full bg-white border border-[#c3c6d7] rounded-2xl shadow-xl overflow-hidden">
        {/* Missing Token State */}
        {!token && !loading && (
          <div className="p-8 sm:p-12 text-center space-y-6">
            <div className="w-16 h-16 bg-amber-50 border border-amber-200 rounded-full flex items-center justify-center mx-auto text-amber-600">
              <AlertCircle className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#191b23]">Verification Token Missing</h2>
              <p className="text-sm text-[#737686] max-w-sm mx-auto">
                A valid document verification token is required to verify this report. Please scan the QR code printed on the official LIMS laboratory report.
              </p>
            </div>
            <div className="pt-4">
              <button
                onClick={handleReturnHome}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#2563eb] text-white rounded-xl text-xs font-bold hover:bg-[#004ac6] transition-all shadow-md cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to LIMS Portal</span>
              </button>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="p-12 sm:p-16 text-center space-y-6">
            <div className="w-16 h-16 bg-blue-50 border border-blue-200 rounded-full flex items-center justify-center mx-auto text-[#2563eb] animate-spin">
              <Loader2 className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#191b23]">Verifying Document...</h2>
              <p className="text-sm text-[#737686]">Querying secure backend verification registry</p>
            </div>
          </div>
        )}

        {/* API Error State */}
        {errorMessage && !loading && (
          <div className="p-8 sm:p-12 text-center space-y-6">
            <div className="w-16 h-16 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mx-auto text-red-600">
              <XCircle className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-[#191b23]">Unable to Verify Document</h2>
              <p className="text-sm text-[#737686] max-w-sm mx-auto">
                {errorMessage}
              </p>
            </div>
            <div className="pt-4 flex justify-center gap-3">
              <button
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-white border border-[#c3c6d7] text-[#191b23] rounded-xl text-xs font-bold hover:bg-gray-50 transition-all cursor-pointer"
              >
                Retry
              </button>
              <button
                onClick={handleReturnHome}
                className="px-5 py-2.5 bg-[#2563eb] text-white rounded-xl text-xs font-bold hover:bg-[#004ac6] transition-all cursor-pointer"
              >
                Return Home
              </button>
            </div>
          </div>
        )}

        {/* Result Loaded State */}
        {!loading && result && (
          <div>
            {/* Status Banner */}
            <div className={`p-6 sm:p-8 text-center border-b border-[#c3c6d7]/40 ${
              result.isVerified ? 'bg-emerald-50/70' : 'bg-red-50/70'
            }`}>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                result.isVerified ? 'bg-emerald-100 text-emerald-700 border border-emerald-300' : 'bg-red-100 text-red-700 border border-red-300'
              }`}>
                {result.isVerified ? <CheckCircle2 className="w-9 h-9" /> : <XCircle className="w-9 h-9" />}
              </div>
              <h2 className={`text-xl font-black ${result.isVerified ? 'text-emerald-900' : 'text-red-900'}`}>
                {result.isVerified ? 'Document Verified' : 'Document Could Not Be Verified'}
              </h2>
              <p className={`text-xs mt-1.5 max-w-md mx-auto ${result.isVerified ? 'text-emerald-700' : 'text-red-700'}`}>
                {result.isVerified
                  ? 'This laboratory report has been successfully verified against official LIMS records.'
                  : 'This document could not be verified using the provided verification token.'}
              </p>
            </div>

            {/* Details Section */}
            <div className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-4 bg-[#f3f3fe]/50 border border-[#c3c6d7]/30 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider block">Request Number</span>
                  <span className="text-sm font-mono font-bold text-[#191b23]">{result.requestNumber || '—'}</span>
                </div>

                <div className="p-4 bg-[#f3f3fe]/50 border border-[#c3c6d7]/30 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider block">Issued Date</span>
                  <span className="text-sm font-medium text-[#191b23]">{formatRequestDate(result.issuedDate)}</span>
                </div>

                <div className="p-4 bg-[#f3f3fe]/50 border border-[#c3c6d7]/30 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider block">Verification Status</span>
                  <span className={`inline-flex px-2.5 py-1 rounded text-xs font-black uppercase ${
                    result.isVerified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {result.isVerified ? 'VERIFIED' : 'UNVERIFIED'}
                  </span>
                </div>

                <div className="p-4 bg-[#f3f3fe]/50 border border-[#c3c6d7]/30 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider block">Source Protocol</span>
                  <span className="text-sm font-medium text-[#191b23]">LIMS Secure Registry</span>
                </div>
              </div>

              {/* Verification ID / Token Box */}
              <div className="p-4 bg-gray-50 border border-[#c3c6d7] rounded-xl space-y-1.5">
                <span className="text-[10px] font-bold text-[#737686] uppercase tracking-wider block">Verification ID (Token)</span>
                <p className="font-mono text-xs text-[#191b23] bg-white p-2.5 rounded border border-[#c3c6d7]/60 break-all select-all">
                  {token}
                </p>
              </div>

              <div className="pt-2 flex justify-center">
                <button
                  onClick={handleReturnHome}
                  className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#2563eb] text-white rounded-xl text-xs font-bold hover:bg-[#004ac6] transition-all shadow-md cursor-pointer"
                >
                  <FileText className="w-4 h-4" />
                  <span>Access LIMS Portal</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="max-w-2xl mx-auto w-full text-center mt-8 text-xs text-[#737686]">
        <p>© 2026 LIMS Enterprise Laboratory Information Management System. All rights reserved.</p>
      </div>
    </div>
  );
}

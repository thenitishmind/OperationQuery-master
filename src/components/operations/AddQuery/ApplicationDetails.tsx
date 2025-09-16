'use client';

import React, { useState, useEffect } from 'react';
import { FaBuilding, FaUser, FaEnvelope, FaSpinner, FaFolder, FaChevronDown, FaChevronUp, FaDollarSign } from 'react-icons/fa';

interface ApplicationData {
  appNo: string;
  customerName: string;
  branchName: string;
  appliedDate: string;
  loanAmount: string;
  sanctionedAmount: string;
  status: string;
  salesExec: string;
  employeeId: string;
  priority?: string;
  documentStatus?: string;
  assignedTo?: string;
  uploadedAt?: string;
  loginFee?: string;
  loanNo?: string;
  login?: string;
  remarks?: string;
  totalHistoryEntries?: number;
  uploadedBy?: string;
  lastUpdated: string;
  taskName?: string;
  loanType?: string;
  processingFee?: string;
  interestRate?: string;
  tenure?: string;
}

interface SanctionedCase {
  _id?: string;
  appId: string;
  customerName: string;
  branch: string;
  sanctionedAmount: number;
  sanctionedDate: string;
  loanType: string;
  status: string;
  salesExec?: string;
  approvedBy?: string;
}

interface ApplicationDetailsProps {
  application: ApplicationData;
}

// Fetch sanctioned cases for a specific sales executive
const fetchSanctionedCasesForSalesExec = async (salesExec: string): Promise<SanctionedCase[]> => {
  try {
    console.log(`🔍 Fetching sanctioned cases for sales executive: ${salesExec}`);
    const response = await fetch('/api/get-sanctioned');
    const result = await response.json();
    
    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to fetch sanctioned cases');
    }

    // Filter cases for the specific sales executive
    const salesExecCases = result.applications.filter((app: any) => 
      app.salesExec === salesExec || app.approvedBy === salesExec
    );

    console.log(`✅ Found ${salesExecCases.length} sanctioned cases for ${salesExec}`);
    return salesExecCases;
  } catch (error) {
    console.error('Error fetching sanctioned cases:', error);
    return [];
  }
};

// Fetch detailed sales executive information
const fetchSalesExecDetails = async (salesExec: string) => {
  try {
    console.log(`📊 Fetching detailed info for sales executive: ${salesExec}`);
    const response = await fetch(`/api/salesexec/${encodeURIComponent(salesExec)}`);
    const result = await response.json();
    
    if (!response.ok || !result.success) {
      console.log(`ℹ️ Detailed info not available for ${salesExec}, using fallback`);
      return null;
    }

    console.log(`✅ Found detailed info for ${salesExec}:`, result.data.stats);
    return result.data;
  } catch (error) {
    console.error('Error fetching sales executive details:', error);
    return null;
  }
};

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'approved':
    case 'sanctioned':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'under processing':
    case 'in progress':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'rejected':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export default function ApplicationDetails({ application }: ApplicationDetailsProps) {
  const [sanctionedCases, setSanctionedCases] = useState<SanctionedCase[]>([]);
  const [isSanctionedCasesExpanded, setIsSanctionedCasesExpanded] = useState(false);
  const [isLoadingSanctionedCases, setIsLoadingSanctionedCases] = useState(false);
  const [salesExecDetails, setSalesExecDetails] = useState<any>(null);
  const [isLoadingSalesExecDetails, setIsLoadingSalesExecDetails] = useState(false);

  // Function to load sanctioned cases for sales executive
  const loadSanctionedCases = async (salesExec: string) => {
    if (!salesExec) return;
    setIsLoadingSanctionedCases(true);
    try {
      const cases = await fetchSanctionedCasesForSalesExec(salesExec);
      setSanctionedCases(cases);
    } catch (error) {
      console.error('Error loading sanctioned cases:', error);
      setSanctionedCases([]);
    } finally {
      setIsLoadingSanctionedCases(false);
    }
  };

  // Function to load detailed sales executive information
  const loadSalesExecDetails = async (salesExec: string) => {
    if (!salesExec) return;
    setIsLoadingSalesExecDetails(true);
    try {
      const details = await fetchSalesExecDetails(salesExec);
      setSalesExecDetails(details);
    } catch (error) {
      console.error('Error loading sales executive details:', error);
      setSalesExecDetails(null);
    } finally {
      setIsLoadingSalesExecDetails(false);
    }
  };

  // Real-time synchronization effect
  useEffect(() => {
    if (application?.salesExec) {
      console.log(`🔄 Real-time sync: Loading data for sales executive: ${application.salesExec}`);
      loadSanctionedCases(application.salesExec);
      loadSalesExecDetails(application.salesExec);
    }
  }, [application?.salesExec]);

  // Auto-refresh effect for real-time updates
  useEffect(() => {
    if (!application?.salesExec) return;

    const interval = setInterval(() => {
      console.log(`🔄 Auto-refresh: Updating sales executive data for ${application.salesExec}`);
      loadSanctionedCases(application.salesExec);
      loadSalesExecDetails(application.salesExec);
    }, 30000); // Refresh every 30 seconds

    return () => clearInterval(interval);
  }, [application?.salesExec]);

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
            <FaBuilding className="text-white text-xl" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-white">Application Details</h3>
            <p className="text-indigo-100">App.No: {application.appNo}</p>
          </div>
        </div>
      </div>
      
      {/* Content */}
      <div className="p-6 lg:p-8">
        {/* Customer Header */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-8 pb-6 border-b border-gray-200">
          <div className="space-y-3">
            <h4 className="text-2xl font-bold text-gray-900">{application.customerName}</h4>
            <div className="flex flex-wrap items-center gap-3">
              <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(application.status)}`}>
                {application.status}
              </span>
              {application.priority && (
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  application.priority === 'high' ? 'bg-red-100 text-red-800' :
                  application.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {application.priority} Priority
                </span>
              )}
            </div>
            <p className="text-gray-600">Applied on {application.appliedDate}</p>
          </div>
          
          <div className="mt-6 lg:mt-0 text-left lg:text-right">
            <div className="space-y-2">
              <div>
                <p className="text-sm text-gray-600">Loan Amount</p>
                <p className="text-2xl font-bold text-gray-900">
                  {application.loanAmount !== 'Not specified' ? `₹${application.loanAmount}` : application.loanAmount}
                </p>
              </div>
              {application.sanctionedAmount && application.sanctionedAmount !== 'Same as loan amount' && (
                <div>
                  <p className="text-sm text-gray-600">Sanctioned Amount</p>
                  <p className="text-xl font-bold text-green-600">₹{application.sanctionedAmount}</p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Information Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Loan Information */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <h5 className="text-lg font-bold text-blue-900">💰 Loan Details</h5>
            </div>
            <div className="space-y-3">
              <div className="bg-white rounded-lg p-4 border border-blue-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-blue-700">Requested Amount</span>
                  <span className="text-lg font-bold text-blue-900">
                    {application.loanAmount !== 'Not specified' ? `₹${application.loanAmount}` : application.loanAmount}
                  </span>
                </div>
              </div>
              <div className="bg-white rounded-lg p-4 border border-green-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-green-700">Sanctioned Amount</span>
                  <span className="text-lg font-bold text-green-700">
                    {application.sanctionedAmount !== 'Same as loan amount' ? `₹${application.sanctionedAmount}` : '₹' + application.loanAmount}
                  </span>
                </div>
              </div>
              {application.loanNo && application.loanNo !== 'Not specified' && (
                <div className="bg-white rounded-lg p-4 border border-blue-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-blue-700">Loan Number</span>
                    <span className="text-sm font-bold text-blue-900">{application.loanNo}</span>
                  </div>
                </div>
              )}
              {application.loginFee && application.loginFee !== 'Not specified' && (
                <div className="bg-white rounded-lg p-4 border border-purple-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-purple-700">Login Fee</span>
                    <span className="text-sm font-bold text-purple-900">{application.loginFee}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Application Status & Processing */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-6 border border-amber-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h5 className="text-lg font-bold text-amber-900">📋 Application Status</h5>
            </div>
            <div className="space-y-3">
              <div className="bg-white rounded-lg p-4 border border-amber-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-amber-700">Priority</span>
                  <span className={`text-sm font-bold px-2 py-1 rounded-full ${
                    application.priority === 'high' ? 'bg-red-100 text-red-800' :
                    application.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {application.priority || 'Medium'}
                  </span>
                </div>
              </div>
              <div className="bg-white rounded-lg p-4 border border-amber-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-amber-700">Document Status</span>
                  <span className="text-sm font-bold text-amber-900">{application.documentStatus || 'Pending'}</span>
                </div>
              </div>
              <div className="bg-white rounded-lg p-4 border border-amber-200">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-amber-700">Assigned To</span>
                  <span className="text-sm font-bold text-amber-900">{application.assignedTo || 'Not assigned'}</span>
                </div>
              </div>
              {application.uploadedAt && (
                <div className="bg-white rounded-lg p-4 border border-amber-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-amber-700">Uploaded</span>
                    <span className="text-sm font-bold text-amber-900">{application.uploadedAt}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Contact Information */}
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-purple-500 rounded-xl flex items-center justify-center">
                <FaEnvelope className="text-white" />
              </div>
              <h5 className="text-lg font-bold text-purple-900">📞 Contact & Branch</h5>
            </div>
            <div className="space-y-3">
              <div className="bg-white rounded-lg p-4 border border-purple-200">
                <div className="flex items-center gap-3">
                  <FaUser className="text-purple-500" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-purple-700">Rm Executive Emp.</p>
                    <p className="font-semibold text-purple-900 truncate">{application.salesExec}</p>
                    {application.employeeId && (
                      <p className="text-xs text-purple-600 mt-1">SalesExec Code: {application.employeeId}</p>
                    )}
                    
                    {/* Real-time stats display */}
                    {isLoadingSalesExecDetails ? (
                      <div className="flex items-center gap-1 mt-1">
                        <FaSpinner className="animate-spin text-xs text-purple-500" />
                        <span className="text-xs text-purple-600">Loading stats...</span>
                      </div>
                    ) : salesExecDetails?.stats && (
                      <div className="mt-2 space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-purple-600">Total Applications:</span>
                          <span className="font-bold text-purple-800">{salesExecDetails.stats.totalApplications}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-green-600">Sanctioned:</span>
                          <span className="font-bold text-green-700">{salesExecDetails.stats.sanctionedCount}</span>
                        </div>
                        {salesExecDetails.stats.totalSanctionedAmount > 0 && (
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-green-600">Total Amount:</span>
                            <span className="font-bold text-green-700">₹{salesExecDetails.stats.totalSanctionedAmount.toLocaleString()}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button
                      onClick={() => setIsSanctionedCasesExpanded(!isSanctionedCasesExpanded)}
                      className="flex items-center gap-2 px-3 py-1 bg-purple-100 hover:bg-purple-200 rounded-lg transition-colors text-purple-700 text-xs font-medium"
                      disabled={isLoadingSanctionedCases}
                    >
                      {isLoadingSanctionedCases ? (
                        <FaSpinner className="animate-spin" />
                      ) : (
                        <FaFolder />
                      )}
                      <span>Cases ({sanctionedCases.length})</span>
                      {isSanctionedCasesExpanded ? <FaChevronUp /> : <FaChevronDown />}
                    </button>
                    
                    {/* Real-time indicator */}
                    <div className="flex items-center justify-center gap-1">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-xs text-gray-500">Live</span>
                    </div>
                  </div>
                </div>
                
                {/* Sanctioned Cases List */}
                {isSanctionedCasesExpanded && (
                  <div className="mt-4 pt-4 border-t border-purple-100">
                    {isLoadingSanctionedCases ? (
                      <div className="flex items-center justify-center py-4">
                        <FaSpinner className="animate-spin mr-2 text-purple-500" />
                        <span className="text-purple-700 text-sm">Loading sanctioned cases...</span>
                      </div>
                    ) : sanctionedCases.length > 0 ? (
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {sanctionedCases.map((sanctionedCase, index) => (
                          <div key={sanctionedCase._id || index} className="bg-purple-50 rounded-lg p-3 border border-purple-100">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <p className="font-semibold text-purple-900 text-sm">{sanctionedCase.customerName}</p>
                                <p className="text-xs text-purple-600">App ID: {sanctionedCase.appId}</p>
                                <p className="text-xs text-purple-600">{sanctionedCase.loanType} - {sanctionedCase.branch}</p>
                              </div>
                              <div className="text-right">
                                <div className="flex items-center gap-1 text-green-600">
                                  <FaDollarSign className="text-xs" />
                                  <span className="text-sm font-semibold">₹{sanctionedCase.sanctionedAmount?.toLocaleString()}</span>
                                </div>
                                <p className="text-xs text-purple-600 mt-1">
                                  {new Date(sanctionedCase.sanctionedDate).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-purple-600 text-sm">No sanctioned cases found for this sales executive.</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="bg-white rounded-lg p-4 border border-purple-200">
                <div className="flex items-center gap-3">
                  <FaBuilding className="text-purple-500" />
                  <div>
                    <p className="text-sm font-medium text-purple-700">Branch</p>
                    <p className="font-semibold text-purple-900">{application.branchName}</p>
                  </div>
                </div>
              </div>
              {application.login && application.login !== 'Not provided' && (
                <div className="bg-white rounded-lg p-4 border border-purple-200">
                  <div className="flex items-center gap-3">
                    <FaUser className="text-purple-500" />
                    <div>
                      <p className="text-sm font-medium text-purple-700">Employee Login</p>
                      <p className="font-semibold text-purple-900">{application.login}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Additional Details Section */}
        {(application.remarks && application.remarks !== 'No remarks available') || 
         (application.totalHistoryEntries && application.totalHistoryEntries > 0) ? (
          <div className="mt-6 bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl p-6 border border-gray-200">
            <h6 className="text-lg font-bold text-gray-900 mb-4">📊 Additional Information</h6>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Remarks Section */}
              {application.remarks && application.remarks !== 'No remarks available' && (
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <h6 className="font-bold text-gray-800 mb-2">📝 Remarks</h6>
                  <p className="text-sm text-gray-700 leading-relaxed">{application.remarks}</p>
                </div>
              )}
              
              {/* Processing History */}
              {application.totalHistoryEntries && application.totalHistoryEntries > 0 && (
                <div className="bg-white rounded-lg p-4 border border-gray-200">
                  <h6 className="font-bold text-gray-800 mb-2">📚 Processing History</h6>
                  <p className="text-sm text-gray-600">
                    Total entries: <span className="font-bold text-gray-800">{application.totalHistoryEntries}</span>
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Complete history available in application details</p>
                </div>
              )}
              
              {/* System Information */}
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <h6 className="font-bold text-gray-800 mb-2">⚙️ System Information</h6>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Task:</span>
                    <span className="font-medium text-gray-800">{application.taskName || `${application.loanType} Processing`}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Uploaded By:</span>
                    <span className="font-medium text-gray-800">{application.uploadedBy || 'System'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Updated:</span>
                    <span className="font-medium text-gray-800">{application.lastUpdated}</span>
                  </div>
                </div>
              </div>
              
              {/* Financial Summary */}
              <div className="bg-white rounded-lg p-4 border border-gray-200">
                <h6 className="font-bold text-gray-800 mb-2">💳 Financial Summary</h6>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Processing Fee:</span>
                    <span className="font-medium text-gray-800">{application.processingFee || 'As per policy'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Interest Rate:</span>
                    <span className="font-medium text-gray-800">{application.interestRate || 'As per sanction'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tenure:</span>
                    <span className="font-medium text-gray-800">{application.tenure || 'As per sanction'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
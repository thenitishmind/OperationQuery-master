'use client';

import React, { useState, useEffect } from 'react';
import ApprovalSidebar from './ApprovalSidebar';
import QueryChatModal from './QueryChatModal';
import { useAuth } from '@/contexts/AuthContext';
import {
  Filter,
  Search,
  MoreVertical,
  CheckCircle,
  X,
  Calendar,
  User,
  DollarSign,
  Clock,
  AlertTriangle,
  ArrowUp,
  Pause,
  HandHeart,
  Activity,
  Download,
  RefreshCw,
  Send,
  ThumbsUp,
  FileCheck,
  Clock3
} from 'lucide-react';
import type { ApprovalRequest, ApprovalFilter } from '@/types/approval';

const PendingApprovals: React.FC = () => {
  const { user } = useAuth(); // Get current user for auto-populating approver name
  const [selectedRequests, setSelectedRequests] = useState<string[]>([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [filter, setFilter] = useState<ApprovalFilter>({});
  const [pendingRequests, setPendingRequests] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ pending: 0, urgent: 0 });
  const [processing, setProcessing] = useState<string[]>([]);
  const [showActionModal, setShowActionModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState<'approve' | 'reject'>('approve');
  const [actionComment, setActionComment] = useState('');
  const [selectedRequestForAction, setSelectedRequestForAction] = useState<any>(null);
  const [approverName, setApproverName] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [showRemarksModal, setShowRemarksModal] = useState(false);
  const [selectedSpecificAction, setSelectedSpecificAction] = useState<'approve' | 'otc' | 'deferral'>('approve');
  const [remarksComment, setRemarksComment] = useState('');
  
  // Success message state
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // Auto-populate approver name from user context
  useEffect(() => {
    if (user?.name) {
      setApproverName(user.name);
    } else {
      setApproverName('Approval Team Member');
    }
  }, [user]);

  // Fetch real-time pending approvals with polling every 10 seconds for real-time updates
  const fetchPendingApprovals = async () => {
    try {
      const response = await fetch('/api/approvals?status=pending');
      const result = await response.json();
      
      if (result.success && result.data) {
        const pendingApprovals = result.data.approvals.map((approval: any) => ({
          ...approval,
          submittedAt: new Date(approval.submittedAt),
          dueDate: approval.dueDate ? new Date(approval.dueDate) : undefined
        }));
        
        console.log('📋 Fetched pending approvals:', pendingApprovals);
        setPendingRequests(pendingApprovals);
        
        // Calculate stats
        const urgentCount = pendingApprovals.filter((approval: any) => 
          approval.priority === 'urgent'
        ).length;
        
        setStats({
          pending: pendingApprovals.length,
          urgent: urgentCount
        });
      }
    } catch (error) {
      console.error('Error fetching pending approvals:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingApprovals();
    
    // Set up polling for real-time updates every 10 seconds for more responsive updates
    const interval = setInterval(fetchPendingApprovals, 10000);
    
    return () => clearInterval(interval);
  }, []);

  const handleSelectRequest = (requestId: string) => {
    setSelectedRequests(prev => 
      prev.includes(requestId)
        ? prev.filter(id => id !== requestId)
        : [...prev, requestId]
    );
  };

  const handleSelectAll = () => {
    if (selectedRequests.length === pendingRequests.length) {
      setSelectedRequests([]);
    } else {
      setSelectedRequests(pendingRequests.map(req => req.id));
    }
  };

  const handleBulkApprove = () => {
    console.log('Bulk approve:', selectedRequests);
    // Implement bulk approve logic
    setSelectedRequests([]);
    setShowBulkActions(false);
  };

  const handleBulkReject = () => {
    console.log('Bulk reject:', selectedRequests);
    // Implement bulk reject logic
    setSelectedRequests([]);
    setShowBulkActions(false);
  };

  // Enhanced action handlers for three-stage approval process
  const handleApproveAction = (request: any) => {
    setSelectedRequestForAction(request);
    setSelectedAction('approve');
    setActionComment('');
    setShowActionModal(true);
  };

  const handleRejectAction = (request: any) => {
    setSelectedRequestForAction(request);
    setSelectedAction('reject');
    setActionComment('');
    setShowActionModal(true);
  };


  const processApprovalAction = async (action: 'approve' | 'reject', requestIds: string[], comment?: string, approver?: string) => {
    setProcessing(prev => [...prev, ...requestIds]);
    
    try {
      const response = await fetch('/api/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          requestIds,
          comment,
          approverName: approver || approverName
        }),
      });

      const result = await response.json();
      
      if (result.success) {
        // Refresh the pending requests immediately for real-time updates
        await fetchPendingApprovals();
        
        // Clear selections
        setSelectedRequests([]);
        setShowBulkActions(false);
        
        // Show success message
        const message = `✅ Successfully ${action === 'approve' ? 'approved' : 'rejected'} ${requestIds.length} request(s)!`;
        setSuccessMessage(message);
        setShowSuccessMessage(true);
        
        // Auto-hide success message after 5 seconds
        setTimeout(() => {
          setShowSuccessMessage(false);
          setTimeout(() => setSuccessMessage(null), 300); // Allow fade out animation
        }, 5000);
        
        console.log(`✅ ${action === 'approve' ? 'Approved' : 'Rejected'} ${requestIds.length} request(s) successfully`);
      } else {
        console.error('Approval action failed:', result.error);
      }
    } catch (error) {
      console.error('Error processing approval action:', error);
    } finally {
      setProcessing(prev => prev.filter(id => !requestIds.includes(id)));
    }
  };

  const handleActionSubmit = async () => {
    if (!selectedRequestForAction) return;

    await processApprovalAction(
      selectedAction,
      [selectedRequestForAction.id],
      actionComment.trim() || undefined,
      approverName
    );

    // Reset modal
    setShowActionModal(false);
    setActionComment('');
    setSelectedRequestForAction(null);
  };

  // Handle opening remarks modal for specific approval actions
  const handleOpenRemarksModal = (requestId: string, action: 'approve' | 'otc' | 'deferral') => {
    const request = pendingRequests.find(req => req.requestId === requestId);
    setSelectedRequestForAction(request);
    setSelectedSpecificAction(action);
    setRemarksComment('');

    console.log('🔧 Opening remarks modal:', {
      action,
      requestId,
      approverName: approverName,
      request: request ? 'found' : 'not found'
    });

    setShowRemarksModal(true);
  };

  // Handle submitting remarks for specific approval actions
  const handleSubmitRemarks = async () => {
    if (!selectedRequestForAction || !remarksComment.trim() || !approverName.trim()) return;

    const requestId = selectedRequestForAction.requestId;
    setProcessing(prev => [...prev, requestId]);

    try {
      // Create combined comment with approver name
      const actionText = selectedSpecificAction === 'approve' ? 'Approved' : selectedSpecificAction === 'otc' ? 'OTC Approved' : 'Deferral Approved';
      const combinedComment = `${actionText} by: ${approverName.trim()}\n\nRemarks: ${remarksComment.trim()}`;

      const response = await fetch('/api/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'approve', // Backend handles the specific action type
          requestIds: [requestId],
          comment: combinedComment,
          approverName: approverName.trim() || 'Approval Team',
          specificAction: selectedSpecificAction // Pass the specific action
        }),
      });

      const result = await response.json();

      if (result.success) {
        // Refresh the pending requests immediately
        await fetchPendingApprovals();

        // Show success message
        const message = `✅ Successfully ${selectedSpecificAction === 'approve' ? 'approved' : selectedSpecificAction === 'otc' ? 'approved OTC' : 'approved deferral'} request ${requestId} with remarks!`;
        setSuccessMessage(message);
        setShowSuccessMessage(true);

        // Close modal and reset
        setShowRemarksModal(false);
        setRemarksComment('');
        setSelectedRequestForAction(null);

        // Auto-hide success message after 5 seconds
        setTimeout(() => {
          setShowSuccessMessage(false);
          setTimeout(() => setSuccessMessage(null), 300);
        }, 5000);

        console.log(`✅ ${selectedSpecificAction.toUpperCase()} approved for request ${requestId}`);
      } else {
        console.error('Approval action failed:', result.error);
      }
    } catch (error) {
      console.error('Error processing approval action:', error);
    } finally {
      setProcessing(prev => prev.filter(id => id !== requestId));
    }
  };

  const getPriorityBadge = (priority: string) => {
    const styles = {
      low: 'bg-gray-100 text-gray-800 border-gray-200',
      medium: 'bg-blue-100 text-blue-800 border-blue-200',
      high: 'bg-orange-100 text-orange-800 border-orange-200',
      urgent: 'bg-red-100 text-red-800 border-red-200'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${styles[priority as keyof typeof styles] || styles.medium}`}>
        {priority.toUpperCase()}
      </span>
    );
  };

  const handleRequestIdClick = (requestId: string) => {
    setSelectedRequestId(requestId);
    setIsChatModalOpen(true);
  };

  const handleCloseChatModal = () => {
    setIsChatModalOpen(false);
    setSelectedRequestId(null);
  };

  // Get action-specific badge and icon for proposed actions
  const getProposedActionBadge = (proposedAction: string) => {
    const actionStyles = {
      'approve': { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200', icon: CheckCircle },
      'deferral': { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200', icon: Pause },
      'otc': { bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-200', icon: HandHeart }
    };
    
    const style = actionStyles[proposedAction as keyof typeof actionStyles] || actionStyles.approve;
    const IconComponent = style.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold border ${style.bg} ${style.text} ${style.border}`}>
        <IconComponent className="w-3 h-3" />
        {proposedAction.toUpperCase()}
      </span>
    );
  };

  const getSLAIndicator = (slaStatus: string) => {
    const styles = {
      'on-time': 'text-green-600 bg-green-100',
      'due-soon': 'text-yellow-600 bg-yellow-100',
      'overdue': 'text-red-600 bg-red-100'
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[slaStatus as keyof typeof styles] || styles['on-time']}`}>
        {slaStatus.replace('-', ' ').toUpperCase()}
      </span>
    );
  };

  const formatCurrency = (amount?: number, currency?: string) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD'
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  return (
    <div className="flex bg-gradient-to-br from-indigo-50 via-white to-cyan-50 min-h-screen">
      {/* Mobile Sidebar Toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="bg-white p-2 rounded-lg shadow-lg border border-gray-200 hover:bg-gray-50"
        >
          <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`transform transition-transform duration-300 lg:transform-none lg:block ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      } fixed lg:relative z-40 lg:z-auto`}>
        <ApprovalSidebar pendingCount={stats.pending} urgentCount={stats.urgent} />
      </div>
      
      {/* Main Content */}
      <div className="flex-1 lg:ml-0 p-4 sm:p-6 lg:p-8 pt-16 lg:pt-8">
        {/* Enhanced Header */}
        <div className="mb-6 lg:mb-8">
          <div className="relative bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6 overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-blue-200/20 to-transparent rounded-full transform translate-x-16 -translate-y-16"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-purple-200/20 to-transparent rounded-full transform -translate-x-12 translate-y-12"></div>

            <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-slate-900 via-blue-800 to-purple-800 bg-clip-text text-transparent">
                    Pending Approvals
                  </h1>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></div>
                    <span className="text-xs font-medium text-orange-600">Active Queue</span>
                  </div>
                </div>
                <p className="text-sm sm:text-base text-slate-700 font-medium">
                  Review and process pending approval requests with intelligent workflow management
                </p>
              </div>

              <div className="flex items-center space-x-3">
                <div className="bg-white/90 backdrop-blur border border-gray-200 rounded-xl px-4 py-2 shadow-sm">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-bold text-slate-900">
                      {loading ? 'Loading...' : `${pendingRequests.length}`}
                    </span>
                    <span className="text-xs text-slate-600">items pending</span>
                  </div>
                </div>
                {loading && (
                  <div className="flex items-center space-x-2 text-sm text-slate-600">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span className="hidden lg:inline">Syncing...</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Success Message */}
        {showSuccessMessage && successMessage && (
          <div className={`mb-6 p-4 rounded-lg border transition-all duration-300 ${
            showSuccessMessage 
              ? 'bg-green-50 border-green-200 opacity-100 translate-y-0' 
              : 'opacity-0 -translate-y-2'
          }`}>
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="text-green-800 font-medium">{successMessage}</p>
                <p className="text-green-600 text-sm mt-1">
                  Query status has been updated and moved to Operations Dashboard → Query Resolved section.
                </p>
              </div>
              <button
                onClick={() => {
                  setShowSuccessMessage(false);
                  setTimeout(() => setSuccessMessage(null), 300);
                }}
                className="flex-shrink-0 text-green-500 hover:text-green-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Enhanced Real-time Activity Section */}
        <div className="mb-6 bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0 mb-4">
            <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-green-100 to-emerald-100 rounded-lg">
                <Activity className="w-5 h-5 text-green-600" />
              </div>
              <span>Live Activity Feed</span>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-xs font-medium text-green-600">Real-time</span>
              </div>
            </h2>
            <div className="flex items-center space-x-2 bg-slate-50 rounded-lg px-3 py-1">
              <Clock className="w-4 h-4 text-slate-500" />
              <span className="text-xs text-slate-600 font-medium">Updates every 10s</span>
            </div>
          </div>
          
          <div className="space-y-3 max-h-32 overflow-y-auto">
            {pendingRequests.slice(0, 3).map((request) => (
              <div key={`activity-${request.id}`} className="flex items-center space-x-3 p-2 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <Clock className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <p className="text-sm font-medium text-gray-900">{request.requestId}</p>
                    {(request as any).proposedAction && getProposedActionBadge((request as any).proposedAction)}
                  </div>
                  <p className="text-xs text-gray-500">
                    Awaiting approval from {approverName} • {formatDate(request.submittedAt)}
                  </p>
                </div>
                <div className="text-xs text-gray-400">
                  Pending
                </div>
              </div>
            ))}
            {pendingRequests.length === 0 && (
              <div className="text-center py-4 text-gray-500 text-sm">
                No recent activity. All caught up! 🎉
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Filters and Search */}
        <div className="mb-6 bg-white/80 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-3 lg:space-y-0 gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search requests..."
                  className="w-full sm:w-48 lg:w-64 pl-10 pr-4 py-3 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white font-medium shadow-sm transition-all duration-200"
                />
              </div>
              
              <div className="flex space-x-2 sm:space-x-3">
                <select className="flex-1 sm:flex-none border border-gray-300 rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white font-medium shadow-sm">
                  <option value="">All Types</option>
                  <option value="loan">Loan Approvals</option>
                  <option value="expense">Expense Reports</option>
                  <option value="policy">Policy Changes</option>
                  <option value="credit">Credit Reviews</option>
                  <option value="budget">Budget Requests</option>
                </select>

                <select className="flex-1 sm:flex-none border border-gray-300 rounded-xl px-3 py-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-slate-900 bg-white font-medium shadow-sm">
                  <option value="">All Priorities</option>
                  <option value="urgent">🔴 Urgent</option>
                  <option value="high">🟠 High</option>
                  <option value="medium">🟡 Medium</option>
                  <option value="low">🟢 Low</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end">
              <button className="flex items-center space-x-2 px-4 py-3 text-sm border border-gray-300 rounded-xl hover:bg-white hover:shadow-md transition-all duration-200 font-medium">
                <Filter className="w-4 h-4 text-slate-500" />
                <span className="hidden sm:inline text-slate-700">Advanced Filters</span>
                <span className="sm:hidden text-slate-700">Filters</span>
              </button>
            </div>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedRequests.length > 0 && (
          <div className="mb-4 sm:mb-6 bg-blue-50 border border-blue-200 rounded-lg p-3 sm:p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
              <span className="text-sm font-medium text-blue-800">
                {selectedRequests.length} request(s) selected
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleBulkApprove}
                  className="flex items-center space-x-2 bg-green-600 text-white px-3 sm:px-4 py-2 text-sm rounded-lg hover:bg-green-700 transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span className="hidden sm:inline">Bulk Approve</span>
                  <span className="sm:hidden">Approve</span>
                </button>
                <button
                  onClick={handleBulkReject}
                  className="flex items-center space-x-2 bg-red-600 text-white px-3 sm:px-4 py-2 text-sm rounded-lg hover:bg-red-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden sm:inline">Bulk Reject</span>
                  <span className="sm:hidden">Reject</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Requests Table */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white/20 overflow-hidden">
          <div className="p-6 border-b border-gray-200/50 bg-gradient-to-r from-slate-50/50 to-blue-50/30">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                <div className="w-3 h-8 bg-gradient-to-b from-blue-500 to-violet-500 rounded-full"></div>
                Approval Queue
                <span className="text-sm font-normal text-slate-600">({pendingRequests.length} items)</span>
              </h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
              <thead className="bg-gradient-to-r from-slate-100/80 to-blue-100/60">
                <tr>
                  <th className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedRequests.length === pendingRequests.length && pendingRequests.length > 0}
                      onChange={handleSelectAll}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Request Details</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider hidden md:table-cell">Proposed Action</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider hidden sm:table-cell">Requester</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider hidden lg:table-cell">Priority & Status</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider hidden xl:table-cell">Timeline</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white/60 divide-y divide-gray-200/50">
                {pendingRequests.map((request) => (
                  <tr key={request.id} className="hover:bg-white/80 transition-all duration-200 hover:shadow-lg group">
                    <td className="px-6 py-4">
                      <input
                        type="checkbox"
                        checked={selectedRequests.includes(request.id)}
                        onChange={() => handleSelectRequest(request.id)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-start space-x-3">
                        <div className={`w-3 h-3 rounded-full mt-2 ${
                          request.priority === 'urgent' ? 'bg-red-500 animate-pulse' :
                          request.priority === 'high' ? 'bg-orange-500' :
                          'bg-blue-500'
                        }`}></div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <button
                              onClick={() => handleRequestIdClick(request.requestId)}
                              className="text-sm font-bold text-blue-600 hover:text-blue-800 hover:underline transition-all duration-200 cursor-pointer"
                              title="Click to view details"
                            >
                              {request.requestId}
                            </button>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              request.type === 'loan' ? 'bg-blue-100 text-blue-800' :
                              request.type === 'credit' ? 'bg-green-100 text-green-800' :
                              request.type === 'expense' ? 'bg-purple-100 text-purple-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {request.type.toUpperCase()}
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-slate-900 mb-1 line-clamp-1">{request.title}</p>
                          <p className="text-xs text-slate-600 line-clamp-2">{request.description}</p>

                          {/* Mobile condensed info */}
                          <div className="md:hidden mt-2 space-y-1">
                            {request.proposedAction && (
                              <div>{getProposedActionBadge(request.proposedAction)}</div>
                            )}
                            <div className="sm:hidden flex items-center space-x-1 text-xs text-slate-600">
                              <User className="w-3 h-3" />
                              <span className="font-medium">{request.requester.name}</span>
                            </div>
                            <div className="lg:hidden">
                              {getPriorityBadge(request.priority)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <div className="flex items-center">
                        {(request as any).proposedAction ?
                          getProposedActionBadge((request as any).proposedAction) :
                          <span className="text-xs text-slate-500 italic">No action specified</span>
                        }
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-slate-900 truncate">{request.requester.name}</div>
                          <div className="text-xs text-slate-600 truncate">{request.requester.department}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden lg:table-cell">
                      <div className="space-y-2">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                          request.priority === 'urgent' ? 'bg-red-100 text-red-800 border border-red-200' :
                          request.priority === 'high' ? 'bg-orange-100 text-orange-800 border border-orange-200' :
                          request.priority === 'medium' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' :
                          'bg-blue-100 text-blue-800 border border-blue-200'
                        }`}>
                          {request.priority === 'urgent' && <AlertTriangle className="w-3 h-3 mr-1" />}
                          {request.priority?.toUpperCase() || 'MEDIUM'}
                        </span>
                        <div className="text-xs">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${
                            'bg-yellow-100 text-yellow-800 border-yellow-200'
                          }`}>
                            PENDING
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden xl:table-cell">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2 text-sm text-slate-900">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          <span className="font-medium">{formatDate(request.submittedAt)}</span>
                        </div>
                        <div className="text-xs text-slate-500">
                          Submitted {request.submittedAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </div>
                        {request.dueDate && (
                          <div className="text-xs text-orange-600 font-medium">
                            Due: {request.dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {request.status === 'pending' && (request as any).proposedAction ? (
                        <div className="flex space-x-2">
                          {(request as any).proposedAction === 'approve' && (
                            <button
                              onClick={() => handleOpenRemarksModal(request.requestId, 'approve')}
                              disabled={processing.includes(request.requestId)}
                              className="inline-flex items-center px-3 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white text-xs font-semibold rounded-lg hover:from-green-600 hover:to-emerald-700 hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:transform-none"
                              title="Approve Request"
                            >
                              {processing.includes(request.requestId) ? (
                                <RefreshCw className="w-3 h-3 animate-spin mr-1" />
                              ) : (
                                <CheckCircle className="w-3 h-3 mr-1" />
                              )}
                              <span className="hidden sm:inline">Approve</span>
                            </button>
                          )}

                          {(request as any).proposedAction === 'otc' && (
                            <button
                              onClick={() => handleOpenRemarksModal(request.requestId, 'otc')}
                              disabled={processing.includes(request.requestId)}
                              className="inline-flex items-center px-3 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-semibold rounded-lg hover:from-blue-600 hover:to-blue-700 hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50"
                              title="Approve OTC (One Time Clearance)"
                            >
                              {processing.includes(request.requestId) ? (
                                <RefreshCw className="w-3 h-3 animate-spin mr-1" />
                              ) : (
                                <HandHeart className="w-3 h-3 mr-1" />
                              )}
                              <span className="hidden sm:inline">OTC</span>
                            </button>
                          )}

                          {(request as any).proposedAction === 'deferral' && (
                            <button
                              onClick={() => handleOpenRemarksModal(request.requestId, 'deferral')}
                              disabled={processing.includes(request.requestId)}
                              className="inline-flex items-center px-3 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white text-xs font-semibold rounded-lg hover:from-orange-600 hover:to-orange-700 hover:shadow-lg hover:scale-105 transition-all duration-200 disabled:opacity-50"
                              title="Approve Deferral"
                            >
                              {processing.includes(request.requestId) ? (
                                <RefreshCw className="w-3 h-3 animate-spin mr-1" />
                              ) : (
                                <Pause className="w-3 h-3 mr-1" />
                              )}
                              <span className="hidden sm:inline">Deferral</span>
                            </button>
                          )}
                        </div>
                      ) : request.status === 'pending' ? (
                        <span className="inline-flex items-center px-3 py-2 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800 border border-yellow-200">
                          <Clock className="w-3 h-3 mr-1" />
                          Pending
                        </span>
                      ) : request.status === 'approved' ? (
                        <span className="inline-flex items-center px-3 py-2 bg-gray-400 text-white text-xs font-semibold rounded-lg cursor-not-allowed opacity-60">
                          <Send className="w-3 h-3 mr-1" />
                          <span className="hidden sm:inline">Proceed</span>
                          <span className="sm:hidden">Go</span>
                        </span>
                      ) : (
                        <span className="text-gray-600 text-xs">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Empty State */}
            {pendingRequests.length === 0 && (
              <div className="text-center py-12">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">All Caught Up!</h3>
                <p className="text-slate-600 mb-4">No pending approvals at the moment. Great work!</p>
                <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all duration-200">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </button>
              </div>
            )}
          </div>
        </div>


        {/* Enhanced Action Modal for Three-Stage Approval */}
        {showActionModal && selectedRequestForAction && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-4 sm:p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">
                {selectedAction === 'approve' 
                  ? `Approve ${(selectedRequestForAction as any).proposedAction ? (selectedRequestForAction as any).proposedAction.charAt(0).toUpperCase() + (selectedRequestForAction as any).proposedAction.slice(1) : ''} Request`
                  : 'Reject Request'
                }
              </h3>
              
              {/* Show proposed action details */}
              {selectedAction === 'approve' && (selectedRequestForAction as any).proposedAction && (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="text-sm font-medium text-gray-700">Proposed Action:</span>
                    {getProposedActionBadge((selectedRequestForAction as any).proposedAction)}
                  </div>
                  <p className="text-xs text-gray-600">{selectedRequestForAction.description}</p>
                </div>
              )}
              
              {/* Auto-populated approver name */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Approver Name
                </label>
                <input
                  type="text"
                  value={approverName}
                  readOnly
                  className="w-full p-3 border border-gray-300 rounded-lg bg-gray-100 text-gray-700 cursor-not-allowed"
                  placeholder="Your name will be recorded"
                />
              </div>
              
              {/* Comments/Remarks */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {selectedAction === 'approve' ? 'Approval Comments (Optional)' : 'Rejection Reason (Required)'}
                </label>
                <textarea
                  value={actionComment}
                  onChange={(e) => setActionComment(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 bg-white"
                  rows={4}
                  placeholder={selectedAction === 'approve' 
                    ? 'Add any comments about this approval...' 
                    : 'Please provide a reason for rejection...'
                  }
                />
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowActionModal(false);
                    setActionComment('');
                    setSelectedRequestForAction(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleActionSubmit}
                  disabled={selectedAction === 'reject' && !actionComment.trim()}
                  className={`px-4 py-2 rounded-lg text-white ${
                    selectedAction === 'approve' 
                      ? 'bg-green-600 hover:bg-green-700' 
                      : 'bg-red-600 hover:bg-red-700'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {selectedAction === 'approve' 
                    ? `Approve ${(selectedRequestForAction as any).proposedAction ? (selectedRequestForAction as any).proposedAction.charAt(0).toUpperCase() + (selectedRequestForAction as any).proposedAction.slice(1) : 'Request'}`
                    : `Reject with ${approverName}`
                  }
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modern Redesigned Approval Modal */}
      {showRemarksModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Dynamic Header Based on Action */}
            <div className={`relative p-8 text-white ${
              selectedSpecificAction === 'approve' ? 'bg-gradient-to-br from-green-500 via-emerald-600 to-teal-600' :
              selectedSpecificAction === 'otc' ? 'bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600' :
              'bg-gradient-to-br from-amber-500 via-orange-600 to-red-500'
            }`}>
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent"></div>
                <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/10 -translate-y-16 translate-x-16"></div>
                <div className="absolute bottom-0 left-0 w-20 h-20 rounded-full bg-white/10 translate-y-10 -translate-x-10"></div>
              </div>

              <div className="relative flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-xl shadow-lg ${
                    selectedSpecificAction === 'approve' ? 'bg-green-400/20 border border-green-300/30' :
                    selectedSpecificAction === 'otc' ? 'bg-blue-400/20 border border-blue-300/30' :
                    'bg-amber-400/20 border border-amber-300/30'
                  }`}>
                    {selectedSpecificAction === 'approve' && <CheckCircle className="w-7 h-7" />}
                    {selectedSpecificAction === 'otc' && <HandHeart className="w-7 h-7" />}
                    {selectedSpecificAction === 'deferral' && <Pause className="w-7 h-7" />}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-1">
                      {selectedSpecificAction === 'approve' ? '✅ Approve Request' :
                       selectedSpecificAction === 'otc' ? '🤝 Approve OTC' :
                       '⏸️ Approve Deferral'}
                    </h2>
                    <p className="text-white/90 text-sm font-medium">
                      Request ID: <span className="bg-white/20 px-2 py-1 rounded-md font-mono">{selectedRequestForAction?.requestId}</span>
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowRemarksModal(false)}
                  className="p-2 hover:bg-white/20 rounded-xl transition-all duration-200 hover:scale-110"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Form Content */}
            <div className="p-8 space-y-6">
              {/* Approver Information Card */}
              <div className="bg-gradient-to-r from-slate-50 to-blue-50 border border-slate-200 rounded-xl p-5">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <label className="text-sm font-semibold text-gray-800">
                    Approver Information
                  </label>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={approverName}
                    placeholder="Auto-populated approver name"
                    className="w-full p-4 border-2 border-slate-200 rounded-xl bg-white text-slate-800 font-semibold shadow-sm cursor-not-allowed focus:outline-none"
                    required
                    readOnly
                    disabled
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-green-600 font-medium">Verified</span>
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mt-2 flex items-center">
                  <svg className="w-4 h-4 mr-1 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Auto-populated from your authenticated session
                </p>
              </div>

              {/* Remarks Section */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-amber-100 rounded-lg">
                    <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                    </svg>
                  </div>
                  <label className="text-sm font-semibold text-gray-800">
                    Approval Comments *
                  </label>
                </div>
                <div className="relative">
                  <textarea
                    value={remarksComment}
                    onChange={(e) => setRemarksComment(e.target.value)}
                    placeholder={`Enter your detailed comments for this ${selectedSpecificAction} action...`}
                    className="w-full p-4 border-2 border-slate-200 rounded-xl resize-none h-32 bg-white text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm transition-all duration-200 placeholder-slate-400"
                    required
                  />
                  <div className="absolute bottom-3 right-3 text-xs text-slate-400">
                    {remarksComment.length}/500
                  </div>
                </div>
                <p className="text-xs text-slate-600 flex items-center">
                  <svg className="w-4 h-4 mr-1 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Provide clear reasoning for your {selectedSpecificAction} decision
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="px-8 pb-8">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setShowRemarksModal(false)}
                  className="flex-1 px-6 py-3 text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl font-semibold transition-all duration-200 hover:scale-105 active:scale-95 border border-slate-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitRemarks}
                  disabled={!remarksComment.trim() || !approverName.trim() || processing.includes(selectedRequestForAction?.requestId)}
                  className={`flex-1 px-6 py-3 text-white font-semibold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg ${
                    selectedSpecificAction === 'approve' ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700' :
                    selectedSpecificAction === 'otc' ? 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700' :
                    'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700'
                  }`}
                >
                  {processing.includes(selectedRequestForAction?.requestId) ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      {selectedSpecificAction === 'approve' && <CheckCircle className="w-5 h-5" />}
                      {selectedSpecificAction === 'otc' && <HandHeart className="w-5 h-5" />}
                      {selectedSpecificAction === 'deferral' && <Pause className="w-5 h-5" />}
                      <span>
                        Submit {selectedSpecificAction === 'approve' ? 'Approval' :
                                selectedSpecificAction === 'otc' ? 'OTC' : 'Deferral'}
                      </span>
                    </div>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Query Chat Modal */}
      <QueryChatModal
        isOpen={isChatModalOpen}
        onClose={handleCloseChatModal}
        requestId={selectedRequestId || ''}
      />
    </div>
  );
};

export default PendingApprovals;

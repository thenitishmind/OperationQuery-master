'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ApprovalSidebar from './ApprovalSidebar';
import QueryChatModal from './QueryChatModal';
import {
  Clock,
  AlertTriangle,
  CheckCircle,
  Timer,
  Zap,
  Filter,
  Search,
  MoreVertical,
  ArrowUpRight,
  ArrowDownRight,
  ThumbsUp,
  FileCheck,
  Clock3,
  X,
  TrendingUp,
  Users,
  Calendar,
  Eye,
  Star,
  Activity,
  BarChart3,
  PieChart,
  RefreshCw,
  Bell,
  Settings,
  Download,
  Send,
  Pause,
  HandHeart
} from 'lucide-react';
import type { ApprovalRequest, ApprovalStats } from '@/types/approval';

const ApprovalDashboard: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [stats, setStats] = useState<ApprovalStats>({
    pendingCount: 0,
    urgentCount: 0,
    approvedToday: 0,
    averageApprovalTime: '0 hours',
    slaCompliance: 0
  });

  const [recentApprovals, setRecentApprovals] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [processingActions, setProcessingActions] = useState<Set<string>>(new Set());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [showRemarksModal, setShowRemarksModal] = useState(false);
  const [selectedAction, setSelectedAction] = useState<'approve' | 'otc' | 'deferral'>('approve');
  const [selectedRequestForAction, setSelectedRequestForAction] = useState<any>(null);
  const [remarksComment, setRemarksComment] = useState('');
  const [approverName, setApproverName] = useState('');

  // Fetch real-time approval data
  const fetchApprovalData = async () => {
    try {
      const response = await fetch('/api/approvals');
      const result = await response.json();

      if (result.success && result.data) {
        // Calculate real-time stats
        const allApprovals = result.data.approvals || [];

        console.log('🔍 Approval Dashboard Debug:', {
          totalApprovals: allApprovals.length,
          statusBreakdown: {
            pending: allApprovals.filter((a: any) => a.status === 'pending').length,
            approved: allApprovals.filter((a: any) => a.status === 'approved').length,
            otc: allApprovals.filter((a: any) => a.status === 'otc').length,
            deferred: allApprovals.filter((a: any) => a.status === 'deferred').length,
            rejected: allApprovals.filter((a: any) => a.status === 'rejected').length
          }
        });

        const pendingApprovals = allApprovals.filter((approval: any) => approval.status === 'pending');
        const urgentApprovals = allApprovals.filter((approval: any) => approval.priority === 'urgent' && approval.status === 'pending');
        const today = new Date().toDateString();
        const approvedToday = allApprovals.filter((approval: any) => {
          return (approval.status === 'approved' || approval.status === 'otc' || approval.status === 'deferred') &&
                 approval.approvedAt &&
                 new Date(approval.approvedAt).toDateString() === today;
        });

        // Calculate SLA compliance (mock calculation)
        const totalCompleted = allApprovals.filter((approval: any) =>
          approval.status === 'approved' || approval.status === 'otc' || approval.status === 'deferred'
        ).length;
        const slaCompliant = allApprovals.filter((approval: any) =>
          (approval.status === 'approved' || approval.status === 'otc' || approval.status === 'deferred') &&
          approval.slaStatus === 'on-time'
        ).length;
        const slaCompliance = totalCompleted > 0 ? Math.round((slaCompliant / totalCompleted) * 100) : 0;

        setStats({
          pendingCount: pendingApprovals.length,
          urgentCount: urgentApprovals.length,
          approvedToday: approvedToday.length,
          averageApprovalTime: result.data.stats?.averageApprovalTime || '2.5 hours',
          slaCompliance: slaCompliance
        });

        // Prioritize pending requests and show recent activity
        // Show pending first, then recently completed
        const pendingRequests = allApprovals.filter((approval: any) => approval.status === 'pending');
        const completedRequests = allApprovals.filter((approval: any) =>
          approval.status === 'approved' || approval.status === 'otc' || approval.status === 'deferred'
        ).sort((a: any, b: any) => new Date(b.approvedAt || b.submittedAt).getTime() - new Date(a.approvedAt || a.submittedAt).getTime());

        // Combine: all pending + top 5 recent completed
        const displayApprovals = [
          ...pendingRequests.sort((a: any, b: any) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()),
          ...completedRequests.slice(0, 5)
        ].slice(0, 15) // Show up to 15 total items
        .map((approval: any) => ({
          ...approval,
          submittedAt: new Date(approval.submittedAt),
          dueDate: approval.dueDate ? new Date(approval.dueDate) : undefined,
          approvedAt: approval.approvedAt ? new Date(approval.approvedAt) : undefined
        }));

        console.log('📋 Dashboard Display:', {
          pending: displayApprovals.filter(a => a.status === 'pending').length,
          completed: displayApprovals.filter(a => a.status !== 'pending').length,
          total: displayApprovals.length
        });

        setRecentApprovals(displayApprovals);
      }
    } catch (error) {
      console.error('Error fetching approval data:', error);
    } finally {
      setLoading(false);
    }
  };

    useEffect(() => {
    fetchApprovalData();
    
    // Set up reasonable polling for real-time updates
    const interval = setInterval(fetchApprovalData, 15000); // Every 15 seconds for better performance

    // Listen for real-time events
    const handleRealTimeUpdate = (event: any) => {
      console.log('📨 Approval Dashboard received real-time update:', event.detail);
      fetchApprovalData(); // Refresh data when updates occur
    };

    // Listen for approval-related updates
    window.addEventListener('queryUpdate', handleRealTimeUpdate);
    window.addEventListener('approvalUpdate', handleRealTimeUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener('queryUpdate', handleRealTimeUpdate);
      window.removeEventListener('approvalUpdate', handleRealTimeUpdate);
    };
  }, []);

  // Function to display success message (can be called from child components)
  const displaySuccessMessage = (message: string) => {
    setSuccessMessage(message);
    setShowSuccessMessage(true);

    // Auto-hide after 5 seconds
    setTimeout(() => {
      setShowSuccessMessage(false);
      setTimeout(() => setSuccessMessage(null), 300);
    }, 5000);
  };

  const handleRequestIdClick = (requestId: string) => {
    setSelectedRequestId(requestId);
    setIsChatModalOpen(true);
  };

  const handleCloseChatModal = () => {
    setIsChatModalOpen(false);
    setSelectedRequestId(null);
  };

  // Listen for approval events from child components
  useEffect(() => {
    const handleApprovalSuccess = (event: CustomEvent) => {
      displaySuccessMessage(event.detail.message);
    };

    window.addEventListener('approvalSuccess' as any, handleApprovalSuccess);
    return () => window.removeEventListener('approvalSuccess' as any, handleApprovalSuccess);
  }, []);

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      approved: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
      under_review: 'bg-blue-100 text-blue-800 border-blue-200'
    };
    
    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${styles[status as keyof typeof styles] || styles.pending}`}>
        {status.replace('_', ' ').toUpperCase()}
      </span>
    );
  };

  const getSLAIndicator = (slaStatus: string) => {
    const styles = {
      'on-time': 'text-green-600',
      'due-soon': 'text-yellow-600',
      'overdue': 'text-red-600'
    };
    
    return (
      <span className={`text-xs font-medium ${styles[slaStatus as keyof typeof styles] || styles['on-time']}`}>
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

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(date);
  };


  const handleOpenRemarksModal = (requestId: string, action: 'approve' | 'otc' | 'deferral') => {
    const request = recentApprovals.find(approval => approval.requestId === requestId);
    setSelectedRequestForAction(request);
    setSelectedAction(action);

    // Set the approver name from current user
    const currentApproverName = user?.name || 'Approval Team';
    setApproverName(currentApproverName);

    console.log('🔧 Opening remarks modal:', {
      action,
      requestId,
      approverName: currentApproverName,
      request: request ? 'found' : 'not found'
    });

    // Clear remarks for fresh input
    setRemarksComment('');
    setShowRemarksModal(true);
  };

  const handleSubmitRemarks = async () => {
    if (!selectedRequestForAction || !remarksComment.trim() || !approverName.trim()) return;

    const requestId = selectedRequestForAction.requestId;
    setProcessingActions(prev => new Set([...prev, requestId]));

    try {
      // Create combined comment with approver name
      const actionText = selectedAction === 'approve' ? 'Approved' : selectedAction === 'otc' ? 'OTC Approved' : 'Deferral Approved';
      const combinedComment = `${actionText} by: ${approverName.trim()}\n\nRemarks: ${remarksComment.trim()}`;

      const response = await fetch('/api/approvals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'approve', // Backend handles the specific action type
          requestIds: [requestId],
          comment: combinedComment,
          approverName: approverName.trim() || 'Approval Team',
          specificAction: selectedAction // Pass the specific action
        }),
      });

      const result = await response.json();

      if (result.success) {
        displaySuccessMessage(`Request ${requestId} has been ${selectedAction.toUpperCase()} with remarks`);
        fetchApprovalData(); // Refresh the data

        // Close modal and reset
        setShowRemarksModal(false);
        setRemarksComment('');
        setApproverName('');
        setSelectedRequestForAction(null);
      } else {
        throw new Error(result.error || 'Failed to process approval');
      }
    } catch (error) {
      console.error('Error processing approval:', error);
      displaySuccessMessage(`Error: Failed to ${selectedAction} request ${requestId}`);
    } finally {
      setProcessingActions(prev => {
        const newSet = new Set(prev);
        newSet.delete(requestId);
        return newSet;
      });
    }
  };

  return (
    <div className="flex bg-gradient-to-br from-indigo-50 via-white to-cyan-50 min-h-screen relative overflow-hidden">
      {/* Mobile Sidebar Toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="bg-white/95 backdrop-blur-sm p-3 rounded-xl shadow-xl border border-gray-200/50 hover:bg-white hover:shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95"
        >
          <svg className="w-6 h-6 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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

      {/* Sidebar - Hidden on mobile, shown with toggle */}
      <div className={`transform transition-transform duration-300 lg:transform-none lg:block ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      } fixed lg:relative z-40 lg:z-auto`}>
        <ApprovalSidebar pendingCount={stats.pendingCount} urgentCount={stats.urgentCount} />
      </div>
      
      {/* Main Content - Full width on mobile */}
      <div className="flex-1 w-full lg:ml-0 p-3 sm:p-4 md:p-6 lg:p-8 pt-20 lg:pt-6 overflow-hidden">
        {/* Header */}
        <div className="mb-4 md:mb-6 lg:mb-8">
          <div className="flex flex-col space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center min-w-0 flex-1">
                <div className="min-w-0 flex-1">
                  <h1 className="text-base sm:text-xl md:text-2xl lg:text-3xl font-bold text-slate-900 leading-tight truncate">
                    <span className="sm:hidden">Approval Dashboard</span>
                    <span className="hidden sm:inline bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">Bizloan Approval Center</span>
                  </h1>
                  <p className="text-xs sm:text-sm md:text-base text-slate-600 mt-0.5 sm:mt-1 truncate">
                    <span className="sm:hidden">Real-time approvals</span>
                    <span className="hidden sm:inline">Real-time approval workflow management and monitoring</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
                <span className="inline-flex items-center px-2 sm:px-3 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-green-400 to-emerald-500 text-white shadow-lg">
                  <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full mr-1 sm:mr-2 animate-pulse shadow-sm"></div>
                  <span className="hidden sm:inline">Live Approval Status</span>
                  <span className="sm:hidden">Live</span>
                </span>
                {loading && (
                  <div className="flex items-center space-x-1 sm:space-x-2 text-xs sm:text-sm text-black">
                    <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-b-2 border-blue-600"></div>
                    <span className="hidden lg:inline">Updating...</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Success Message */}
        {showSuccessMessage && successMessage && (
          <div className={`mb-6 p-6 rounded-2xl border transition-all duration-500 ${
            showSuccessMessage
              ? 'bg-gradient-to-r from-emerald-50 to-green-50 border-emerald-200 opacity-100 translate-y-0 shadow-lg'
              : 'opacity-0 -translate-y-4'
          }`}>
            <div className="flex items-center space-x-4">
              <div className="flex-shrink-0">
                <div className="bg-gradient-to-br from-emerald-400 to-green-500 p-2 rounded-xl shadow-lg">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <p className="text-emerald-900 font-semibold text-lg">{successMessage}</p>
                <p className="text-emerald-700 text-sm mt-1">
                  Query status has been updated and moved to Operations Dashboard → Query Resolved section.
                </p>
              </div>
              <button
                onClick={() => {
                  setShowSuccessMessage(false);
                  setTimeout(() => setSuccessMessage(null), 300);
                }}
                className="flex-shrink-0 text-emerald-500 hover:text-emerald-700 p-2 rounded-lg hover:bg-emerald-100 transition-all duration-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}

        {/* Mobile Navigation for smaller screens */}
        <div className="lg:hidden bg-white rounded-xl shadow-lg border border-gray-100 mb-4 md:mb-6">
          <div className="p-3 sm:p-4">
            <select
              value="dashboard"
              onChange={(e) => {
                // Handle navigation for different approval sections
                if (e.target.value !== 'dashboard') {
                  router.push(`/approval-dashboard/${e.target.value}`);
                }
              }}
              className="w-full p-2 sm:p-3 text-sm sm:text-base border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black bg-white font-bold"
            >
              <option value="dashboard" className="text-black font-bold">Dashboard Overview</option>
              <option value="pending-approvals" className="text-black font-bold">Pending Approvals ({stats.pendingCount})</option>
              <option value="my-approvals" className="text-black font-bold">My Approvals</option>
            </select>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6 mb-4 md:mb-6 lg:mb-8">
          <div className="bg-gradient-to-br from-white to-orange-50 rounded-xl shadow-lg hover:shadow-xl border border-orange-100 p-4 md:p-6 transition-all duration-200 hover:scale-105">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-black truncate">Pending</p>
                <p className="text-xl sm:text-2xl md:text-3xl font-bold text-black mt-0.5 sm:mt-1">{stats.pendingCount}</p>
              </div>
              <div className="bg-yellow-100 p-1.5 sm:p-2 md:p-3 rounded-lg flex-shrink-0">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-yellow-600" />
              </div>
            </div>
            <div className="flex items-center mt-2 sm:mt-3 md:mt-4 text-xs">
              <ArrowUpRight className="w-3 h-3 text-red-500 mr-1 flex-shrink-0" />
              <span className="text-red-600 font-medium">+2</span>
              <span className="text-black ml-1 truncate hidden sm:inline">from yesterday</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-white to-green-50 rounded-xl shadow-lg hover:shadow-xl border border-green-100 p-4 md:p-6 transition-all duration-200 hover:scale-105">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-black truncate">Approved Today</p>
                <p className="text-xl sm:text-2xl md:text-3xl font-bold text-black mt-0.5 sm:mt-1">{stats.approvedToday}</p>
              </div>
              <div className="bg-green-100 p-1.5 sm:p-2 md:p-3 rounded-lg flex-shrink-0">
                <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-green-600" />
              </div>
            </div>
            <div className="flex items-center mt-2 sm:mt-3 md:mt-4 text-xs">
              <ArrowUpRight className="w-3 h-3 text-green-500 mr-1 flex-shrink-0" />
              <span className="text-green-600 font-medium">+3</span>
              <span className="text-black ml-1 truncate hidden sm:inline">from yesterday</span>
            </div>
          </div>

          <div className="bg-gradient-to-br from-white to-blue-50 rounded-xl shadow-lg hover:shadow-xl border border-blue-100 p-4 md:p-6 col-span-2 lg:col-span-1 transition-all duration-200 hover:scale-105">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-black truncate">Avg Time</p>
                <p className="text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold text-black mt-0.5 sm:mt-1 truncate">{stats.averageApprovalTime}</p>
              </div>
              <div className="bg-blue-100 p-1.5 sm:p-2 md:p-3 rounded-lg flex-shrink-0">
                <Timer className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6 text-blue-600" />
              </div>
            </div>
            <div className="flex items-center mt-2 sm:mt-3 md:mt-4 text-xs">
              <ArrowDownRight className="w-3 h-3 text-green-500 mr-1 flex-shrink-0" />
              <span className="text-green-600 font-medium">-0.3h</span>
              <span className="text-black ml-1 truncate hidden sm:inline">from last week</span>
            </div>
          </div>
        </div>

        {/* Recent Approvals Activity Table */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200/50 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-gray-200/50 bg-gradient-to-r from-slate-50 to-blue-50/30">
            <div className="flex flex-col space-y-4">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                <div className="w-2 h-6 bg-gradient-to-b from-blue-500 to-violet-500 rounded-full"></div>
                Recent Approvals Activity
              </h2>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-3 sm:space-y-0 sm:space-x-4">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search requests..."
                    className="w-full pl-10 pr-4 py-3 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-700 bg-white/90 font-medium shadow-sm transition-all duration-200"
                  />
                </div>
                <button className="flex items-center justify-center space-x-2 px-4 py-3 border border-gray-300 rounded-xl hover:bg-white hover:shadow-md text-sm flex-shrink-0 text-slate-700 font-semibold transition-all duration-200">
                  <Filter className="w-4 h-4 text-slate-500" />
                  <span>Filter</span>
                </button>
              </div>
            </div>
          </div>
          
          <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-slate-100">
            <table className="w-full min-w-[768px]">
              <thead className="bg-gradient-to-r from-slate-100 to-blue-100/50">
                <tr>
                  <th className="px-3 sm:px-4 md:px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Request ID</th>
                  <th className="px-3 sm:px-4 md:px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider hidden sm:table-cell">Requester</th>
                  <th className="px-3 sm:px-4 md:px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Query Details</th>
                  <th className="px-3 sm:px-4 md:px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider hidden md:table-cell">Priority</th>
                  <th className="px-3 sm:px-4 md:px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider hidden lg:table-cell">Submitted</th>
                  <th className="px-3 sm:px-4 md:px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Status</th>
                  <th className="px-3 sm:px-4 md:px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider hidden xl:table-cell">Approver</th>
                  <th className="px-3 sm:px-4 md:px-6 py-4 text-left text-xs font-bold text-slate-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white/50 divide-y divide-gray-200/50">
                {recentApprovals.map((approval) => (
                  <tr key={approval.id} className="hover:bg-white/80 transition-all duration-200 hover:shadow-sm">
                    <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap">
                      <button
                        onClick={() => handleRequestIdClick(approval.requestId)}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline transition-all duration-200 cursor-pointer break-all px-2 py-1 rounded-lg hover:bg-blue-50"
                        title="Click to view query details and chat history"
                      >
                        {approval.requestId}
                      </button>
                    </td>
                    <td className="px-2 sm:px-3 md:px-6 py-2 sm:py-3 md:py-4 whitespace-nowrap hidden sm:table-cell">
                      <div>
                        <div className="text-xs font-medium text-black truncate">{(approval as any).requester?.name || (approval as any).submittedBy || 'Operations Team'}</div>
                        <div className="text-xs text-black truncate">{(approval as any).requester?.department || (approval as any).team || 'Operations'}</div>
                      </div>
                    </td>
                    <td className="px-2 sm:px-3 md:px-6 py-2 sm:py-3 md:py-4">
                      <div className="max-w-[200px] sm:max-w-xs">
                        <div className="text-xs font-medium text-black truncate" title={(approval as any).title || (approval as any).queryTitle || approval.description}>
                          {(approval as any).title || (approval as any).queryTitle || approval.description || 'Query request for approval'}
                        </div>
                        <div className="text-xs text-black mt-0.5 truncate">
                          {(approval as any).customerName && `Customer: ${(approval as any).customerName}`}
                          {(approval as any).appNo && ` • App: ${(approval as any).appNo}`}
                        </div>
                        {/* Show hidden info on mobile */}
                        <div className="sm:hidden mt-1 space-y-1">
                          <div className="text-xs text-black truncate">
                            {(approval as any).requester?.name || (approval as any).submittedBy || 'Operations Team'}
                          </div>
                          <div className="md:hidden">
                            <span className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium ${
                              approval.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                              approval.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                              approval.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {approval.priority?.toUpperCase() || 'MEDIUM'}
                            </span>
                          </div>
                          <div className="lg:hidden mt-1">
                            <div className="text-xs text-black">
                              {formatTime(approval.submittedAt)} • {approval.submittedAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-2 sm:px-3 md:px-6 py-2 sm:py-3 md:py-4 whitespace-nowrap hidden md:table-cell">
                      <span className={`inline-flex items-center px-2 sm:px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        approval.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                        approval.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                        approval.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {approval.priority?.toUpperCase() || 'MEDIUM'}
                      </span>
                    </td>
                    <td className="px-2 sm:px-3 md:px-6 py-2 sm:py-3 md:py-4 whitespace-nowrap text-xs text-black hidden lg:table-cell">
                      <div>
                        <div>{formatTime(approval.submittedAt)}</div>
                        <div className="text-xs text-black">
                          {approval.submittedAt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </div>
                      </div>
                    </td>
                    <td className="px-2 sm:px-3 md:px-6 py-2 sm:py-3 md:py-4 whitespace-nowrap">
                      {getStatusBadge(approval.status)}
                    </td>
                    <td className="px-2 sm:px-3 md:px-6 py-2 sm:py-3 md:py-4 whitespace-nowrap text-xs text-black hidden xl:table-cell">
                      {approval.approver?.name || '-'}
                    </td>
                    <td className="px-2 sm:px-3 md:px-6 py-2 sm:py-3 md:py-4 whitespace-nowrap text-xs text-black">
                      {approval.status === 'pending' && (approval as any).proposedAction ? (
                        <div className="flex space-x-1">
                          {(approval as any).proposedAction === 'approve' && (
                            <button
                              onClick={() => handleOpenRemarksModal(approval.requestId, 'approve')}
                              disabled={processingActions.has(approval.requestId)}
                              className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                              title="Approve Request"
                            >
                              {processingActions.has(approval.requestId) ? (
                                <div className="animate-spin rounded-full h-3 w-3 border-b border-white"></div>
                              ) : (
                                <CheckCircle className="w-3 h-3 mr-1" />
                              )}
                              <span className="hidden sm:inline">Approve</span>
                            </button>
                          )}

                          {(approval as any).proposedAction === 'otc' && (
                            <button
                              onClick={() => handleOpenRemarksModal(approval.requestId, 'otc')}
                              disabled={processingActions.has(approval.requestId)}
                              className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                              title="Approve OTC (One Time Clearance)"
                            >
                              {processingActions.has(approval.requestId) ? (
                                <div className="animate-spin rounded-full h-3 w-3 border-b border-white"></div>
                              ) : (
                                <HandHeart className="w-3 h-3 mr-1" />
                              )}
                              <span className="hidden sm:inline">OTC</span>
                            </button>
                          )}

                          {(approval as any).proposedAction === 'deferral' && (
                            <button
                              onClick={() => handleOpenRemarksModal(approval.requestId, 'deferral')}
                              disabled={processingActions.has(approval.requestId)}
                              className="inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded text-white bg-orange-600 hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50"
                              title="Approve Deferral"
                            >
                              {processingActions.has(approval.requestId) ? (
                                <div className="animate-spin rounded-full h-3 w-3 border-b border-white"></div>
                              ) : (
                                <Pause className="w-3 h-3 mr-1" />
                              )}
                              <span className="hidden sm:inline">Deferral</span>
                            </button>
                          )}
                        </div>
                      ) : approval.status === 'pending' ? (
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800 border border-yellow-200">
                          <Clock className="w-3 h-3 mr-1" />
                          Pending
                        </span>
                      ) : approval.status === 'approved' ? (
                        <span className="inline-flex items-center px-3 py-1.5 bg-gray-400 text-white text-xs font-semibold rounded-lg cursor-not-allowed opacity-60">
                          <Send className="w-3 h-3 mr-1" />
                          Proceed
                        </span>
                      ) : (
                        <span className="text-black text-xs">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="relative">
          <button className="w-14 h-14 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full shadow-2xl hover:shadow-3xl hover:scale-110 transition-all duration-300 flex items-center justify-center group">
            <Activity className="w-6 h-6 group-hover:rotate-12 transition-transform duration-300" />
          </button>
          <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs font-bold animate-pulse">
            {stats.urgentCount}
          </div>
        </div>
      </div>

      {/* Redesigned Approval Modal */}
      {showRemarksModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full mx-4 overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Dynamic Header Based on Action */}
            <div className={`relative p-8 text-white ${
              selectedAction === 'approve' ? 'bg-gradient-to-br from-green-500 via-emerald-600 to-teal-600' :
              selectedAction === 'otc' ? 'bg-gradient-to-br from-blue-500 via-indigo-600 to-purple-600' :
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
                    selectedAction === 'approve' ? 'bg-green-400/20 border border-green-300/30' :
                    selectedAction === 'otc' ? 'bg-blue-400/20 border border-blue-300/30' :
                    'bg-amber-400/20 border border-amber-300/30'
                  }`}>
                    {selectedAction === 'approve' && <CheckCircle className="w-7 h-7" />}
                    {selectedAction === 'otc' && <HandHeart className="w-7 h-7" />}
                    {selectedAction === 'deferral' && <Pause className="w-7 h-7" />}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold mb-1">
                      {selectedAction === 'approve' ? '✅ Approve Request' :
                       selectedAction === 'otc' ? '🤝 Approve OTC' :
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
                    placeholder={`Enter your detailed comments for this ${selectedAction} action...`}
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
                  Provide clear reasoning for your {selectedAction} decision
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
                  disabled={!remarksComment.trim() || !approverName.trim() || processingActions.has(selectedRequestForAction?.requestId)}
                  className={`flex-1 px-6 py-3 text-white font-semibold rounded-xl transition-all duration-200 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg ${
                    selectedAction === 'approve' ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700' :
                    selectedAction === 'otc' ? 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700' :
                    'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700'
                  }`}
                >
                  {processingActions.has(selectedRequestForAction?.requestId) ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      {selectedAction === 'approve' && <CheckCircle className="w-5 h-5" />}
                      {selectedAction === 'otc' && <HandHeart className="w-5 h-5" />}
                      {selectedAction === 'deferral' && <Pause className="w-5 h-5" />}
                      <span>
                        Submit {selectedAction === 'approve' ? 'Approval' :
                                selectedAction === 'otc' ? 'OTC' : 'Deferral'}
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

export default ApprovalDashboard;

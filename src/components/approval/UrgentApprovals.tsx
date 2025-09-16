'use client';

import React, { useState, useEffect } from 'react';
import ApprovalSidebar from './ApprovalSidebar';
import QueryChatModal from './QueryChatModal';
import {
  AlertTriangle,
  Clock,
  CheckCircle,
  X,
  User,
  DollarSign,
  Calendar,
  Zap,
  ArrowRight,
  Send,
  RefreshCw,
  HandHeart
} from 'lucide-react';
import type { ApprovalRequest } from '@/types/approval';

const UrgentApprovals: React.FC = () => {
  const [urgentRequests, setUrgentRequests] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
  const [isChatModalOpen, setIsChatModalOpen] = useState(false);
  const [processing, setProcessing] = useState<string[]>([]);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showRemarksModal, setShowRemarksModal] = useState(false);
  const [selectedSpecificAction, setSelectedSpecificAction] = useState<'approve' | 'otc' | 'deferral'>('approve');
  const [selectedRequestForAction, setSelectedRequestForAction] = useState<any>(null);
  const [remarksComment, setRemarksComment] = useState('');

  // Fetch real-time urgent approval data
  const fetchUrgentApprovals = async () => {
    try {
      const response = await fetch('/api/approvals?priority=urgent');
      const result = await response.json();
      
      if (result.success && result.data) {
        const urgentApprovals = result.data.approvals.filter((approval: any) => 
          approval.priority === 'urgent' && approval.status === 'pending'
        ).map((approval: any) => ({
          ...approval,
          submittedAt: new Date(approval.submittedAt),
          dueDate: approval.dueDate ? new Date(approval.dueDate) : undefined
        }));
        
        setUrgentRequests(urgentApprovals);
      }
    } catch (error) {
      console.error('Error fetching urgent approvals:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUrgentApprovals();
    
    // Set up polling for real-time updates every 10 seconds
    const interval = setInterval(fetchUrgentApprovals, 10000);
    
    return () => clearInterval(interval);
  }, []);

  // Handle opening remarks modal for specific approval actions
  const handleOpenRemarksModal = (requestId: string, action: 'approve' | 'otc' | 'deferral') => {
    const request = urgentRequests.find(req => req.requestId === requestId);
    setSelectedRequestForAction(request);
    setSelectedSpecificAction(action);
    setRemarksComment('');
    setShowRemarksModal(true);
  };

  // Handle submitting remarks for specific approval actions
  const handleSubmitRemarks = async () => {
    if (!selectedRequestForAction || !remarksComment.trim()) return;

    const requestId = selectedRequestForAction.requestId;
    setProcessing(prev => [...prev, requestId]);

    try {
      const response = await fetch('/api/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'approve', // Backend handles the specific action type
          requestIds: [requestId],
          comment: remarksComment.trim(),
          approverName: 'Approval Team',
          specificAction: selectedSpecificAction // Pass the specific action
        }),
      });

      const result = await response.json();

      if (result.success) {
        // Refresh the urgent requests immediately
        await fetchUrgentApprovals();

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

  const handleApprove = (requestId: string) => {
    console.log('Approve request:', requestId);
    // Implement approve logic
  };

  const handleReject = (requestId: string) => {
    console.log('Reject request:', requestId);
    // Implement reject logic
  };

  const handleQuickApprove = (requestId: string) => {
    console.log('Quick approve request:', requestId);
    // Implement quick approve logic
  };

  const handleRequestIdClick = (requestId: string) => {
    setSelectedRequestId(requestId);
    setIsChatModalOpen(true);
  };

  const handleCloseChatModal = () => {
    setIsChatModalOpen(false);
    setSelectedRequestId(null);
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

  const getTimeRemaining = (dueDate: Date) => {
    const now = new Date();
    const diff = dueDate.getTime() - now.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diff < 0) {
      return { text: 'OVERDUE', color: 'text-red-600', bgColor: 'bg-red-100' };
    } else if (hours < 2) {
      return { text: `${hours}h ${minutes}m`, color: 'text-red-600', bgColor: 'bg-red-100' };
    } else if (hours < 24) {
      return { text: `${hours}h ${minutes}m`, color: 'text-yellow-600', bgColor: 'bg-yellow-100' };
    } else {
      const days = Math.floor(hours / 24);
      return { text: `${days}d ${hours % 24}h`, color: 'text-green-600', bgColor: 'bg-green-100' };
    }
  };

  return (
    <div className="flex bg-gray-50 min-h-screen">
      <ApprovalSidebar pendingCount={12} urgentCount={urgentRequests.length} />
      
      {/* Main Content */}
      <div className="ml-64 flex-1 p-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-8 h-8 text-red-600" />
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">Urgent Approvals</h1>
                  <p className="text-gray-600 mt-1">Critical requests requiring immediate attention</p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="bg-red-100 border border-red-200 rounded-lg px-4 py-2">
                <span className="text-red-800 font-semibold text-sm">
                  {urgentRequests.length} urgent request(s)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Alert Banner */}
        <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded-r-lg">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">
                <span className="font-medium">Attention:</span> These requests have urgent priority or are approaching SLA deadlines. 
                Review and take action immediately to maintain service levels.
              </p>
            </div>
          </div>
        </div>

        {/* Urgent Requests Cards */}
        <div className="space-y-6">
          {urgentRequests.map((request) => {
            const timeRemaining = getTimeRemaining(request.dueDate!);
            
            return (
              <div key={request.id} className="bg-white rounded-xl shadow-sm border-l-4 border-red-500 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  {/* Request Details */}
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <button
                        onClick={() => handleRequestIdClick(request.requestId)}
                        className="text-lg font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer transition-colors"
                        title="Click to view query details and chat history"
                      >
                        {request.requestId}
                      </button>
                      <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-xs font-semibold uppercase">
                        {request.priority}
                      </span>
                      <span className="capitalize bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-xs font-medium">
                        {request.type}
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{request.title}</h3>
                    <p className="text-gray-600 mb-4">{request.description}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      {/* Requester */}
                      <div className="flex items-center space-x-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">{request.requester.name}</p>
                          <p className="text-xs text-gray-500">{request.requester.department}</p>
                        </div>
                      </div>
                      
                      {/* Amount */}
                      {request.amount && (
                        <div className="flex items-center space-x-2">
                          <DollarSign className="w-4 h-4 text-gray-400" />
                          <div>
                            <p className="text-sm font-semibold text-gray-900">
                              {formatCurrency(request.amount, request.currency)}
                            </p>
                            <p className="text-xs text-gray-500">Amount</p>
                          </div>
                        </div>
                      )}
                      
                      {/* Due Date */}
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {formatDate(request.dueDate!)}
                          </p>
                          <p className="text-xs text-gray-500">Due Date</p>
                        </div>
                      </div>
                    </div>
                    
                    {/* Time Remaining */}
                    <div className="flex items-center space-x-2 mb-4">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${timeRemaining.bgColor} ${timeRemaining.color}`}>
                        {timeRemaining.text} remaining
                      </span>
                    </div>
                  </div>
                  
                  {/* Action Status */}
                  <div className="flex flex-col items-center space-y-2 ml-6">
                    {request.status === 'pending' && (request as any).proposedAction ? (
                      <div className="flex flex-col space-y-2">
                        {(request as any).proposedAction === 'approve' && (
                          <button
                            onClick={() => handleOpenRemarksModal(request.requestId, 'approve')}
                            disabled={processing.includes(request.requestId)}
                            className="flex items-center space-x-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-3 rounded-lg hover:from-green-600 hover:to-emerald-700 hover:shadow-lg transition-all duration-200 font-medium disabled:opacity-50"
                            title="Approve Request"
                          >
                            {processing.includes(request.requestId) ? (
                              <RefreshCw className="w-4 h-4 animate-spin" />
                            ) : (
                              <CheckCircle className="w-4 h-4" />
                            )}
                            <span>Approve</span>
                          </button>
                        )}

                        {(request as any).proposedAction === 'otc' && (
                          <button
                            onClick={() => handleOpenRemarksModal(request.requestId, 'otc')}
                            disabled={processing.includes(request.requestId)}
                            className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-4 py-3 rounded-lg hover:from-blue-600 hover:to-blue-700 hover:shadow-lg transition-all duration-200 font-medium disabled:opacity-50"
                            title="Approve OTC (One Time Clearance)"
                          >
                            {processing.includes(request.requestId) ? (
                              <RefreshCw className="w-4 h-4 animate-spin" />
                            ) : (
                              <HandHeart className="w-4 h-4" />
                            )}
                            <span>Approve OTC</span>
                          </button>
                        )}

                        {(request as any).proposedAction === 'deferral' && (
                          <button
                            onClick={() => handleOpenRemarksModal(request.requestId, 'deferral')}
                            disabled={processing.includes(request.requestId)}
                            className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-3 rounded-lg hover:from-orange-600 hover:to-orange-700 hover:shadow-lg transition-all duration-200 font-medium disabled:opacity-50"
                            title="Approve Deferral"
                          >
                            {processing.includes(request.requestId) ? (
                              <RefreshCw className="w-4 h-4 animate-spin" />
                            ) : (
                              <Clock className="w-4 h-4" />
                            )}
                            <span>Approve Deferral</span>
                          </button>
                        )}
                      </div>
                    ) : request.status === 'pending' ? (
                      <span className="inline-flex items-center px-4 py-3 rounded-lg text-sm font-semibold bg-yellow-100 text-yellow-800 border border-yellow-200">
                        <Clock className="w-4 h-4 mr-2" />
                        Pending Review
                      </span>
                    ) : request.status === 'approved' ? (
                      <span className="flex items-center space-x-2 bg-gray-400 text-white px-4 py-3 rounded-lg cursor-not-allowed opacity-60 font-medium">
                        <Send className="w-4 h-4" />
                        <span>Proceed</span>
                      </span>
                    ) : (
                      <span className="text-gray-600 text-sm font-medium">Processed</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {urgentRequests.length === 0 && (
          <div className="text-center py-12">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Urgent Approvals</h3>
            <p className="text-gray-600">Great! All urgent requests have been processed.</p>
          </div>
        )}
      </div>

      {/* Remarks Modal */}
      {showRemarksModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-2xl max-w-md w-full">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-t-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="bg-white/20 p-2 rounded-lg">
                    {selectedSpecificAction === 'approve' && <CheckCircle className="w-5 h-5" />}
                    {selectedSpecificAction === 'otc' && <HandHeart className="w-5 h-5" />}
                    {selectedSpecificAction === 'deferral' && <Clock className="w-5 h-5" />}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">
                      {selectedSpecificAction === 'approve' ? 'Approve Request' :
                       selectedSpecificAction === 'otc' ? 'Approve OTC' :
                       'Approve Deferral'}
                    </h2>
                    <p className="text-blue-100 text-sm">
                      Request ID: {selectedRequestForAction?.requestId}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowRemarksModal(false)}
                  className="text-white hover:text-gray-200 transition-colors p-2 hover:bg-white/10 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Remarks/Comments *
                </label>
                <textarea
                  value={remarksComment}
                  onChange={(e) => setRemarksComment(e.target.value)}
                  placeholder="Enter your remarks or comments for this approval action..."
                  className="w-full p-3 border border-gray-300 rounded-lg resize-none h-24 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={() => setShowRemarksModal(false)}
                  className="flex-1 px-4 py-2 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSubmitRemarks}
                  disabled={!remarksComment.trim() || processing.includes(selectedRequestForAction?.requestId)}
                  className="flex-1 px-4 py-2 text-white bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {processing.includes(selectedRequestForAction?.requestId) ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processing...
                    </div>
                  ) : (
                    `Submit ${selectedSpecificAction === 'approve' ? 'Approval' :
                              selectedSpecificAction === 'otc' ? 'OTC' : 'Deferral'}`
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

export default UrgentApprovals;

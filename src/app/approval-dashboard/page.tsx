'use client';

import React from 'react';
import ApprovalDashboard from '@/components/approval/ApprovalDashboard';
import { AuthProvider } from '@/contexts/AuthContext';

export default function ApprovalDashboardPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <style jsx global>{`
        body {
          overflow-x: hidden;
        }
        
        /* Hide other dashboard elements when on approval dashboard */
        .approval-dashboard-only {
          isolation: isolate;
        }
        
        /* Ensure full viewport usage */
        html, body, #__next {
          height: 100%;
          margin: 0;
          padding: 0;
        }
        
        /* Mobile responsive fixes */
        @media (max-width: 768px) {
          .mobile-scroll {
            -webkit-overflow-scrolling: touch;
          }

          /* Improve mobile table scrolling */
          .scrollbar-thin::-webkit-scrollbar {
            height: 4px;
          }

          .scrollbar-thin::-webkit-scrollbar-track {
            background: #f1f5f9;
            border-radius: 4px;
          }

          .scrollbar-thin::-webkit-scrollbar-thumb {
            background: #cbd5e1;
            border-radius: 4px;
          }

          .scrollbar-thin::-webkit-scrollbar-thumb:hover {
            background: #94a3b8;
          }
        }

        /* Better scrollbar styling for all devices */
        .scrollbar-thin {
          scrollbar-width: thin;
          scrollbar-color: #cbd5e1 #f1f5f9;
        }
      `}</style>
      <AuthProvider>
        <div className="approval-dashboard-only">
          <ApprovalDashboard />
        </div>
      </AuthProvider>
    </div>
  );
}

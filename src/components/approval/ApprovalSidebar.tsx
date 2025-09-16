'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  Clock,
  AlertTriangle,
  CheckCircle,
  Home,
  LogOut
} from 'lucide-react';

interface SidebarProps {
  pendingCount?: number;
  urgentCount?: number;
}

const ApprovalSidebar: React.FC<SidebarProps> = ({ 
  pendingCount: propPendingCount, 
  urgentCount: propUrgentCount 
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, user } = useAuth();
  const [stats, setStats] = useState({
    pendingCount: propPendingCount || 0,
    urgentCount: propUrgentCount || 0
  });
  const [loading, setLoading] = useState(true);

  // Fetch real-time approval stats
  const fetchApprovalStats = async () => {
    try {
      const response = await fetch('/api/approvals');
      const result = await response.json();
      
      if (result.success) {
        const pendingApprovals = result.data.approvals.filter(
          (approval: any) => approval.status === 'pending'
        );
        const urgentApprovals = result.data.approvals.filter(
          (approval: any) => approval.priority === 'urgent' && approval.status === 'pending'
        );
        
        setStats({
          pendingCount: pendingApprovals.length,
          urgentCount: urgentApprovals.length
        });
      }
    } catch (error) {
      console.error('Error fetching approval stats:', error);
      // Fallback to props or default values
      setStats({
        pendingCount: propPendingCount || 0,
        urgentCount: propUrgentCount || 0
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApprovalStats();
    
    // Set up polling for real-time updates every 30 seconds
    const interval = setInterval(fetchApprovalStats, 30000);
    
    return () => clearInterval(interval);
  }, [propPendingCount, propUrgentCount]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      href: '/approval-dashboard',
      badge: null,
    },
    {
      id: 'pending-approvals',
      label: 'Pending Approvals',
      icon: Clock,
      href: '/approval-dashboard/pending-approvals',
      badge: loading ? '...' : stats.pendingCount,
      badgeColor: 'bg-red-500',
    },
    {
      id: 'my-approvals',
      label: 'My Approvals',
      icon: CheckCircle,
      href: '/approval-dashboard/my-approvals',
      badge: null,
    },
  ];

  const isActive = (href: string) => {
    if (href === '/approval-dashboard') {
      return pathname === href;
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="bg-gradient-to-b from-slate-900 via-indigo-900 to-slate-900 text-white w-64 min-h-screen fixed left-0 top-0 z-40 shadow-2xl lg:relative lg:block border-r border-slate-700/50 backdrop-blur-xl">
      {/* Enhanced Logo and Title */}
      <div className="p-6 border-b border-slate-700/30 bg-gradient-to-r from-slate-800/30 to-indigo-900/30 backdrop-blur">
        <Link href="/approval-dashboard" className="flex items-center space-x-3 group">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-xl blur-sm opacity-75 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative bg-gradient-to-br from-white to-blue-50 p-3 rounded-xl group-hover:shadow-lg transition-all duration-300 flex-shrink-0">
              <Image
                src="/logo.png"
                alt="Bizloan Logo"
                width={54}
                height={50}
                className="w-29 h-11"
              />
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center space-x-1 mt-1">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
              <span className="text-xs text-emerald-300 font-medium">Live</span>
            </div>
          </div>
        </Link>
      </div>

      {/* Enhanced Navigation Menu */}
      <nav className="mt-6">
        <div className="px-4 mb-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Navigation</h3>
        </div>
        <ul className="space-y-2 px-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className={`relative flex items-center justify-between p-4 rounded-xl transition-all duration-300 group overflow-hidden ${
                    active
                      ? 'bg-gradient-to-r from-blue-500/20 to-purple-600/20 text-white border border-blue-400/30 shadow-lg'
                      : 'text-slate-300 hover:bg-slate-700/30 hover:text-white hover:border-slate-600/50 hover:shadow-md border border-transparent'
                  }`}
                >
                  {active && (
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-600/10 animate-pulse"></div>
                  )}

                  <div className="relative flex items-center space-x-3 min-w-0">
                    <div className={`p-2 rounded-lg transition-all duration-300 ${
                      active
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg'
                        : 'bg-slate-700/50 group-hover:bg-slate-600/50'
                    }`}>
                      <Icon
                        className={`w-4 h-4 flex-shrink-0 transition-transform duration-300 ${
                          active ? 'text-white scale-110' : 'text-slate-400 group-hover:text-white group-hover:scale-105'
                        }`}
                      />
                    </div>
                    <span className={`font-semibold text-sm truncate transition-all duration-300 ${
                      active ? 'text-white' : 'group-hover:text-white'
                    }`}>
                      {item.label}
                    </span>
                  </div>

                  {item.badge && (
                    <div className="relative">
                      <span className={`${item.badgeColor || 'bg-red-500'} text-white text-xs px-2.5 py-1 rounded-full font-bold min-w-[24px] text-center flex-shrink-0 shadow-lg animate-pulse`}>
                        {item.badge}
                      </span>
                      {item.badge !== '...' && parseInt(item.badge.toString()) > 0 && (
                        <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-400 rounded-full animate-ping"></div>
                      )}
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Quick Stats Section */}
        <div className="px-4 mt-8">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Quick Stats</h3>
          <div className="space-y-3">
            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-3 border border-slate-700/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                  <span className="text-xs text-slate-300">Pending</span>
                </div>
                <span className="text-sm font-bold text-orange-400">{loading ? '...' : stats.pendingCount}</span>
              </div>
            </div>

            <div className="bg-slate-800/50 backdrop-blur rounded-xl p-3 border border-slate-700/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-slate-300">Urgent</span>
                </div>
                <span className="text-sm font-bold text-red-400">{loading ? '...' : stats.urgentCount}</span>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Enhanced Bottom Section */}
      <div className="absolute bottom-6 left-4 right-4 space-y-4">
        {/* User Info with Enhanced Design */}
        {user && (
          <div className="relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-600/10 rounded-xl"></div>
            <div className="relative p-4 rounded-xl bg-slate-800/60 backdrop-blur border border-slate-600/30 hover:border-slate-500/50 transition-all duration-300">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {user.name?.charAt(0) || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-slate-400 mb-1">Logged in as</div>
                  <div className="text-sm text-white font-semibold truncate">{user.name}</div>
                  <div className="text-xs text-slate-400 truncate">ID: {user.employeeId}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2">
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 p-3 rounded-xl text-slate-300 hover:bg-gradient-to-r hover:from-red-500 hover:to-red-600 hover:text-white transition-all duration-300 group hover:shadow-lg border border-transparent hover:border-red-400/30"
          >
            <div className="p-1.5 rounded-lg bg-slate-700/50 group-hover:bg-red-500/20 transition-all duration-300">
              <LogOut className="w-4 h-4 text-slate-400 group-hover:text-white flex-shrink-0 transition-colors duration-300" />
            </div>
            <span className="font-semibold text-sm">Logout</span>
          </button>

          {/* Back to Main App */}
          <Link
            href="/"
            className="w-full flex items-center space-x-3 p-3 rounded-xl text-slate-300 hover:bg-slate-700/50 hover:text-white transition-all duration-300 group hover:shadow-md border border-transparent hover:border-slate-600/50"
          >
            <div className="p-1.5 rounded-lg bg-slate-700/50 group-hover:bg-slate-600/50 transition-all duration-300">
              <Home className="w-4 h-4 text-slate-400 group-hover:text-white flex-shrink-0 transition-colors duration-300" />
            </div>
            <span className="font-semibold text-sm">Back to Main App</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ApprovalSidebar;

import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  X, Building2, BarChart3, Package, ShoppingCart, Warehouse, DollarSign, 
  TrendingUp, Store, Truck, Settings, User, Activity, Shield, TestTube, 
  Target, Brain, Search, Shield as ShieldIcon, MessageSquare, Server, 
  Globe, Zap, Award, FileText, TrendingDown, Calculator, LineChart, 
  Database, Gauge, CheckCircle, PieChart, Users, TrendingDown as TrendingDownIcon,
  BarChart, Activity as ActivityIcon, Target as TargetIcon, Brain as BrainIcon,
  DollarSign as DollarSignIcon, LineChart as LineChartIcon, Database as DatabaseIcon,
  Gauge as GaugeIcon, CheckCircle as CheckCircleIcon, ChevronDown, ChevronRight
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

interface SidebarProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

// Main Operations
const operationsNavigation = [
  { name: 'Dashboard', href: '/', icon: BarChart3 },
  { name: 'Products', href: '/products', icon: Package },
  { name: 'Orders', href: '/orders', icon: ShoppingCart },
  { name: 'Inventory', href: '/inventory', icon: Warehouse },
  { name: 'Marketplace', href: '/marketplace', icon: Store },
  { name: 'Vendors', href: '/vendors', icon: Truck },
];

// System & Configuration
const systemNavigation = [
  { name: 'Pricing', href: '/pricing', icon: DollarSign },
  { name: 'Performance', href: '/performance', icon: Activity },
  { name: 'Security', href: '/security', icon: Shield },
  { name: 'Settings', href: '/settings', icon: Settings },
  { name: 'Profile', href: '/profile', icon: User },
];

// Phase 6A Advanced Features
const phase6aNavigation = [
  { name: 'Sourcing Rules', href: '/sourcing-rules', icon: Target },
  { name: 'Purchasing AI', href: '/purchasing-ai', icon: Brain },
  { name: 'Marketplace Discovery', href: '/marketplace-discovery', icon: Search },
  { name: 'Price Protection', href: '/price-protection', icon: ShieldIcon },
];

// Phase 6A Management Interfaces
const phase6aManagementNavigation = [
  { name: 'Stock Management', href: '/stock-management', icon: Package },
  { name: 'Fulfillment', href: '/fulfillment', icon: Truck },
  { name: 'Customer Communication', href: '/customer-communication', icon: MessageSquare },
  { name: 'Warehouse Management', href: '/warehouse', icon: Warehouse },
];

// Phase 6A Vendor & Automation
const phase6aVendorAutomationNavigation = [
  { name: 'CWR Vendor Integration', href: '/cwr-vendor', icon: Server },
  { name: 'Vendor Integration', href: '/vendor-integration', icon: Globe },
  { name: 'Automation Config', href: '/automation-config', icon: Settings },
  { name: 'Automation Dashboard', href: '/automation-dashboard', icon: Zap },
];

// Analytics - Consolidated
const analyticsNavigation = [
  // Core Analytics
  { name: 'Analytics Dashboard', href: '/analytics-dashboard', icon: BarChart3 },
  { name: 'Executive Dashboard', href: '/executive-dashboard', icon: Award },
  { name: 'Operational Reports', href: '/operational-reports', icon: FileText },
  { name: 'Report Builder', href: '/report-builder', icon: Users },
  
  // Market Intelligence
  { name: 'Competitive Analysis', href: '/competitive-analysis', icon: TargetIcon },
  { name: 'Market Trends', href: '/market-trends', icon: TrendingUp },
  { name: 'Opportunity Scoring', href: '/opportunity-scoring', icon: BrainIcon },
  
  // Financial Analytics
  { name: 'Profitability Analysis', href: '/profitability-analysis', icon: DollarSignIcon },
  { name: 'Cost Optimization', href: '/cost-optimization', icon: TrendingDownIcon },
  { name: 'Revenue Forecasting', href: '/revenue-forecasting', icon: LineChartIcon },
  
  // System Analytics
  { name: 'System Integration', href: '/system-integration', icon: DatabaseIcon },
  { name: 'Performance Optimization', href: '/performance-optimization', icon: GaugeIcon },
  { name: 'Testing & Validation', href: '/testing-validation', icon: CheckCircleIcon },
];

export const Sidebar: React.FC<SidebarProps> = ({ open, setOpen }) => {
  const { tenant } = useAuth();
  
  // State for collapsible sections
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({
    operations: false,
    automation: false,
    management: false,
    vendorIntegration: false,
    analytics: false,
    system: false,
  });

  const toggleSection = (section: string) => {
    setCollapsedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <>
      {/* Mobile sidebar overlay */}
      <div
        className={`fixed inset-0 z-40 lg:hidden ${
          open ? 'block' : 'hidden'
        }`}
        onClick={() => setOpen(false)}
      >
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" />
      </div>

      {/* Sidebar */}
      <div
        className={`w-64 bg-white shadow-lg flex-shrink-0 lg:block ${
          open ? 'block' : 'hidden'
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex h-16 items-center justify-between px-6 border-b border-gray-200">
            <div className="flex items-center">
              <Building2 className="h-8 w-8 text-indigo-600" />
              <div className="ml-3">
                <h1 className="text-lg font-semibold text-gray-900">
                  Vault Modernization
                </h1>
                <p className="text-sm text-gray-500">Demo Company</p>
              </div>
            </div>
            <button
              type="button"
              className="lg:hidden rounded-md p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100"
              onClick={() => setOpen(false)}
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 px-4 py-4 overflow-y-auto">
            {/* Operations Section */}
            <div className="mb-4">
              <button
                onClick={() => toggleSection('operations')}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 transition-colors"
              >
                <span>Operations</span>
                {collapsedSections.operations ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {!collapsedSections.operations && (
                <div className="mt-2 space-y-1">
                  {operationsNavigation.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.name}
                        to={item.href}
                        className={({ isActive }) =>
                          `group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                            isActive
                              ? 'bg-indigo-100 text-indigo-700'
                              : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                          }`
                        }
                        onClick={() => setOpen(false)}
                      >
                        <Icon className="mr-3 h-5 w-5" />
                        {item.name}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
            
            {/* Automation & AI Section */}
            <div className="mb-4">
              <button
                onClick={() => toggleSection('automation')}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 transition-colors"
              >
                <span>Automation & AI</span>
                {collapsedSections.automation ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {!collapsedSections.automation && (
                <div className="mt-2 space-y-1">
                  {phase6aNavigation.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.name}
                        to={item.href}
                        className={({ isActive }) =>
                          `group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                            isActive
                              ? 'bg-blue-100 text-blue-700'
                              : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                          }`
                        }
                        onClick={() => setOpen(false)}
                      >
                        <Icon className="mr-3 h-5 w-5" />
                        {item.name}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Management Section */}
            <div className="mb-4">
              <button
                onClick={() => toggleSection('management')}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 transition-colors"
              >
                <span>Management</span>
                {collapsedSections.management ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {!collapsedSections.management && (
                <div className="mt-2 space-y-1">
                  {phase6aManagementNavigation.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.name}
                        to={item.href}
                        className={({ isActive }) =>
                          `group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                            isActive
                              ? 'bg-green-100 text-green-700'
                              : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                          }`
                        }
                        onClick={() => setOpen(false)}
                      >
                        <Icon className="mr-3 h-5 w-5" />
                        {item.name}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Vendor Integration Section */}
            <div className="mb-4">
              <button
                onClick={() => toggleSection('vendorIntegration')}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 transition-colors"
              >
                <span>Vendor Integration</span>
                {collapsedSections.vendorIntegration ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {!collapsedSections.vendorIntegration && (
                <div className="mt-2 space-y-1">
                  {phase6aVendorAutomationNavigation.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.name}
                        to={item.href}
                        className={({ isActive }) =>
                          `group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                            isActive
                              ? 'bg-orange-100 text-orange-700'
                              : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                          }`
                        }
                        onClick={() => setOpen(false)}
                      >
                        <Icon className="mr-3 h-5 w-5" />
                        {item.name}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Analytics Section */}
            <div className="mb-4">
              <button
                onClick={() => toggleSection('analytics')}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 transition-colors"
              >
                <span>Analytics</span>
                {collapsedSections.analytics ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {!collapsedSections.analytics && (
                <div className="mt-2 space-y-1">
                  {analyticsNavigation.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.name}
                        to={item.href}
                        className={({ isActive }) =>
                          `group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                            isActive
                              ? 'bg-purple-100 text-purple-700'
                              : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                          }`
                        }
                        onClick={() => setOpen(false)}
                      >
                        <Icon className="mr-3 h-5 w-5" />
                        {item.name}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>

            {/* System & Configuration Section */}
            <div className="mb-4">
              <button
                onClick={() => toggleSection('system')}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider hover:text-gray-700 transition-colors"
              >
                <span>System & Configuration</span>
                {collapsedSections.system ? (
                  <ChevronRight className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>
              {!collapsedSections.system && (
                <div className="mt-2 space-y-1">
                  {systemNavigation.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.name}
                        to={item.href}
                        className={({ isActive }) =>
                          `group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                            isActive
                              ? 'bg-gray-100 text-gray-700'
                              : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                          }`
                        }
                        onClick={() => setOpen(false)}
                      >
                        <Icon className="mr-3 h-5 w-5" />
                        {item.name}
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>
          </nav>

          {/* Footer */}
          <div className="border-t border-gray-200 p-4">
            <div className="text-xs text-gray-500">
              <p>Version 1.0.0</p>
              <p>© 2024 Vault Modernization</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}; 
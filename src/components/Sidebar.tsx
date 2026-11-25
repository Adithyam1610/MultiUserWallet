import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  History,
  LayoutDashboard,
  LogOut,
  UserCircle2,
  Wallet,
  X,
} from 'lucide-react';
import type { AppPage, UserProfile } from '../types';
import { formatCategoryLabel } from '../utils/format';

interface SidebarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  user: UserProfile;
  onLogout: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: AppPage; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'balance', label: 'Wallet Balance', icon: Wallet },
  { id: 'deposit', label: 'Add Money', icon: ArrowDownToLine },
  { id: 'transfer', label: 'Money Transfer', icon: ArrowLeftRight },
  { id: 'withdraw', label: 'Withdraw Money', icon: ArrowUpFromLine },
  { id: 'history', label: 'Transaction History', icon: History },
  { id: 'profile', label: 'User Profile', icon: UserCircle2 },
];

export function Sidebar({
  activePage,
  onNavigate,
  user,
  onLogout,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  function handleNavClick(page: AppPage) {
    onNavigate(page);
    onCloseMobile();
  }

  const sidebarContent = (
    <div className="h-full flex flex-col bg-white border-r border-slate-200 w-64">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-violet-600 flex items-center justify-center text-white">
            <Wallet className="w-4 h-4" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            BlueVault
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Main Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  isActive ? 'text-blue-600' : 'text-slate-400'
                }`}
              />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Signed-in User Summary & Sign Out */}
      <div className="p-4 border-t border-slate-200 bg-violet-50/40 shrink-0">
        <div className="mb-3">
          <div className="text-sm font-semibold text-slate-900 truncate">{user.fullName}</div>
          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
            <span className="font-mono">{user.accountNumber}</span>
            <span aria-hidden="true">·</span>
            <span className="text-violet-700 font-medium">
              {formatCategoryLabel(user.category)}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5 text-slate-500" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block shrink-0">{sidebarContent}</aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}

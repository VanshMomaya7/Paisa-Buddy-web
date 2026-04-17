"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Home,
    User,
    Activity,
    CreditCard,
    Receipt,
    Settings,
    Calendar,
    HelpCircle,
    ChevronRight,
    CloudRain,
    FileText,
    Target,
    ShieldCheck,
    Zap
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import useSidebarStore from '../store/useSidebarStore';

const Sidebar = () => {
    const { activeTab, setActiveTab } = useSidebarStore();
    const { user, logout } = useAuthStore();
    const pathname = usePathname();

    const menuItems = [
        { name: 'Home', icon: Home, path: '/dashboard' },
        { name: 'Weather', icon: CloudRain, path: '/money-weather' },
        { name: 'Budgeting', icon: Target, path: '/adaptive-budgeting' },
        { name: 'Cards', icon: CreditCard, path: '/credit' },
        { name: 'Agents', icon: Receipt, path: '/agents' },
        { name: 'Docs', icon: FileText, path: '/document-assistant' },
        { name: 'e-Shram', icon: ShieldCheck, path: '/e-shram' },
        { name: 'Quick Tools', icon: Zap, path: '/quick-tools' },
    ];

    const bottomItems = [
        { name: 'Help Center', icon: HelpCircle },
        { name: 'Settings', icon: Settings },
    ];

    const handleLogout = async () => {
        await logout();
        window.location.href = '/';
    };

    return (
        <aside className="w-64 h-screen fixed left-0 top-0 bg-white border-r border-[#CFE3D8] flex flex-col p-6 z-40 overflow-y-auto hidden md:flex">
            <div className="flex items-center gap-2 mb-10 cursor-pointer">
                <Link href="/" className="flex items-center gap-2">
                    <div className="bg-[#10b981] p-1.5 rounded-lg">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                    <span className="text-xl font-black tracking-tighter text-[#1E3A2F]">Paisa Buddy</span>
                </Link>
            </div>

            <div className="space-y-1 mb-8">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    // Check if current path matches
                    const isActive = pathname === item.path || activeTab === item.name;
                    return (
                        <Link
                            key={item.name}
                            href={item.path}
                            onClick={() => setActiveTab(item.name)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                ? 'bg-[#1E3A2F] text-white shadow-lg shadow-emerald-900/10'
                                : 'text-gray-400 hover:bg-[#FAFAF7] hover:text-[#1E3A2F]'
                                }`}
                        >
                            <Icon size={18} strokeWidth={isActive ? 2.5 : 2} />
                            <span className={`text-[13px] font-bold ${isActive ? 'tracking-wide' : ''}`}>
                                {item.name}
                            </span>
                        </Link>
                    );
                })}
            </div>

            <div className="space-y-1 mb-auto">
                {bottomItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.name;
                    return (
                        <button
                            key={item.name}
                            onClick={() => setActiveTab(item.name)}
                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                ? 'bg-[#1E3A2F] text-white'
                                : 'text-gray-400 hover:bg-[#FAFAF7] hover:text-[#1E3A2F]'
                                }`}
                        >
                            <Icon size={18} />
                            <span className="text-[13px] font-bold">{item.name}</span>
                        </button>
                    );
                })}
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl border border-[#CFE3D8] bg-[#FAFAF7] cursor-pointer hover:border-emerald-200 transition-colors" onClick={handleLogout}>
                <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-[#1E3A2F] text-xs font-bold">
                    {user?.email?.[0].toUpperCase() || 'K'}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold text-[#1E3A2F] truncate">
                        {user?.displayName || 'Ketan Gaikwad'}
                    </p>
                    <p className="text-[9px] text-gray-400 truncate">
                        {user?.email || 'ketangaikwad035@gmail.com'}
                    </p>
                </div>
                <ChevronRight size={14} className="text-gray-400" />
            </div>
        </aside>
    );
};

export default Sidebar;

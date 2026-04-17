import React from 'react';
import Sidebar from '../../components/Sidebar';

export default function DashboardLayout({ children }) {
    return (
        <div className="flex bg-[#FAFAF7] text-[#1E3A2F] font-sans selection:bg-[#CFE3D8] min-h-screen">
            <Sidebar />
        <div className="flex-1 overflow-x-hidden min-h-screen">
                {children}
            </div>
        </div>
    );
}

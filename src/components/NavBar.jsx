"use client";
import React from "react";
import useAuthStore from "../store/useAuthStore";
import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';

const NavBar = () => {
  const { openLogin, openSignUp, user, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  // Hide navbar on dashboard routes - sidebar handles navigation there
  const dashboardRoutes = ['/dashboard', '/agents', '/policy-agent', '/taxation-agent', '/money-weather', '/adaptive-budgeting', '/document-assistant', '/e-shram', '/quick-tools', '/credit'];
  if (dashboardRoutes.includes(pathname)) return null;

  return (
    <nav className="fixed top-6 left-1/2 -translate-x-1/2 w-[90%] max-w-5xl h-14 bg-white/40 backdrop-blur-xl border border-white/30 rounded-full flex items-center justify-between px-8 z-50">
      <div className="text-lg font-black tracking-tighter text-[#1E3A2F] cursor-pointer" onClick={() => router.push('/')}>
        Paisa Buddy
      </div>

      {!user && (
        <div className="hidden md:flex gap-8 text-[11px] font-bold uppercase tracking-widest text-gray-400">
          <span>Forecast</span>
          <span>Security</span>
          <span>Ledger</span>
        </div>
      )}

      <div className="flex items-center gap-4">
        {user ? (
          <>
            <div className="hidden md:block text-right mr-2">
              <div className="text-[9px] font-bold uppercase tracking-widest text-emerald-600">Active Agent</div>
              <div className="text-[10px] font-bold text-[#1E3A2F]">{user.email?.split('@')[0]}</div>
            </div>

            <button
              onClick={() => router.push('/dashboard')}
              className="bg-[#1E3A2F] text-white px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-xl active:scale-95 transition-all"
            >
              Dashboard
            </button>

            <button
              onClick={async () => {
                await logout();
                router.push('/');
              }}
              className="text-[11px] font-bold uppercase tracking-widest text-gray-400 hover:text-red-500"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <button onClick={openLogin} className="bg-[#1E3A2F] text-white px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-xl active:scale-95 transition-all">Login</button>
            <button onClick={openSignUp} className="border border-[#1E3A2F] text-[#1E3A2F] px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest active:scale-95 transition-all">Sign Up</button>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;

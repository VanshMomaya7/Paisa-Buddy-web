"use client";
import React, { useEffect } from 'react';
import useAuthStore from '../store/useAuthStore';
import AuthModal from '../components/AuthModal';

export default function ClientWrapper({ children }) {
  const { initializeAuth } = useAuthStore();

  useEffect(() => {
    const unsubscribe = initializeAuth();
    return () => unsubscribe();
  }, [initializeAuth]);

  return (
    <>
      <AuthModal />
      {children}
    </>
  );
}

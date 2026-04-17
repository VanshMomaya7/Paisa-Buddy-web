"use client";
import dynamic from 'next/dynamic';
import NavBar from '../components/NavBar';

const PaisaBuddyLandingPage = dynamic(() => import('../components/PaisaBuddyLandingPage'), {
    ssr: false,
});

export default function Home() {
    return (
        <div className="min-h-screen bg-[#FAFAF7] text-[#1E3A2F] font-sans selection:bg-[#CFE3D8] overflow-hidden">
            <NavBar />
            <PaisaBuddyLandingPage />
        </div>
    );
}

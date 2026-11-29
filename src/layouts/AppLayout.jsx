import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import TopBar from '../components/ui/TopBar';
import BottomTabNav from '../components/ui/BottomTabNav';
import BackgroundVideo from '../components/BackgroundVideo';
import Navbar from '../components/Navbar'; // Keep for legacy/admin reference if needed, or remove if fully replacing
// import '../styles/AppLayout.css'; // Removed in favor of Tailwind

const AppLayout = () => {
    const location = useLocation();

    // Determine if we should show the App Shell (Top/Bottom bars)
    // We assume public routes need the shell. Admin still uses its own layout (likely not wrapped here or handled by routing)
    // But if AppLayout wraps EVERYTHING, we need to conditionally render.
    // Based on App.jsx, AppLayout wraps public routes. Admin likely has its own or we check path.
    const isPublicRoute = !location.pathname.startsWith('/admin') &&
        !location.pathname.startsWith('/pos') &&
        !location.pathname.startsWith('/login') &&
        !location.pathname.startsWith('/register');

    return (
        <div
            className="min-h-screen w-full flex justify-center bg-[#121212] text-gray-100"
            style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
        >
            {/* Background Video - Global */}
            <div className="fixed inset-0 z-0 opacity-20 pointer-events-none">
                <BackgroundVideo />
            </div>

            {/* Desktop Navbar (Hidden on Mobile) */}
            <div className="fixed top-0 left-0 right-0 z-50 hidden md:block">
                {isPublicRoute && <Navbar />}
            </div>

            {/* 
                Application Frame:
                - Mobile: Simulates App (rounded corners if in 'simulator' mode, but here we want full screen mobile experience usually? 
                  The previous plan said "App Shell on mobile". 
                  Let's make it w-full on mobile, and max-w-7xl on desktop (Full Website).
            */}
            <div className="w-full md:max-w-7xl md:mx-auto h-[100dvh] md:h-auto md:min-h-screen bg-transparent relative shadow-none md:shadow-none overflow-hidden md:overflow-visible flex flex-col transition-all duration-300">

                {/* Top Navigation - Mobile Only */}
                {isPublicRoute && <TopBar />}

                {/* Main Content Area */}
                {/* Mobile: pt-16 pb-20 (space for bars). Desktop: pt-24 (space for Navbar) */}
                <main className={`flex-1 overflow-y-auto md:overflow-visible scrollbar-hide ${isPublicRoute ? 'pt-16 pb-20 md:pt-28 md:pb-0' : ''} relative z-10`}>
                    <Outlet />
                </main>

                {/* Bottom Navigation - Mobile Only */}
                {isPublicRoute && <BottomTabNav />}

            </div>
        </div>
    );
};

export default AppLayout;

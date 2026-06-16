/**
 * @file src/components/common/Sidebar.tsx
 * @description Responsive navigation component. Renders as a vertical sidebar 
 * on desktop and an auto-hiding bottom navigation bar on mobile devices.
 */

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, GraduationCap, BookOpen, Kanban, Database } from 'lucide-react';

const menuItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Study', path: '/study', icon: GraduationCap },
  { name: 'Notebook', path: '/notebook', icon: BookOpen },
  { name: 'Mocks', path: '/mock-generator', icon: Kanban },
  { name: 'Ingestion', path: '/data-ingestion', icon: Database },
];

export default function ResponsiveNavigation() {
  const pathname = usePathname();
  
  // Mobile Scroll-to-Hide State
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    // Only apply scroll logic on mobile devices
    if (typeof window === 'undefined' || window.innerWidth >= 768) return;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      // Hide bar if scrolling down and passed the very top
      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setIsVisible(false);
      } 
      // Show bar if scrolling up
      else if (currentScrollY < lastScrollY) {
        setIsVisible(true);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  return (
    <>
      {/* =========================================
          DESKTOP SIDEBAR (Hidden on Mobile)
          ========================================= */}
      <aside className="w-64 border-r border-white/5 bg-slate-950/20 backdrop-blur-xl h-[calc(100vh-57px)] p-4 hidden md:flex flex-col justify-between">
        <div className="space-y-1.5">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest px-3 block mb-4">
            Workspace Modules
          </span>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link key={item.path} href={item.path} className="relative block">
                  <div className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors relative z-10 ${
                    isActive ? 'text-slate-300' : 'text-slate-500 hover:text-slate-200'
                  }`}>
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    <span className="font-mono tracking-wide">{item.name}</span>
                  </div>
                  {isActive && (
                    <motion.div
                      layoutId="sidebarActiveBubble"
                      className="absolute inset-0 bg-slate-700/30 border border-slate-500/20 rounded-xl z-0"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* =========================================
          MOBILE BOTTOM NAV (Hidden on Desktop)
          ========================================= */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-0 left-0 right-0 z-50 md:hidden pb-safe" // pb-safe ensures it respects iOS home indicators
          >
            {/* Gradient shadow to separate content from nav */}
            <div className="absolute inset-x-0 -top-8 h-8 bg-gradient-to-t from-slate-950/80 to-transparent pointer-events-none" />
            
            <nav className="bg-[#0c0c0e]/90 backdrop-blur-xl border-t border-white/5 flex justify-around items-center px-2 pt-2 pb-4">
              {menuItems.map((item) => {
                const isActive = pathname === item.path;
                return (
                  <Link key={item.path} href={item.path} className="relative flex flex-col items-center justify-center w-16 p-2 rounded-xl">
                    <div className={`relative z-10 flex flex-col items-center transition-colors ${
                      isActive ? 'text-slate-200' : 'text-slate-500'
                    }`}>
                      <item.icon className={`w-5 h-5 mb-1 ${isActive ? 'scale-110' : 'scale-100'} transition-transform`} />
                      <span className="text-[9px] font-mono uppercase tracking-wider">{item.name}</span>
                    </div>
                    {isActive && (
                      <motion.div
                        layoutId="mobileNavActiveBubble"
                        className="absolute inset-0 bg-slate-700/20 border border-slate-500/10 rounded-xl z-0"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
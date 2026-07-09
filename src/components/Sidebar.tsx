/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  Briefcase, 
  BookOpen, 
  CalendarCheck, 
  FileBarChart, 
  LogOut, 
  Menu, 
  X,
  School,
  Sun,
  Moon
} from 'lucide-react';
import { User } from '../types';

interface SidebarProps {
  currentUser: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export default function Sidebar({ currentUser, activeTab, setActiveTab, onLogout, isDarkMode, onToggleTheme }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['School Admin', 'Teacher', 'Student'] },
    { id: 'users', label: 'User Management', icon: Users, roles: ['School Admin', 'Teacher', 'Student'] }, // Accessible to all for password, admins see full CRUD
    { id: 'students', label: 'Student Directory', icon: GraduationCap, roles: ['School Admin', 'Teacher', 'Student'] },
    { id: 'teachers', label: 'Teacher Directory', icon: Briefcase, roles: ['School Admin', 'Teacher'] },
    { id: 'classes', label: 'Classes & Subjects', icon: BookOpen, roles: ['School Admin', 'Teacher'] },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck, roles: ['School Admin', 'Teacher', 'Student'] }, // Student sees their own attendance
    { id: 'reports', label: 'Academic Reports', icon: FileBarChart, roles: ['School Admin', 'Teacher', 'Student'] }
  ];

  // Filter menu items by user role
  const filteredItems = menuItems.filter(item => item.roles.includes(currentUser.role));

  const toggleSidebar = () => setIsOpen(!isOpen);

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Top Header Bar */}
      <header className="lg:hidden h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-4 text-white fixed top-0 left-0 right-0 z-30 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-600 rounded-lg text-white">
            <School className="w-5 h-5" />
          </div>
          <span className="font-sans font-bold text-lg tracking-tight text-emerald-400">DugsiPlus</span>
        </div>
        <button 
          id="btn-mobile-menu"
          onClick={toggleSidebar} 
          className="p-2 text-slate-400 hover:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors"
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Backdrop for mobile drawer */}
      {isOpen && (
        <div 
          id="sidebar-backdrop"
          onClick={() => setIsOpen(false)} 
          className="lg:hidden fixed inset-0 bg-black/60 z-30 backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Navigation Sidebar Panel (Desktop: Sticky, Mobile: Drawer sliding from left) */}
      <aside 
        id="app-sidebar"
        className={`fixed lg:sticky top-0 left-0 bottom-0 z-40 w-72 bg-slate-950 text-slate-100 flex flex-col justify-between border-r border-slate-900 h-screen transition-transform duration-300 ease-in-out lg:translate-x-0 pt-16 lg:pt-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Branding Section (Desktop only) */}
        <div className="hidden lg:flex items-center gap-3 p-6 border-b border-slate-900 bg-slate-950">
          <div className="p-2.5 bg-emerald-600 rounded-xl text-white shadow-lg shadow-emerald-900/20">
            <School className="w-6 h-6" />
          </div>
          <div className="flex flex-col">
            <span className="font-sans font-bold text-xl tracking-tight text-white leading-tight">DugsiPlus</span>
            <span className="text-[10px] uppercase font-mono tracking-widest text-emerald-500 font-semibold">Academy Portal</span>
          </div>
        </div>

        {/* Mid Navigation Links */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5 custom-scrollbar">
          <div className="px-3 mb-2">
            <p className="text-[10px] uppercase tracking-wider font-mono text-slate-500 font-bold">Main Navigation</p>
          </div>
          
          <nav className="space-y-1">
            {filteredItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                    isActive 
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-900/10 font-semibold' 
                      : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <IconComponent className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                    isActive ? 'scale-105' : 'text-slate-400 group-hover:scale-105 group-hover:text-emerald-400'
                  }`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Active User Profile & Actions Card */}
        <div className="p-4 border-t border-slate-900 bg-slate-950/60">
          <div className="flex items-center gap-3 p-3 bg-slate-900/60 rounded-xl mb-3 border border-slate-900/40">
            <img 
              id="sidebar-user-avatar"
              src={currentUser.avatarUrl || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"} 
              alt={currentUser.name} 
              className="w-10 h-10 rounded-lg object-cover ring-2 ring-emerald-500/20"
              referrerPolicy="no-referrer"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-100 truncate leading-none mb-1">{currentUser.name}</p>
              <div className="flex items-center gap-1.5">
                <span className={`inline-block w-1.5 h-1.5 rounded-full ${currentUser.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                <span className="text-[11px] font-mono tracking-wider uppercase text-emerald-400 font-bold">{currentUser.role}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-2 mb-2">
            <button
              id="btn-toggle-theme"
              onClick={onToggleTheme}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-900 hover:text-white border border-slate-900 transition-all duration-200"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400 shrink-0" /> : <Moon className="w-4 h-4 text-indigo-400 shrink-0" />}
              <span>{isDarkMode ? 'Light Theme' : 'Dark Theme'}</span>
            </button>
          </div>

          <button
            id="btn-sidebar-logout"
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:bg-rose-950/40 hover:text-rose-400 border border-transparent hover:border-rose-900/30 transition-all duration-200"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

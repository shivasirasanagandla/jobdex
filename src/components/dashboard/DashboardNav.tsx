import React from 'react';
import { Home, User, LogOut, Bell } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { ExpandableTabs, type TabItem } from "@/components/ui/expandable-tabs";

type NavItem = {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
} | {
  type: "separator";
};

export function DashboardNav() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const navItems: TabItem[] = [
    { 
      title: "Dashboard", 
      icon: Home,
      onClick: () => navigate('/dashboard')
    },
    { 
      title: "Notifications", 
      icon: Bell,
      onClick: () => navigate('/notifications')
    },
    { 
      title: "Profile", 
      icon: User,
      onClick: () => navigate('/profile')
    },
    { type: "separator" },
    { 
      title: "Logout", 
      icon: LogOut,
      onClick: () => {
        localStorage.removeItem('isAuthenticated');
        localStorage.removeItem('userEmail');
        navigate('/'); // Navigate to landing page
      }
    },
  ];

  // Determine active tab based on current route
  const getActiveTabIndex = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 0;
    if (path.startsWith('/notifications')) return 1;
    if (path.startsWith('/profile')) return 2;
    return null;
  };

  return (
    <div className="fixed top-4 left-0 right-0 z-50">
      <div className="flex justify-center w-full px-4">
        <div className="bg-gray-900/80 backdrop-blur-md rounded-full border border-gray-800 shadow-lg">
          <ExpandableTabs 
            tabs={navItems}
            activeColor="text-indigo-400"
            className="border-none bg-transparent p-1"
            onChange={(index) => index !== null && navItems[index].onClick()}
          />
        </div>
      </div>
    </div>
  );
}

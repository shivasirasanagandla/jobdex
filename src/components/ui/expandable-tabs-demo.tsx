import { Bell, Home, HelpCircle, Settings, Shield, Mail, User, FileText, Lock, Briefcase, LayoutDashboard } from "lucide-react";
import { ExpandableTabs } from "./expandable-tabs";

export function ExpandableTabsDemo() {
  const mainTabs = [
    { title: "Dashboard", icon: LayoutDashboard },
    { title: "Notifications", icon: Bell },
    { title: "Profile", icon: User },
    { type: "separator" },
    { title: "Logout", icon: Lock },
  ];

  const settingsTabs = [
    { title: "Profile", icon: User },
    { title: "Account", icon: Settings },
    { title: "Security", icon: Shield },
    { type: "separator" },
    { title: "Help", icon: HelpCircle },
    { title: "Documents", icon: FileText },
  ];

  return (
    <div className="space-y-8 p-4">
      <div>
        <h3 className="text-lg font-medium mb-2">Main Navigation</h3>
        <ExpandableTabs 
          tabs={mainTabs} 
          className="border-gray-200 dark:border-gray-800"
          onChange={(index) => console.log('Selected tab:', index)}
        />
      </div>
      
      <div>
        <h3 className="text-lg font-medium mb-2">Settings</h3>
        <ExpandableTabs 
          tabs={settingsTabs} 
          activeColor="text-blue-500"
          className="border-blue-200 dark:border-blue-800"
        />
      </div>
    </div>
  );
}

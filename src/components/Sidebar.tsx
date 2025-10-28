import { Users, Heart, Settings, Shield, Search } from "lucide-react";

interface SidebarProps {
  currentView: string;
  onViewChange: (view: "leads" | "saved" | "admin" | "profile") => void;
  userProfile: any;
  isAdmin: boolean;
}

export function Sidebar({ currentView, onViewChange, userProfile, isAdmin }: SidebarProps) {
  const menuItems = [
    {
      id: "leads",
      label: "Browse Leads",
      icon: Search,
      description: "Search and filter leads",
    },
    {
      id: "saved",
      label: "Saved Leads",
      icon: Heart,
      description: "Your saved leads",
    },
    {
      id: "profile",
      label: "Profile",
      icon: Users,
      description: "Manage preferences",
    },
  ];

  if (isAdmin) {
    menuItems.push({
      id: "admin",
      label: "Admin Panel",
      icon: Shield,
      description: "Manage users & import data",
    });
  }

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-bold text-gray-900">LeadManager</h2>
        <p className="text-sm text-gray-600 mt-1">Lead Management System</p>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => onViewChange(item.id as any)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                    isActive
                      ? "bg-blue-50 text-blue-700 border border-blue-200"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? "text-blue-600" : "text-gray-500"}`} />
                  <div>
                    <div className="font-medium">{item.label}</div>
                    <div className="text-xs text-gray-500">{item.description}</div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="bg-blue-50 rounded-lg p-3">
          <div className="text-sm font-medium text-blue-900">Credits Available</div>
          <div className="text-2xl font-bold text-blue-600">{userProfile?.credits || 0}</div>
          <div className="text-xs text-blue-700 mt-1">
            Email unlock: 2 credits • Phone unlock: 4 credits
          </div>
        </div>
      </div>
    </div>
  );
}

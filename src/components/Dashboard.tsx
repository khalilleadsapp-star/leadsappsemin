import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { SignOutButton } from "../SignOutButton";
import { Sidebar } from "./Sidebar";
import { LeadsView } from "./LeadsView";
import { SavedLeadsView } from "./SavedLeadsView";
import { AdminPanel } from "./AdminPanel";
import { ProfileView } from "./ProfileView";

type View = "leads" | "saved" | "admin" | "profile";

export function Dashboard() {
  const [currentView, setCurrentView] = useState<View>("leads");
  const userProfile = useQuery(api.users.getUserProfile);
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const createProfile = useMutation(api.users.createUserProfile);

  useEffect(() => {
    if (loggedInUser && userProfile === null) {
      createProfile();
    }
  }, [loggedInUser, userProfile, createProfile]);

  if (userProfile === undefined || loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        userProfile={userProfile}
        isAdmin={userProfile?.isAdmin || false}
      />
      
      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {currentView === "leads" && "Browse Leads"}
              {currentView === "saved" && "Saved Leads"}
              {currentView === "admin" && "Admin Panel"}
              {currentView === "profile" && "Profile"}
            </h1>
            <p className="text-sm text-gray-600">
              Welcome back, {loggedInUser?.email}
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="text-sm text-gray-600">
              Credits: <span className="font-semibold text-blue-600">{userProfile?.credits || 0}</span>
            </div>
            <SignOutButton />
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          {currentView === "leads" && <LeadsView />}
          {currentView === "saved" && <SavedLeadsView />}
          {currentView === "admin" && userProfile?.isAdmin && <AdminPanel />}
          {currentView === "profile" && <ProfileView />}
        </main>
      </div>
    </div>
  );
}

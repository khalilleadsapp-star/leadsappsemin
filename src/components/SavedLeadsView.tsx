import { usePaginatedQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Mail, Phone, Heart, Download } from "lucide-react";
import { toast } from "sonner";

export function SavedLeadsView() {
  const {
    results: savedLeads,
    status,
    loadMore,
  } = usePaginatedQuery(api.leads.getSavedLeads, {}, { initialNumItems: 20 });

  const unsaveLead = useMutation(api.leads.unsaveLead);
  const unlockEmail = useMutation(api.leads.unlockEmail);
  const unlockPhone = useMutation(api.leads.unlockPhone);

  const handleUnsaveLead = async (leadId: string) => {
    try {
      await unsaveLead({ leadId: leadId as any });
      toast.success("Lead removed from saved");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to remove lead");
    }
  };

  const handleUnlockEmail = async (leadId: string) => {
    try {
      await unlockEmail({ leadId: leadId as any });
      toast.success("Email unlocked! 2 credits deducted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to unlock email");
    }
  };

  const handleUnlockPhone = async (leadId: string) => {
    try {
      await unlockPhone({ leadId: leadId as any });
      toast.success("Phone unlocked! 4 credits deducted.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to unlock phone");
    }
  };

  const exportToCSV = () => {
    if (!savedLeads || savedLeads.length === 0) {
      toast.error("No leads to export");
      return;
    }

    const headers = ["Customer Name", "Designation", "Email", "Phone", "Country", "Industry", "Keywords"];
    const csvContent = [
      headers.join(","),
      ...savedLeads.map(lead => [
        `"${lead.customerName}"`,
        `"${lead.designation}"`,
        `"${lead.email}"`,
        `"${lead.phoneNumber}"`,
        `"${lead.country}"`,
        `"${lead.industry}"`,
        `"${lead.keywords?.join("; ") || ""}"`,
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `saved-leads-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    toast.success("Leads exported successfully");
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Saved Leads</h2>
          <p className="text-gray-600">Manage your saved leads and export them</p>
        </div>
        {savedLeads && savedLeads.length > 0 && (
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        )}
      </div>

      {!savedLeads || savedLeads.length === 0 ? (
        <div className="text-center py-12">
          <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No saved leads yet</h3>
          <p className="text-gray-600">Start browsing leads and save the ones you're interested in.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {savedLeads.map((lead) => (
            <div key={lead._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{lead.customerName}</h3>
                  <p className="text-gray-600">{lead.designation}</p>
                  <p className="text-sm text-gray-500">{lead.industry} • {lead.country}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Saved on {new Date(lead.savedAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => handleUnsaveLead(lead._id)}
                  className="p-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                >
                  <Heart className="w-5 h-5 fill-current" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-900">{lead.email}</span>
                  {!lead.isEmailUnlocked && (
                    <button
                      onClick={() => handleUnlockEmail(lead._id)}
                      className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                    >
                      Unlock (2 credits)
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-900">{lead.phoneNumber}</span>
                  {!lead.isPhoneUnlocked && (
                    <button
                      onClick={() => handleUnlockPhone(lead._id)}
                      className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                    >
                      Unlock (4 credits)
                    </button>
                  )}
                </div>
              </div>

              {lead.keywords && lead.keywords.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {lead.keywords.map((keyword, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}

          {status === "CanLoadMore" && (
            <div className="text-center py-4">
              <button
                onClick={() => loadMore(20)}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Load More
              </button>
            </div>
          )}

          {status === "LoadingMore" && (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

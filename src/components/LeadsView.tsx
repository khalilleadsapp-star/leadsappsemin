import { useState, useEffect } from "react";
import { usePaginatedQuery, useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Search, Filter, Mail, Phone, Heart, Download, Save } from "lucide-react";
import { toast } from "sonner";

export function LeadsView() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [keywordInput, setKeywordInput] = useState("");

  const industries = useQuery(api.leads.getIndustries) || [];
  const countries = useQuery(api.leads.getCountries) || [];

  const {
    results: leads,
    status,
    loadMore,
  } = usePaginatedQuery(
    api.leads.searchLeads,
    {
      searchTerm: searchTerm || undefined,
      keywords: selectedKeywords.length > 0 ? selectedKeywords : undefined,
      industries: selectedIndustries.length > 0 ? selectedIndustries : undefined,
      countries: selectedCountries.length > 0 ? selectedCountries : undefined,
    },
    { initialNumItems: 20 }
  );

  const unlockEmail = useMutation(api.leads.unlockEmail);
  const unlockPhone = useMutation(api.leads.unlockPhone);
  const saveLead = useMutation(api.leads.saveLead);
  const unsaveLead = useMutation(api.leads.unsaveLead);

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

  const handleSaveLead = async (leadId: string, isSaved: boolean) => {
    try {
      if (isSaved) {
        await unsaveLead({ leadId: leadId as any });
        toast.success("Lead removed from saved");
      } else {
        await saveLead({ leadId: leadId as any });
        toast.success("Lead saved successfully");
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save lead");
    }
  };

  const addKeyword = () => {
    if (keywordInput.trim() && !selectedKeywords.includes(keywordInput.trim())) {
      setSelectedKeywords([...selectedKeywords, keywordInput.trim()]);
      setKeywordInput("");
    }
  };

  const removeKeyword = (keyword: string) => {
    setSelectedKeywords(selectedKeywords.filter(k => k !== keyword));
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setSelectedKeywords([]);
    setSelectedIndustries([]);
    setSelectedCountries([]);
  };

  const hasActiveFilters = searchTerm || selectedKeywords.length > 0 || selectedIndustries.length > 0 || selectedCountries.length > 0;

  return (
    <div className="p-6">
      {/* Search and Filter Bar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search leads by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 rounded-lg border flex items-center gap-2 ${
              showFilters ? "bg-blue-50 border-blue-200 text-blue-700" : "border-gray-300 text-gray-700"
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters
          </button>
        </div>

        {showFilters && (
          <div className="border-t pt-4 space-y-4">
            {/* Keywords */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Keywords</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Add keyword..."
                  value={keywordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && addKeyword()}
                  className="flex-1 px-3 py-1 border border-gray-300 rounded text-sm"
                />
                <button
                  onClick={addKeyword}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1">
                {selectedKeywords.map((keyword) => (
                  <span
                    key={keyword}
                    className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
                  >
                    {keyword}
                    <button onClick={() => removeKeyword(keyword)} className="text-blue-600 hover:text-blue-800">
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Industries */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Industries</label>
              <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto">
                {industries.map((industry) => (
                  <label key={industry} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedIndustries.includes(industry)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIndustries([...selectedIndustries, industry]);
                        } else {
                          setSelectedIndustries(selectedIndustries.filter(i => i !== industry));
                        }
                      }}
                      className="rounded border-gray-300"
                    />
                    {industry}
                  </label>
                ))}
              </div>
            </div>

            {/* Countries */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Countries</label>
              <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto">
                {countries.map((country) => (
                  <label key={country} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={selectedCountries.includes(country)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedCountries([...selectedCountries, country]);
                        } else {
                          setSelectedCountries(selectedCountries.filter(c => c !== country));
                        }
                      }}
                      className="rounded border-gray-300"
                    />
                    {country}
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-between">
              <button
                onClick={clearAllFilters}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Clear All Filters
              </button>
              <div className="text-sm text-gray-500">
                {hasActiveFilters ? `${leads?.length || 0} leads found` : "Apply filters to search leads"}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      {!hasActiveFilters ? (
        <div className="text-center py-12">
          <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Start searching for leads</h3>
          <p className="text-gray-600">Use the search bar and filters above to find leads that match your criteria.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {leads?.map((lead) => (
            <div key={lead._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{lead.customerName}</h3>
                  <p className="text-gray-600">{lead.designation}</p>
                  <p className="text-sm text-gray-500">{lead.industry} • {lead.country}</p>
                </div>
                <button
                  onClick={() => handleSaveLead(lead._id, lead.isSaved)}
                  className={`p-2 rounded-lg ${
                    lead.isSaved
                      ? "bg-red-50 text-red-600 hover:bg-red-100"
                      : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  <Heart className={`w-5 h-5 ${lead.isSaved ? "fill-current" : ""}`} />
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

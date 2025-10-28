import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { User, CreditCard, Filter, Save } from "lucide-react";
import { toast } from "sonner";

export function ProfileView() {
  const userProfile = useQuery(api.users.getUserProfile);
  const loggedInUser = useQuery(api.auth.loggedInUser);
  const [filterName, setFilterName] = useState("");
  const [filterKeywords, setFilterKeywords] = useState<string[]>([]);
  const [filterIndustries, setFilterIndustries] = useState<string[]>([]);
  const [filterCountries, setFilterCountries] = useState<string[]>([]);
  const [keywordInput, setKeywordInput] = useState("");

  const industries = useQuery(api.leads.getIndustries) || [];
  const countries = useQuery(api.leads.getCountries) || [];
  const saveFilter = useMutation(api.users.saveFilterPreference);

  const addKeyword = () => {
    if (keywordInput.trim() && !filterKeywords.includes(keywordInput.trim())) {
      setFilterKeywords([...filterKeywords, keywordInput.trim()]);
      setKeywordInput("");
    }
  };

  const removeKeyword = (keyword: string) => {
    setFilterKeywords(filterKeywords.filter(k => k !== keyword));
  };

  const handleSaveFilter = async () => {
    if (!filterName.trim()) {
      toast.error("Please enter a filter name");
      return;
    }

    try {
      await saveFilter({
        name: filterName,
        keywords: filterKeywords,
        industries: filterIndustries,
        countries: filterCountries,
      });
      toast.success("Filter preference saved successfully");
      
      // Reset form
      setFilterName("");
      setFilterKeywords([]);
      setFilterIndustries([]);
      setFilterCountries([]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save filter");
    }
  };

  if (!userProfile || !loggedInUser) {
    return (
      <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8">
      {/* User Info */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <User className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Profile Information</h2>
        </div>
        
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <p className="text-gray-900">{loggedInUser.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              userProfile.isAdmin 
                ? "bg-purple-100 text-purple-800" 
                : "bg-gray-100 text-gray-800"
            }`}>
              {userProfile.isAdmin ? "Administrator" : "User"}
            </span>
          </div>
        </div>
      </div>

      {/* Credits */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <CreditCard className="w-6 h-6 text-green-600" />
          <h2 className="text-xl font-semibold text-gray-900">Credits</h2>
        </div>
        
        <div className="bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-6">
          <div className="text-center">
            <div className="text-3xl font-bold text-blue-600 mb-2">{userProfile.credits}</div>
            <div className="text-gray-600">Available Credits</div>
            <div className="text-sm text-gray-500 mt-2">
              Email unlock: 2 credits • Phone unlock: 4 credits
            </div>
          </div>
        </div>
      </div>

      {/* Filter Preferences */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Filter className="w-6 h-6 text-purple-600" />
          <h2 className="text-xl font-semibold text-gray-900">Save Filter Preferences</h2>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Filter Name</label>
            <input
              type="text"
              placeholder="e.g., Tech Companies in USA"
              value={filterName}
              onChange={(e) => setFilterName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Keywords</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                placeholder="Add keyword..."
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && addKeyword()}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <button
                onClick={addKeyword}
                className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1">
              {filterKeywords.map((keyword) => (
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Industries</label>
              <div className="max-h-32 overflow-y-auto border border-gray-300 rounded-lg p-2">
                {industries.map((industry) => (
                  <label key={industry} className="flex items-center gap-2 text-sm py-1">
                    <input
                      type="checkbox"
                      checked={filterIndustries.includes(industry)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFilterIndustries([...filterIndustries, industry]);
                        } else {
                          setFilterIndustries(filterIndustries.filter(i => i !== industry));
                        }
                      }}
                      className="rounded border-gray-300"
                    />
                    {industry}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Countries</label>
              <div className="max-h-32 overflow-y-auto border border-gray-300 rounded-lg p-2">
                {countries.map((country) => (
                  <label key={country} className="flex items-center gap-2 text-sm py-1">
                    <input
                      type="checkbox"
                      checked={filterCountries.includes(country)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFilterCountries([...filterCountries, country]);
                        } else {
                          setFilterCountries(filterCountries.filter(c => c !== country));
                        }
                      }}
                      className="rounded border-gray-300"
                    />
                    {country}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleSaveFilter}
            disabled={!filterName.trim()}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            Save Filter Preference
          </button>
        </div>

        {/* Saved Filters */}
        {userProfile.preferences?.savedFilters && userProfile.preferences.savedFilters.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-3">Saved Filters</h3>
            <div className="space-y-3">
              {userProfile.preferences.savedFilters.map((filter, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <div className="font-medium text-gray-900 mb-1">{filter.name}</div>
                  <div className="text-sm text-gray-600">
                    {filter.keywords.length > 0 && (
                      <div>Keywords: {filter.keywords.join(", ")}</div>
                    )}
                    {filter.industries.length > 0 && (
                      <div>Industries: {filter.industries.join(", ")}</div>
                    )}
                    {filter.countries.length > 0 && (
                      <div>Countries: {filter.countries.join(", ")}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

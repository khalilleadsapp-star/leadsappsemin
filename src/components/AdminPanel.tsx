import { useState } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Upload, Users, CreditCard, Shield } from "lucide-react";
import { toast } from "sonner";

export function AdminPanel() {
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [creditAmount, setCreditAmount] = useState("");

  const users = useQuery(api.users.getAllUsers) || [];
  const importLeads = useAction(api.admin.importLeadsFromCSV);
  const updateCredits = useMutation(api.users.updateUserCredits);
  const makeAdmin = useMutation(api.admin.makeUserAdmin);
  const createSampleLeads = useMutation(api.sampleData.createSampleLeads);
  const makeFirstUserAdmin = useMutation(api.sampleData.makeFirstUserAdmin);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === "text/csv") {
      setCsvFile(file);
    } else {
      toast.error("Please select a valid CSV file");
    }
  };

  const handleImportCSV = async () => {
    if (!csvFile) {
      toast.error("Please select a CSV file");
      return;
    }

    setIsImporting(true);
    try {
      const csvText = await csvFile.text();
      const result = await importLeads({ csvData: csvText });
      
      if (result.success) {
        toast.success(`Successfully imported ${result.imported} out of ${result.total} leads`);
        setCsvFile(null);
        // Reset file input
        const fileInput = document.getElementById("csv-upload") as HTMLInputElement;
        if (fileInput) fileInput.value = "";
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to import leads");
    } finally {
      setIsImporting(false);
    }
  };

  const handleUpdateCredits = async () => {
    if (!selectedUserId || !creditAmount) {
      toast.error("Please select a user and enter credit amount");
      return;
    }

    try {
      await updateCredits({
        targetUserId: selectedUserId as any,
        credits: parseInt(creditAmount),
      });
      toast.success("Credits updated successfully");
      setSelectedUserId("");
      setCreditAmount("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update credits");
    }
  };

  const handleCreateSampleData = async () => {
    try {
      await createSampleLeads();
      toast.success("Sample leads created successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to create sample data");
    }
  };

  const handleMakeFirstUserAdmin = async () => {
    try {
      await makeFirstUserAdmin();
      toast.success("First user promoted to admin successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to promote user");
    }
  };

  const handleMakeAdmin = async (userId: string) => {
    try {
      await makeAdmin({ targetUserId: userId as any });
      toast.success("User promoted to admin successfully");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to promote user");
    }
  };

  return (
    <div className="p-6 space-y-8">
      {/* CSV Import Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Upload className="w-6 h-6 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Import Leads</h2>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CSV File
            </label>
            <input
              id="csv-upload"
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <p className="text-xs text-gray-500 mt-1">
              Expected columns: Customer Name, Designation, Phone, Email, Country, Industry, Keywords
            </p>
          </div>

          {csvFile && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-sm text-blue-800">
                Selected file: <span className="font-medium">{csvFile.name}</span>
              </p>
            </div>
          )}

          <button
            onClick={handleImportCSV}
            disabled={!csvFile || isImporting}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isImporting ? "Importing..." : "Import Leads"}
          </button>

          <div className="flex gap-2 mt-4">
            <button
              onClick={handleCreateSampleData}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Create Sample Leads
            </button>
            <button
              onClick={handleMakeFirstUserAdmin}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Make First User Admin
            </button>
          </div>
        </div>
      </div>

      {/* User Management Section */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <Users className="w-6 h-6 text-green-600" />
          <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
        </div>

        {/* Credit Management */}
        <div className="mb-6">
          <h3 className="text-lg font-medium text-gray-900 mb-3">Manage Credits</h3>
          <div className="grid grid-cols-3 gap-4">
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select User</option>
              {users.map((user) => (
                <option key={user._id} value={user._id}>
                  {user.email} ({user.credits} credits)
                </option>
              ))}
            </select>
            <input
              type="number"
              placeholder="Credit amount"
              value={creditAmount}
              onChange={(e) => setCreditAmount(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleUpdateCredits}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              Update Credits
            </button>
          </div>
        </div>

        {/* Users List */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-3">All Users</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Credits
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{user.email}</div>
                      <div className="text-sm text-gray-500">ID: {user._id}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {user.credits} credits
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user.isAdmin 
                          ? "bg-purple-100 text-purple-800" 
                          : "bg-gray-100 text-gray-800"
                      }`}>
                        {user.isAdmin ? "Admin" : "User"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {!user.isAdmin && (
                        <button
                          onClick={() => handleMakeAdmin(user._id)}
                          className="text-purple-600 hover:text-purple-900 flex items-center gap-1"
                        >
                          <Shield className="w-4 h-4" />
                          Make Admin
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

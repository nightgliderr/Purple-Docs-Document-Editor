"use client"

import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { api } from "../../convex/_generated/api";

export function OrganizationSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlOrgId = searchParams.get("orgId") ?? undefined;
  const [activeOrgId, setActiveOrgId] = useState<string | undefined>(undefined);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [newOrgName, setNewOrgName] = useState("");
  const [inviteEmails, setInviteEmails] = useState("");

  const orgs = useQuery(api.organizations.getUserOrganizations);
  const createOrganization = useMutation(api.organizations.createOrganization);

  useEffect(() => {
    setActiveOrgId(urlOrgId);
  }, [urlOrgId]);

  const updateActiveOrg = (nextOrgId: string | undefined) => {
    setActiveOrgId(nextOrgId);
    const params = new URLSearchParams(searchParams.toString());
    if (nextOrgId) {
      params.set("orgId", nextOrgId);
    } else {
      params.delete("orgId");
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgName.trim()) return;

    try {
      const emailsArray = inviteEmails
        .split(",")
        .map((email) => email.trim())
        .filter((email) => email.length > 0);

      const newOrgId = await createOrganization({ 
        name: newOrgName, 
        slug: newOrgName.toLowerCase().replace(/\s+/g, "-"),
        inviteEmails: emailsArray,
      });
      
      updateActiveOrg(newOrgId);
      
      setNewOrgName("");
      setInviteEmails("");
      setIsModalOpen(false);
    } catch (error) {
      console.error("Failed to create organization:", error);
    }
  };

  return (
    <div className="relative">
      <select
        className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
        value={activeOrgId ?? "personal"}
        onChange={(e) => {
          const value = e.target.value;
          if (value === "create_new") {
            setIsModalOpen(true);
          } else {
            updateActiveOrg(value === "personal" ? undefined : value);
          }
        }}
      >
        <option value="personal">Personal Workspace</option>
        {orgs?.map((org) => (
          <option key={org?._id} value={org?._id}>
            {org?.name} ({org?.role})
          </option>
        ))}
        <option disabled>────────────────</option>
        <option value="create_new">➕ Create new organization...</option>
      </select>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-96">
            <h3 className="text-lg font-semibold mb-4">Create Organization</h3>
            
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Organization Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Acme Corp"
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Invite Members (Optional, comma separated)
                </label>
                <input
                  type="text"
                  placeholder="colleague@example.com, dev@example.com"
                  value={inviteEmails}
                  onChange={(e) => setInviteEmails(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-purple-600 text-white rounded hover:bg-purple-700"
                >
                  Create & Switch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
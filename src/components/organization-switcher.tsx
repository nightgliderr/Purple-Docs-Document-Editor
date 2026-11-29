"use client"

import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "convex/react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

interface OrganizationSwitcherProps {
  documentOrgId?: string;
  isDocumentLoading?: boolean;
}

export function OrganizationSwitcher({documentOrgId, isDocumentLoading}: OrganizationSwitcherProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlOrgId = searchParams.get("orgId") ?? undefined;
  const resolvedOrgId = urlOrgId ?? documentOrgId;

  const [activeOrgId, setActiveOrgId] = useState<string | undefined>(undefined);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [hasManualOverride, setHasManualOverride] = useState(false);
  
  const [newOrgName, setNewOrgName] = useState("");
  const [inviteEmails, setInviteEmails] = useState("");

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [existingInviteEmails, setExistingInviteEmails] = useState("");
  const [inviteStatus, setInviteStatus] = useState<string | null>(null);
  const [isInviting, setIsInviting] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);

  const orgs = useQuery(api.organizations.getUserOrganizations);
  const createOrganization = useMutation(api.organizations.createOrganization);
  const inviteMembers = useMutation(api.organizations.inviteMembers);
  const isLoadingContext = Boolean(isDocumentLoading && !urlOrgId && !hasManualOverride);

  useEffect(() => {
    setActiveOrgId(resolvedOrgId);
    setIsMenuOpen(false);
  }, [resolvedOrgId]);

  useEffect(() => {
    if (hasManualOverride && !urlOrgId) return;
    setActiveOrgId(resolvedOrgId);
    setIsMenuOpen(false);
  }, [resolvedOrgId, hasManualOverride, urlOrgId]);

  useEffect(() => {
    if (!urlOrgId && documentOrgId && !hasManualOverride && pathname !== "/") {
      const params = new URLSearchParams(searchParams.toString());
      params.set("orgId", documentOrgId);
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    }
  }, [urlOrgId, documentOrgId, pathname, hasManualOverride, searchParams, router]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const activeOrg = orgs?.find((org) => org?._id === activeOrgId);

  const parseEmails = (raw: string) =>
    raw
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter((email) => email.length > 0);

  const updateActiveOrg = (nextOrgId: string | undefined) => {
    setHasManualOverride(true);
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
      const emailsArray = parseEmails(inviteEmails);

      const newOrgId = await createOrganization({ 
        name: newOrgName, 
        slug: newOrgName.toLowerCase().replace(/\s+/g, "-"),
        inviteEmails: emailsArray,
      });
      
      updateActiveOrg(newOrgId);
      
      setNewOrgName("");
      setInviteEmails("");
      setIsCreateModalOpen(false);
    } catch (error) {
      console.error("Failed to create organization:", error);
    }
  };

  const handleInviteExistingOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeOrgId) return;

    const emailsArray = parseEmails(existingInviteEmails);
    if (emailsArray.length === 0) return;

    setIsInviting(true);
    setInviteStatus(null);

    try {
      await inviteMembers({
        organizationId: activeOrgId as Id<"organizations">,
        emails: emailsArray,
      });

      setExistingInviteEmails("");
      setIsInviteModalOpen(false);
      setInviteStatus(null);
    } catch (error) {
      console.error("Failed to invite members:", error);
      setInviteStatus(
        error instanceof Error ? error.message : "Could not send invites."
      );
    } finally {
      setIsInviting(false);
    }
  };
  const isOrgLoading = orgs === undefined && Boolean(activeOrgId);
  const isOrgMissingFromList =
    orgs !== undefined &&
    Boolean(activeOrgId) &&
    !orgs.some((org) => org?._id === activeOrgId);


  return (
    <div className="relative flex items-center gap-1.5" ref={menuRef}>
      <select
        aria-label="Select workspace or organization"
        className="px-3 py-1.5 text-sm bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
        value={isLoadingContext ? "loading_doc" : (activeOrgId ?? "personal")}
        onChange={(e) => {
          const value = e.target.value;
          if (value === "loading_doc") return;
          if (value === "create_new") {
            setIsCreateModalOpen(true);
          } else {
            updateActiveOrg(value === "personal" ? undefined : value);
          }
        }}
      >
        {isLoadingContext && (
          <option value="loading_doc">Loading workspace...</option>
        )}
        <option value="personal">Personal Workspace</option>
        {(isOrgLoading || isOrgMissingFromList) && activeOrgId && (
          <option value={activeOrgId}>Loading organization...</option>
        )}
        {orgs?.map((org) => (
          <option key={org?._id} value={org?._id}>
            {org?.name} ({org?.role})
          </option>
        ))}
        <option disabled>────────────────</option>
        <option value="create_new">➕ Create new organization...</option>
      </select>

      {activeOrgId && (
        <button
          type="button"
          aria-label="Organization actions"
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((prev) => !prev)}
          className="p-1.5 text-gray-600 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          {/* Three-line menu icon */}
          <svg
            className="w-4 h-4"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      )}

      {isMenuOpen && activeOrgId && (
        <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-md shadow-lg py-1 z-40">
          <button
            type="button"
            onClick={() => {
              setIsMenuOpen(false);
              setInviteStatus(null);
              setIsInviteModalOpen(true);
            }}
            className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-purple-50 hover:text-purple-700"
          >
            Invite members
          </button>
        </div>
      )}

      {isCreateModalOpen && (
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
                  onClick={() => setIsCreateModalOpen(false)}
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

      {isInviteModalOpen && activeOrgId && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-xl w-96">
            <h3 className="text-lg font-semibold mb-1">Invite Members</h3>
            <p className="text-xs text-gray-500 mb-4">
              Adding to {activeOrg?.name ?? "selected organization"}
            </p>

            <form onSubmit={handleInviteExistingOrg} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Email Addresses (comma separated)
                </label>
                <input
                  type="text"
                  placeholder="janedoe@example.com, johndoe@example.com"
                  value={existingInviteEmails}
                  onChange={(e) => setExistingInviteEmails(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                  autoFocus
                />
              </div>

              {inviteStatus && (
                <p className="text-xs text-red-600">{inviteStatus}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsInviteModalOpen(false);
                    setInviteStatus(null);
                  }}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isInviting}
                  className="px-4 py-2 text-sm bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
                >
                  {isInviting ? "Inviting..." : "Send Invites"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
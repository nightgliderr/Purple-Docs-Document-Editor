"use client"

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

export function PendingInvitesBanner() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const pendingInvites = useQuery(api.organizations.getMyPendingInvites);
  const acceptInvite = useMutation(api.organizations.acceptOrganizationInvite);
  const declineInvite = useMutation(api.organizations.declineOrganizationInvite);

  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [decliningId, setDecliningId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!pendingInvites || pendingInvites.length === 0) {
    return null;
  }

  const handleAccept = async (inviteId: Id<"organizationInvites">) => {
    setAcceptingId(inviteId);
    setErrorMessage(null);

    try {
      const orgId = await acceptInvite({ inviteId });
      const params = new URLSearchParams(searchParams.toString());
      params.set("orgId", orgId);
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    } catch (error) {
      console.error("Failed to accept invite:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Could not accept invitation."
      );
    } finally {
      setAcceptingId(null);
    }
  };

  const handleDecline = async (inviteId: Id<"organizationInvites">) => {
    setDecliningId(inviteId);
    setErrorMessage(null);

    try {
      await declineInvite({ inviteId });
    } catch (error) {
      console.error("Failed to decline invite:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Could not decline invitation."
      );
    } finally {
      setDecliningId(null);
    }
  };

  return (
    <div className="mb-4 rounded-lg border border-purple-200 bg-purple-50 p-3 text-sm text-purple-950">
      <p className="font-medium mb-2">Pending Organization Invitations</p>

      <div className="space-y-2">
        {pendingInvites.map((invite) => {
          const isAccepting = acceptingId === invite._id;
          const isDeclining = decliningId === invite._id;
          const isBusy = isAccepting || isDeclining;
          return (
            <div
              key={invite._id}
              className="flex items-center justify-between gap-3 rounded-md bg-white px-3 py-2 border border-purple-100"
            >
            <div>
                <span className="font-medium">{invite.organizationName}</span>
                {invite.invitedByEmail && (
                <span className="text-xs text-gray-500 ml-2">
                  invited by {invite.invitedByEmail}
                </span>
                )}
            </div>

            <div className="flex items-center gap-2">
              <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleDecline(invite._id)}
                  className="px-3 py-1 text-xs font-medium text-white bg-red-600 rounded hover:bg-red-700 disabled:opacity-50"
                >
                  {isDeclining ? "Declining..." : "Decline"}
              </button>
              <button
                type="button"
                disabled={isAccepting}
                onClick={() => handleAccept(invite._id)}
                className="px-3 py-1 text-xs font-medium bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50"
              >
                {isAccepting ? "Joining..." : "Accept"}
              </button>
            </div>
          </div> 
          );
        })}
      </div>

      {errorMessage && (
        <p className="mt-2 text-xs text-red-600">{errorMessage}</p>
      )}
    </div>
  );
}
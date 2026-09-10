"use client";

import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";
import { api } from "@/../convex/_generated/api";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { LogOut, Settings, User as UserIcon } from "lucide-react";
import Image from "next/image";
import { SignOut } from "@/app/SignOut/page";

export function UserProfileButton() {
  const { signOut } = useAuthActions();
  const viewer = useQuery(api.users.viewer);

  const imageUrl = viewer?.image;
  const userName = viewer?.name || "User";
  const userEmail = viewer?.email || "";

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          className="relative h-9 w-9 rounded-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition"
          aria-label="User menu"
        >
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={userName}
              fill
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-purple-600 text-white font-medium text-sm">
              {userName.charAt(0).toUpperCase()}
            </div>
          )}
        </button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="z-50 min-w-[280px] rounded-xl bg-white p-2 shadow-lg ring-1 ring-black/5 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2"
          sideOffset={8}
          align="end"
        >
          {/* User Info Section */}
          <div className="flex flex-col items-center p-4 border-b border-gray-100 text-center">
            <div className="relative h-16 w-16 rounded-full overflow-hidden mb-3 shadow-inner">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={userName}
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-purple-600 text-white font-semibold text-xl">
                  {userName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            <p className="font-semibold text-gray-900 text-sm truncate max-w-full">
              {userName}
            </p>
            <p className="text-xs text-gray-500 truncate max-w-full mt-0.5">
              {userEmail}
            </p>
          </div>

          {/* Menu Options */}
          <div className="py-1">
            <DropdownMenu.Item className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 rounded-lg outline-none cursor-pointer hover:bg-purple-50 hover:text-purple-700 focus:bg-purple-50 focus:text-purple-700 transition">
              <UserIcon className="h-4 w-4 text-gray-500 group-hover:text-purple-600" />
              <span>Google Account</span>
            </DropdownMenu.Item>

            <DropdownMenu.Item className="flex items-center gap-3 px-3 py-2 text-sm text-gray-700 rounded-lg outline-none cursor-pointer hover:bg-purple-50 hover:text-purple-700 focus:bg-purple-50 focus:text-purple-700 transition">
              <Settings className="h-4 w-4 text-gray-500" />
              <span>Settings</span>
            </DropdownMenu.Item>
          </div>

          <DropdownMenu.Separator className="h-px bg-gray-100 my-1" />

          {/* Sign Out */}
          <div className="py-1">
            <SignOut />
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
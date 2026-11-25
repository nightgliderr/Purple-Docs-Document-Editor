import { useAuthActions } from "@convex-dev/auth/react";
 
export function SignOut() {
  const { signOut } = useAuthActions();
  return (
    <button 
      className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 shadow-sm hover:border-purple-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 sm:text-m transition-colors hover:bg-purple-200 bg-slate-200" 
      onClick={() => 
        void signOut()}>Sign out
    </button>
  );
}
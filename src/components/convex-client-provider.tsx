"use client";

import { ConvexAuthNextjsProvider } from "@convex-dev/auth/nextjs";
import { ConvexReactClient, Authenticated, Unauthenticated, AuthLoading } from "convex/react";
import { SignIn } from "../components/sign-in";
import { SignOut } from "../components/sign-out";

import { ReactNode } from "react";
import { FullscreenLoader } from "./fullscreen-loader";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  return (
    <ConvexAuthNextjsProvider 
      client={convex}
    >
      <Authenticated>
        {children}
      </Authenticated>
      <Unauthenticated>
        <SignIn/>
        <div>
          <p>Please log in</p>
        </div>
      </Unauthenticated>
      <AuthLoading>
        <FullscreenLoader label="Loading..."/>
      </AuthLoading>
    </ConvexAuthNextjsProvider>
  );
}
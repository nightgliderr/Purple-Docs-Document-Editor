# Google Docs Clone — Real-Time Collaborative Editor

A real-time collaborative document editor built with **Next.js**, **Convex**, **Convex Auth**, and **Liveblocks**, deployed on **Vercel**.

🔗 **Live Demo:** [https://purple-docs.vercel.app](https://purple-docs.vercel.app)

**This is not a completed project and will experience numerous updates and fixes in the future.**
---

## Key Features

- **Real-Time Collaboration:** Multi-user editing with live cursors, presence indicators, and user avatars via Liveblocks.
- **Authentication & Profiles:** Email/password auth with `@convex-dev/auth` and custom user profiles.
- **Organizations & Workspaces:** Personal and team workspaces with role-based membership (`owner`, `member`) and invites.
- **Document Search & Management:** Real-time document creation, title search indexing, and last-edited tracking via Convex.

---

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Radix UI
- **Backend & Auth:** Convex, `@convex-dev/auth`
- **Real-Time Sync:** Liveblocks
- **Hosting:** Vercel & Convex Cloud

---

## How It Works

- **Auth & Permissions:** `/api/liveblocks-auth` verifies the user's Convex Auth session token and checks document/organization ownership before issuing a Liveblocks room token.
- **Reactive Data:** Convex queries and mutations sync document lists, titles, and workspace memberships automatically across clients.

---

## Local Setup

1. **Clone & install**
   ```bash
   git clone https://github.com/nightgliderr/realtime_editor.git
   cd realtime_editor
   npm install
   ```
2. **Add .env.local**
    ```env
    CONVEX_DEPLOYMENT=your-convex-deployment
    NEXT_PUBLIC_CONVEX_URL=https://your-project.convex.cloud
    NEXT_PUBLIC_CONVEX_SITE_URL=https://your-project.convex.site
    LIVEBLOCKS_SECRET_KEY=your-liveblocks-secret-key
    ```
3. **Run Convex and Next.js**
    ```bash
    npx convex dev
    npm run dev
    ```

## Planned Features
- Improving collaborative features
- Adding profile customizations
- Improving efficiency
- Adding more editing features (Page sizes, Fonts, etc.)
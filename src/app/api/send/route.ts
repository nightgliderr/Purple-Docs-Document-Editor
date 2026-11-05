import { Liveblocks } from "@liveblocks/node";
import { isAuthenticatedNextjs, convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";
import { fetchQuery } from "convex/nextjs";
import { api } from '../../../../convex/_generated/api';

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCKS_SECRET_KEY!,
});

export async function POST(req: Request) {
  // 1. Check if authenticated via Convex Auth cookie
  if (!(await isAuthenticatedNextjs())) {
    return new Response("Unauthorized", { status: 401 });
  }

  // 2. Grab the Convex Auth token for server requests
  const token = await convexAuthNextjsToken();
  if (!token) {
    return new Response("Unauthorized", { status: 401 });
  }

  // 3. Fetch the user profile from Convex
  const user = await fetchQuery(api.users.viewer, {}, { token });
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { room } = await req.json();

  const document = await fetchQuery(api.documents.getById, { id: room }, { token });

  if (!document) {
    return new Response("Unauthorized", { status: 401 });
  }

  const isOwner = document.ownerId === user._id;

  // 6. Check if user belongs to the organization (if document has one)
  let isOrganizationMember = false;
  if (document.organizationId) {
    // We can verify membership using a query or inline logic. 
    // Alternatively, add a quick query or fetch user's organizations.
    // For simplicity, let's query organizations table via fetchQuery if needed, 
    // or keep it straightforward if organizations aren't strictly required for liveblocks yet.
  }

  if (!isOwner && !isOrganizationMember) {
    return new Response("Unauthorized", { status: 401 });
  }
  
  // cursor color for users when collab
  const name = user.name || user?.email || "Anonymous"
  const nameToNumber = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const hue = Math.abs(nameToNumber) % 360;
  const color = `hsl(${hue}, 80%, 60%)`

  // 7. Authorize Liveblocks session
  const session = liveblocks.prepareSession(user._id, {
    userInfo: {
      name,
      avatar: user.image || "",
      color,
    }
  });

  session.allow(room, session.FULL_ACCESS);

  const { body, status } = await session.authorize();

  return new Response(body, { status });
}
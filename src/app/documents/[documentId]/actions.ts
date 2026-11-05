"use server"

import { fetchQuery } from "convex/nextjs"
import { api } from '../../../../convex/_generated/api';
import {convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";
import { ConvexHttpClient } from "convex/browser";
import { Id } from "../../../../convex/_generated/dataModel";

const convex = new ConvexHttpClient(process. env.NEXT_PUBLIC_CONVEX_URL!);

export async function getDocuments(ids: Id<"documents">[]) {
    return await convex.query(api.documents.getByIds, {ids })
}

export async function getUsers() {
    const token = await convexAuthNextjsToken()

    const response = await fetchQuery(
        api.users.getUsers, 
        {}, 
        { token }
    )

    const users = response.map((user: any) => ({
        id: user._id,
        name: user.name ?? user?.email ?? "Anonymous",
        avatar: user.image ?? user.avatar,
        color: ""
    }))

    return users
}

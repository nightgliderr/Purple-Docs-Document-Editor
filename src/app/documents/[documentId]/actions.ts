"use server"

import { fetchQuery } from "convex/nextjs"
import { api } from '../../../../convex/_generated/api';
import {convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";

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
        avatar: user.image ?? user.avatar
    }))

    return users
}

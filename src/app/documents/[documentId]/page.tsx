import { preloadQuery } from "convex/nextjs";
import { Id } from "../../../../convex/_generated/dataModel";
import { Document } from "./document";
import { api } from "../../../../convex/_generated/api";
import { convexAuthNextjsToken } from "@convex-dev/auth/nextjs/server";

interface DocumentIdPageProps { 
    params: Promise<{ documentId: Id<"documents">}>;
}

const DocumentIdPage = async ({params}: DocumentIdPageProps) => {
    const { documentId } = await params;

    const token = await convexAuthNextjsToken()

    if(!token) {
        throw new Error("Unauthorized")
    }

    const preloadedDocument = await preloadQuery(
        api.documents.getById,
        { id: documentId},
        { token}
    )

    return <Document preloadedDocument={preloadedDocument}/>
}
export default DocumentIdPage
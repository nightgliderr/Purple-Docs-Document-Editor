"use client";
import { useEffect, Suspense } from "react";
import { Navbar } from "./navbar";
import { TemplatesGallery } from "./templates-gallery";
import { usePaginatedQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { DocumentsTable } from "./documents-table";
import { useSearchParam } from "@/hooks/use-search-param";
import { useSearchParams } from "next/navigation";
import { PendingInvitesBanner } from "@/components/pending-invites-banner";

const Home = () => {
  const [search] = useSearchParam();
  const organizationId = useSearchParams().get("orgId") ?? undefined;
  const { results, status, loadMore } = usePaginatedQuery(
    api.documents.get,
    { search, organizationId },
    { initialNumItems: 5 },
  );

  useEffect(() => {
    document.title = "Purple Docs";
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <div className="fixed top-0 left-0 right-0 z-10 h-16 bg-white p-4">
        <Navbar />
      </div>
      <div className="mt-16">
        <Suspense fallback={null}>
          <PendingInvitesBanner />
        </Suspense>
        <TemplatesGallery />
        <DocumentsTable
          documents={results}
          loadMore={loadMore}
          status={status}
        />
      </div>
    </div>
  );
};

export default Home;
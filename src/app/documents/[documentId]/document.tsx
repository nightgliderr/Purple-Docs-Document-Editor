"use client"
import { Preloaded, usePreloadedQuery } from "convex/react";
import { Editor } from "./editor"
import { Navbar } from "./navbar";
import { Room } from "./room";
import { Toolbar } from "./toolbar";
import { api } from "../../../../convex/_generated/api";
import { useEffect } from "react";


interface DocumentProps { 
    preloadedDocument: Preloaded<typeof api.documents.getById>
}

const DEFAULT_TITLE = "Purple Docs";

export const Document = ({ preloadedDocument }: DocumentProps) => {
  const document = usePreloadedQuery(preloadedDocument);

  useEffect(() => {
    const docTitle = document?.title?.trim();
    window.document.title = docTitle ? `${docTitle} - ${DEFAULT_TITLE}` : DEFAULT_TITLE;

    return () => {
      window.document.title = DEFAULT_TITLE;
    };
  }, [document?.title]);

  return (
    <Room>
      <div className="min-h-screen bg-[#FAFBFD]">
        <div className="flex flex-col px-4 pt-2 gap-y-2 fixed top-0 left-0 right-0 z-10 bg-[#FAFBFD] print:hidden">
          <Navbar data={document} />
          <Toolbar />
        </div>
        <div className="pt-[114px] print:pt-0">
          <Editor initialContent={document.initialContent} />
        </div>
      </div>
    </Room>
  );
};

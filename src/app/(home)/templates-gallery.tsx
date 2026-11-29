"use client"
import { cn } from "@/lib/utils"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { templates } from "@/constants/templates";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";

export const TemplatesGallery = () => {
    const router = useRouter();
    const create = useMutation(api.documents.create)
    const [isCreating, setIsCreating] = useState(false)
    const organizationId = useSearchParams().get("orgId") ?? undefined;
    
    const onTemplateClick = (title: string, initialContent: string) => {
        setIsCreating(true)
        create({
            title, 
            initialContent, 
            organizationId
        })
            .catch(() => toast.error("Something Went Wrong"))
            .then((documentId) => {
                toast.success("Document Created")
                router.push(`/documents/${documentId}`)
            })
            .finally(() => {
                setIsCreating(false)
            })
    }

    return (
        <div className="bg-[#F1F3F4] py-6">
            <div className="max-w-screen-xl mx-auto px-16 py-6 flex flex-col gap-y-4">
                <h3 className="font-medium">Start A New Document</h3>
            </div>
            <div className="max-w-screen-xl mx-auto px-16">
            <Carousel>
                <CarouselContent className="-ml-4">
                    {templates.map((template) => (
                        <CarouselItem key={template.id}
                        className="basis-1/3 sm:basis-1/4 md:basis-1/5 lg:basis-1/6 xl:basis-[14.285714%] pl-4"
                        >
                            <div
                            className={cn(
                                "aspect-[3/4] flex flex-col gap-y-2.5" , isCreating && "pointer-events-none opacity-50"
                            )}
                            >
                                <button
                                disabled={isCreating}
                                onClick={() => onTemplateClick(template.label, template.initialContent)}
                                style={{
                                    backgroundImage: `url(${template.imageUrl})`,
                                    backgroundSize: "cover",
                                    backgroundPosition: "center",
                                    backgroundRepeat: "no-repeat"
                                }}
                                className="size-full hover:border-purple-500 rounded-sm border hover:bg-purple-50
transition flex flex-col items-center justify-center gap-y-4
bg-white"
                                />
                                <p className="text-sm font-medium truncate">
                                    {template.label}
                                </p>
                            </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
            </Carousel>
        </div>
      </div>
    )
}
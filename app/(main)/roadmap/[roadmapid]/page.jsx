import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getUserRoadmap } from "@/actions/roadmap";
import RoadmapCanvas from "../_components/Roadmapcanvas";

export default async function RoadmapPage({ params }) {
  const { roadmapid } = await params;
  const roadmap = await getUserRoadmap(roadmapid);

  if (!roadmap) {
    return (
      <div className="p-8 text-center text-red-500">Roadmap not found</div>
    );
  }

  // parse roadmapData from Prisma (stored as JSON)
  const data = roadmap.roadmapData || {};
  const {
    roadmapTitle = "",
    description = "",
    duration = "",
    initialNodes = [],
    initialEdges = [],
  } = data;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 md:h-[calc(100vh-4rem)]">
      {/* Left column: Info (scrollable) */}
      <div className="p-6 space-y-4 overflow-y-auto md:col-span-1 border-b md:border-b-0 md:border-r">
        <Link href="/roadmap">
          <Button variant="link" className="gap-2 pl-0">
            <ArrowLeft className="h-4 w-4" />
            Back to Roadmaps
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">{roadmapTitle}</h1>
        <p className="text-muted-foreground">{description}</p>
        <span className="inline-block mt-2 px-4 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
          Duration: {duration}
        </span>
      </div>

      {/* Right column: Canvas */}
      <div className="md:col-span-2 flex-1 overflow-hidden min-h-[60svh] md:min-h-0">
        <RoadmapCanvas nodes={initialNodes} edges={initialEdges} />
      </div>
    </div>
  );
}

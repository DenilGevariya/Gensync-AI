import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getUserRoadmap } from "@/actions/roadmap";
import { autoLayoutRoadmap } from "@/lib/roadmap-layout";
import RoadmapCanvas from "../_components/Roadmapcanvas";

export default async function RoadmapPage({ params }) {
  const { roadmapid } = await params;
  const roadmap = await getUserRoadmap(roadmapid);

  if (!roadmap) {
    return (
      <div className="p-8 text-center text-red-500">Roadmap not found</div>
    );
  }

  const data = roadmap.roadmapData || {};
  const {
    roadmapTitle = roadmap.field,
    description = "",
    duration = "",
    initialNodes = [],
    initialEdges = [],
    completedNodeIds = [],
  } = data;

  // Apply deterministic layered layout so even older saved roadmaps never overlap
  const layoutNodes = autoLayoutRoadmap(initialNodes, initialEdges);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 md:h-[calc(100vh-4rem)]">
      {/* Left column: Info */}
      <div className="space-y-4 overflow-y-auto border-b p-6 md:col-span-1 md:border-b-0 md:border-r">
        <Link href="/roadmap">
          <Button variant="link" className="gap-2 pl-0">
            <ArrowLeft className="h-4 w-4" />
            Back to Roadmaps
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">{roadmapTitle}</h1>
        <p className="text-muted-foreground">{description}</p>
        {duration && (
          <span className="mt-2 inline-block rounded-full bg-primary/10 px-4 py-1 text-sm font-medium text-primary">
            Duration: {duration}
          </span>
        )}
        <p className="pt-2 text-xs text-muted-foreground">
          Click any milestone node to inspect details and track your completion
          progress.
        </p>
      </div>

      {/* Right column: Interactive Auto-Layout Canvas */}
      <div className="min-h-[60svh] flex-1 overflow-hidden md:col-span-2 md:min-h-0">
        <RoadmapCanvas
          roadmapId={roadmap.id}
          nodes={layoutNodes}
          edges={initialEdges}
          initialCompleted={completedNodeIds}
        />
      </div>
    </div>
  );
}

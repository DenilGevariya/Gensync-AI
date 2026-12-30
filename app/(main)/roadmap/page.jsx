import { getUserRoadmaps } from "@/actions/roadmap";
import RoadmapList from "./_components/roadmap-list";
import RoadmapDialouge from "./_components/roadmap-genrator";

export default async function RoadmapsPage() {
  const roadmaps = await getUserRoadmaps();

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between mb-6">
        <div>
          <h1 className="text-5xl md:text-6xl font-bold gradient-title">
            My Roadmaps
          </h1>
          <p className="text-muted-foreground mt-1">
            Revisit your previously generated career roadmaps or create a new one.
          </p>
        </div>
        <RoadmapDialouge alwaysShowTrigger />
      </div>

      <RoadmapList roadmaps={roadmaps} />
    </div>
  );
}

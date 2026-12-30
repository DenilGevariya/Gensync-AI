import { getUserHistory } from "@/actions/history";
import HistoryView from "./_components/history-view";

export default async function HistoryPage() {
  const history = await getUserHistory();

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="mb-6">
        <h1 className="text-5xl md:text-6xl font-bold gradient-title">
          My History
        </h1>
        <p className="text-muted-foreground mt-1">
          All of your previously generated roadmaps, resume analyses, resumes,
          cover letters, and mock interviews in one place.
        </p>
      </div>

      <HistoryView history={history} />
    </div>
  );
}

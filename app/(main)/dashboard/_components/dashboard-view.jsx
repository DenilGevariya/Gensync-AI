"use client";

import {
  Brain,
  BriefcaseIcon,
  CheckCircle2,
  LineChart,
  Loader2,
  Map,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { createRoadmap } from "@/actions/roadmap";

const DashboardView = ({ insights, userSkills = [], userIndustry = "" }) => {
  const router = useRouter();
  const [generatingSkill, setGeneratingSkill] = useState(null);

  const salaryData = (insights.salaryRanges || []).map((range) => ({
    name: range.role,
    min: Math.round(range.min / 1000),
    max: Math.round(range.max / 1000),
    median: Math.round(range.median / 1000),
  }));

  // Compare user's saved skills against market top & recommended skills
  const skillGap = useMemo(() => {
    const owned = new Set(userSkills.map((s) => s.trim().toLowerCase()));
    const market = Array.from(
      new Set([...(insights.topSkills || []), ...(insights.recommendedSkills || [])])
    ).filter(Boolean);

    const matched = [];
    const missing = [];
    for (const skill of market) {
      const low = skill.toLowerCase();
      const hasMatch =
        owned.has(low) ||
        Array.from(owned).some((o) => o && (low.includes(o) || o.includes(low)));
      if (hasMatch) matched.push(skill);
      else missing.push(skill);
    }
    const pct = market.length ? Math.round((matched.length / market.length) * 100) : 0;
    return { matched, missing, total: market.length, pct };
  }, [userSkills, insights.topSkills, insights.recommendedSkills]);

  const handleGenerateRoadmapForSkill = async (skill) => {
    setGeneratingSkill(skill);
    try {
      const topic = userIndustry ? `${skill} for ${userIndustry}` : skill;
      const roadmap = await createRoadmap(topic);
      toast.success(`Roadmap created for ${skill}`);
      router.push(`/roadmap/${roadmap.id}`);
    } catch (err) {
      toast.error(err.message || "Failed to generate roadmap");
    } finally {
      setGeneratingSkill(null);
    }
  };

  const getDemandLevelColor = (level) => {
    switch (String(level || "").toLowerCase()) {
      case "high":
        return "bg-green-500";
      case "medium":
        return "bg-yellow-500";
      case "low":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getMarketOutlookInfo = (outlook) => {
    switch (String(outlook || "").toLowerCase()) {
      case "positive":
        return { icon: TrendingUp, color: "text-green-500" };
      case "neutral":
        return { icon: LineChart, color: "text-yellow-500" };
      case "negative":
        return { icon: TrendingDown, color: "text-red-500" };
      default:
        return { icon: LineChart, color: "text-gray-500" };
    }
  };

  const OutlookIcon = getMarketOutlookInfo(insights.marketOutlook).icon;
  const outlookColor = getMarketOutlookInfo(insights.marketOutlook).color;

  const lastUpdatedDate = format(new Date(insights.lastUpdated), "dd/MM/yyyy");
  const nextUpdateDistance = formatDistanceToNow(new Date(insights.nextUpdate), {
    addSuffix: true,
  });

  const rawGrowth = Number(insights.growthRate) || 0;
  const growthPct =
    Math.abs(rawGrowth) > 0 && Math.abs(rawGrowth) < 1 ? rawGrowth * 100 : rawGrowth;
  const growthBar = Math.max(0, Math.min(100, growthPct));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge variant="outline">Last updated: {lastUpdatedDate}</Badge>
        {userIndustry && (
          <Badge variant="secondary" className="capitalize">
            {userIndustry.replace(/-/g, " ")}
          </Badge>
        )}
      </div>

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Market Outlook</CardTitle>
            <OutlookIcon className={`h-4 w-4 ${outlookColor}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.marketOutlook}</div>
            <p className="text-xs text-muted-foreground">
              Next update {nextUpdateDistance}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Industry Growth</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{growthPct.toFixed(1)}%</div>
            <Progress value={growthBar} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Demand Level</CardTitle>
            <BriefcaseIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{insights.demandLevel}</div>
            <div
              className={`mt-2 h-2 w-full rounded-full ${getDemandLevelColor(
                insights.demandLevel
              )}`}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Skill Coverage</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold tabular-nums">{skillGap.pct}%</div>
            <p className="text-xs text-muted-foreground">
              {skillGap.matched.length} of {skillGap.total} market skills matched
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Connected Intelligence: Skill Gap Matrix -> 1-Click Roadmap */}
      <Card>
        <CardHeader className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <CardTitle>Skill Gap Matrix</CardTitle>
            <CardDescription>
              Your profile skills compared to current market demand. Click any
              missing skill to generate a tailored learning roadmap.
            </CardDescription>
          </div>
          <Badge variant="outline" className="w-fit tabular-nums">
            {skillGap.pct}% Market Fit
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={skillGap.pct} className="h-2" />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2 rounded-xl border border-border p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Skills You Have ({skillGap.matched.length})
              </p>
              {skillGap.matched.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {skillGap.matched.map((s) => (
                    <Badge
                      key={s}
                      className="border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    >
                      {s}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No direct matches yet — add skills in Onboarding to personalize
                  this view.
                </p>
              )}
            </div>

            <div className="space-y-2 rounded-xl border border-border p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                <Map className="h-3.5 w-3.5" />
                Priority Gaps — 1-Click Roadmap ({skillGap.missing.length})
              </p>
              {skillGap.missing.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {skillGap.missing.map((skill) => {
                    const busy = generatingSkill === skill;
                    return (
                      <Button
                        key={skill}
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={Boolean(generatingSkill)}
                        onClick={() => handleGenerateRoadmapForSkill(skill)}
                        className="h-7 gap-1.5 rounded-full px-3 text-xs hover:border-sky-500 hover:text-sky-600 dark:hover:text-sky-300"
                      >
                        {busy ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Map className="h-3 w-3" />
                        )}
                        {skill}
                      </Button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-emerald-600 dark:text-emerald-400">
                  You cover every top and recommended skill listed for this
                  industry.
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Salary Ranges Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Salary Ranges by Role</CardTitle>
          <CardDescription>
            Minimum, median, and maximum annual salaries (in USD thousands)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[360px] w-full sm:h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={salaryData}
                margin={{ top: 8, right: 8, left: 0, bottom: 28 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  dataKey="name"
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                  height={60}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                />
                <YAxis
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  tickFormatter={(v) => `$${v}k`}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-lg border bg-background p-2.5 shadow-md">
                          <p className="font-medium">{label}</p>
                          {payload.map((item) => (
                            <p key={item.name} className="text-sm">
                              {item.name}: ${item.value}K
                            </p>
                          ))}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="min" fill="var(--chart-3)" name="Min Salary" />
                <Bar dataKey="median" fill="var(--chart-2)" name="Median Salary" />
                <Bar dataKey="max" fill="var(--chart-1)" name="Max Salary" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Industry Trends */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Key Industry Trends</CardTitle>
            <CardDescription>Current trends shaping the industry</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-4">
              {(insights.keyTrends || []).map((trend, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <div className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary" />
                  <span className="text-sm">{trend}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommended Skills</CardTitle>
            <CardDescription>Skills to consider developing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {(insights.recommendedSkills || []).map((skill) => (
                <Badge key={skill} variant="outline">
                  {skill}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default DashboardView;

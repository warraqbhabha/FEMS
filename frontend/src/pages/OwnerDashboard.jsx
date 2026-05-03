import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import AppShell from "../components/layout/AppShell";
import { ownerNavItems } from "../components/layout/navItems";
import PageHeader from "../components/ui/PageHeader";
import Card, { CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Avatar from "../components/ui/Avatar";
import StatTile from "../components/ui/StatTile";
import ChartCard from "../components/ui/ChartCard";
import EmptyState from "../components/ui/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import Icon from "../components/ui/Icon";
import { useToast } from "../components/ui/ToastProvider";
import { cn } from "../lib/cn";

import {
  getOwnerDashboard,
  getOwnerTrends,
  getLeaderboard,
  getTaskBreakdown,
  getActivity,
} from "../api/reportService";
import { getAnnouncements } from "../api/announcementService";
import { timeAgo, formatDate, toISODate } from "../lib/format";
import { scoreVariant } from "../lib/taskConstants";
import { activityIcon, activityIconTone } from "../lib/activityHelpers";
import AnnouncementCard from "../components/AnnouncementCard";

// ----------------------------------------------------------------
// Small inline helpers / sub-components
// ----------------------------------------------------------------

const PIE_COLORS = [
  "var(--color-brand-500)",
  "var(--color-brand-700)",
  "var(--color-accent-500)",
  "var(--color-accent-700)",
  "#64748b", // slate-500
  "#334155", // slate-700
];

const TOOLTIP_STYLE = {
  fontSize: "12px",
  borderRadius: "8px",
  border: "1px solid #e2e8f0",
  boxShadow: "0 4px 12px -2px rgba(15,23,42,0.06)",
};

const truncate = (str, n) => {
  if (!str) return "";
  if (str.length <= n) return str;
  return `${str.slice(0, n - 1).trimEnd()}…`;
};

const fmtAxisDate = (val) => {
  if (!val || typeof val !== "string") return val;
  const parts = val.split("-");
  if (parts.length !== 3) return val;
  return `${parts[1]}/${parts[2]}`;
};

const LeaderRow = ({ row, rank, onClick }) => {
  const handleKeyDown = (e) => {
    if (!onClick) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  };
  return (
    <li
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      className={cn(
        "px-4 py-2.5 flex items-center gap-3 transition-colors",
        onClick && "cursor-pointer hover:bg-brand-50/40 focus:outline-none focus-visible:bg-brand-50/60"
      )}
    >
      <span className="shrink-0 inline-flex h-6 w-6 items-center justify-center rounded-md bg-surface-muted text-[11px] font-semibold text-ink-muted tabular-nums">
        {rank}
      </span>
      <Avatar name={row.name} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink truncate leading-tight">
          {row.name || "—"}
        </p>
        <p className="text-[11px] text-ink-muted truncate">
          {row.location || "—"}
        </p>
      </div>
      <Badge variant={scoreVariant(Number(row.score) || 0)}>
        {Math.round(Number(row.score) || 0)}
      </Badge>
    </li>
  );
};

const ActivityRow = ({ item }) => (
  <li className="px-4 py-2.5 flex items-start gap-3">
    <span
      className={cn(
        "shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-md",
        activityIconTone(item.type)
      )}
    >
      <Icon name={activityIcon(item.type)} className="h-3.5 w-3.5" />
    </span>
    <div className="min-w-0 flex-1">
      <p className="text-sm text-ink leading-snug">
        <span className="font-medium">{item.who || "—"}</span>{" "}
        <span className="text-ink-muted">{truncate(item.detail || "", 60)}</span>
      </p>
    </div>
    <span className="shrink-0 text-[11px] text-ink-muted whitespace-nowrap">
      {timeAgo(item.at)}
    </span>
  </li>
);

const KpiSkeleton = () => (
  <div className="bg-white rounded-xl border border-slate-200/60 shadow-card p-5 flex items-start gap-4">
    <Skeleton className="h-11 w-11 rounded-lg" />
    <div className="flex-1 space-y-2">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-7 w-20" />
      <Skeleton className="h-3 w-28" />
    </div>
  </div>
);

const ChartSkeleton = ({ height = 280 }) => (
  <div className="bg-white rounded-xl border border-slate-200/60 shadow-card p-5">
    <Skeleton className="h-4 w-40 mb-2" />
    <Skeleton className="h-3 w-24 mb-4" />
    <Skeleton className="w-full" style={{ height }} />
  </div>
);

// ----------------------------------------------------------------
// Page
// ----------------------------------------------------------------

const OwnerDashboard = () => {
  const toast = useToast();
  const navigate = useNavigate();

  const todayIso = toISODate(new Date());
  const [date, setDate] = useState(todayIso);
  const [trendDays, setTrendDays] = useState(30);

  const [summaries, setSummaries] = useState([]);
  const [trends, setTrends] = useState(null);
  const [breakdown, setBreakdown] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [activity, setActivity] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  const [loadingSnapshot, setLoadingSnapshot] = useState(true);
  const [loadingTrends, setLoadingTrends] = useState(true);
  const [loadingBreakdown, setLoadingBreakdown] = useState(true);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);
  const [loadingActivity, setLoadingActivity] = useState(true);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true);

  // ---- Date-driven snapshot (per-site daily summary)
  useEffect(() => {
    let alive = true;
    setLoadingSnapshot(true);
    (async () => {
      try {
        const data = await getOwnerDashboard(date);
        if (!alive) return;
        setSummaries(Array.isArray(data) ? data : data?.summaries || []);
      } catch (err) {
        if (alive) {
          toast.error(
            err?.response?.data?.error || "Failed to load site snapshot."
          );
          setSummaries([]);
        }
      } finally {
        if (alive) setLoadingSnapshot(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [date, toast]);

  // ---- Window-driven (trends + breakdown + leaderboard)
  useEffect(() => {
    let alive = true;
    setLoadingTrends(true);
    setLoadingBreakdown(true);
    setLoadingLeaderboard(true);
    (async () => {
      const settle = (p) => p.then((v) => ({ ok: true, v })).catch((e) => ({ ok: false, e }));
      const [tRes, bRes, lRes] = await Promise.all([
        settle(getOwnerTrends(trendDays)),
        settle(getTaskBreakdown({ days: trendDays })),
        settle(getLeaderboard({ days: trendDays })),
      ]);
      if (!alive) return;

      if (tRes.ok) setTrends(tRes.v || null);
      else {
        setTrends(null);
        toast.error(
          tRes.e?.response?.data?.error || "Failed to load trends."
        );
      }
      setLoadingTrends(false);

      if (bRes.ok) setBreakdown(bRes.v || null);
      else {
        setBreakdown(null);
        toast.error(
          bRes.e?.response?.data?.error || "Failed to load task breakdown."
        );
      }
      setLoadingBreakdown(false);

      if (lRes.ok) setLeaderboard(Array.isArray(lRes.v) ? lRes.v : []);
      else {
        setLeaderboard([]);
        toast.error(
          lRes.e?.response?.data?.error || "Failed to load leaderboard."
        );
      }
      setLoadingLeaderboard(false);
    })();
    return () => {
      alive = false;
    };
  }, [trendDays, toast]);

  // ---- Static (activity + announcements)
  useEffect(() => {
    let alive = true;
    setLoadingActivity(true);
    setLoadingAnnouncements(true);
    (async () => {
      const settle = (p) => p.then((v) => ({ ok: true, v })).catch((e) => ({ ok: false, e }));
      const [aRes, annRes] = await Promise.all([
        settle(getActivity({ limit: 20 })),
        settle(getAnnouncements()),
      ]);
      if (!alive) return;

      if (aRes.ok) setActivity(Array.isArray(aRes.v) ? aRes.v : []);
      else {
        setActivity([]);
        toast.error(
          aRes.e?.response?.data?.error || "Failed to load activity."
        );
      }
      setLoadingActivity(false);

      if (annRes.ok) setAnnouncements(Array.isArray(annRes.v) ? annRes.v : []);
      else {
        setAnnouncements([]);
        toast.error(
          annRes.e?.response?.data?.error || "Failed to load announcements."
        );
      }
      setLoadingAnnouncements(false);
    })();
    return () => {
      alive = false;
    };
  }, [toast]);

  // ---- Derived KPIs
  const kpis = useMemo(() => {
    const totalEmployees = summaries.reduce(
      (s, x) => s + (Number(x.totalEmployeesAssigned) || 0),
      0
    );
    const present = summaries.reduce(
      (s, x) => s + (Number(x.presentCount) || 0),
      0
    );
    const completed = summaries.reduce(
      (s, x) => s + (Number(x.tasksCompleted) || 0),
      0
    );
    const pending = summaries.reduce(
      (s, x) => s + (Number(x.tasksPending) || 0),
      0
    );
    const presencePct =
      totalEmployees > 0 ? Math.round((present / totalEmployees) * 100) : 0;
    const taskTotal = completed + pending;
    const completionPct =
      taskTotal > 0 ? Math.round((completed / taskTotal) * 100) : 0;
    return {
      totalEmployees,
      present,
      completed,
      pending,
      activeSites: summaries.length,
      presencePct,
      completionPct,
    };
  }, [summaries]);

  // ---- Derived chart data
  const attendanceBySite = useMemo(
    () =>
      summaries.map((s) => ({
        location: s.location,
        present: Number(s.presentCount) || 0,
        absent: Number(s.absentCount) || 0,
      })),
    [summaries]
  );

  const taskBySite = useMemo(
    () =>
      summaries.map((s) => ({
        location: s.location,
        completed: Number(s.tasksCompleted) || 0,
        pending: Number(s.tasksPending) || 0,
      })),
    [summaries]
  );

  const attendanceTrend = useMemo(() => {
    const arr = trends?.attendance || [];
    return arr.map((d) => ({
      date: d.date,
      present: Number(d.present) || 0,
      absent: Number(d.absent) || 0,
    }));
  }, [trends]);

  const categoryData = useMemo(() => {
    const cats = breakdown?.byCategory;
    if (!cats) return [];
    const list = Array.isArray(cats)
      ? cats.map((c) => ({
          name: c.category || c.name || "Uncategorised",
          value: Number(c.count ?? c.value ?? c.total ?? 0) || 0,
        }))
      : Object.entries(cats).map(([k, v]) => ({
          name: k || "Uncategorised",
          value:
            typeof v === "number"
              ? v
              : Number(v?.count ?? v?.value ?? v?.total ?? 0) || 0,
        }));
    return list.filter((d) => d.value > 0);
  }, [breakdown]);

  const topLeaders = useMemo(
    () =>
      [...leaderboard]
        .sort((a, b) => (Number(b.score) || 0) - (Number(a.score) || 0))
        .slice(0, 5),
    [leaderboard]
  );

  const recentActivity = useMemo(
    () => (activity || []).slice(0, 8),
    [activity]
  );

  const topAnnouncements = useMemo(
    () => (announcements || []).slice(0, 3),
    [announcements]
  );

  // ---- Page actions: date picker
  const pageActions = (
    <div className="w-44">
      <Input
        type="date"
        value={date}
        max={todayIso}
        onChange={(e) => setDate(e.target.value || todayIso)}
        leftSlot={<Icon name="calendar" className="h-4 w-4" />}
        aria-label="Snapshot date"
      />
    </div>
  );

  return (
    <AppShell
      navItems={ownerNavItems()}
      pageTitle="Owner Overview"
      pageActions={pageActions}
    >
      <PageHeader
        title="Today across all sites"
        subtitle={formatDate(new Date(`${date}T00:00:00`))}
      />

      {/* Section 1 — KPI tiles */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {loadingSnapshot ? (
          <>
            <KpiSkeleton />
            <KpiSkeleton />
            <KpiSkeleton />
            <KpiSkeleton />
          </>
        ) : (
          <>
            <StatTile
              label="Total workers"
              value={kpis.totalEmployees}
              icon={<Icon name="users" className="h-5 w-5" />}
              tone="brand"
            />
            <StatTile
              label="Present today"
              value={kpis.present}
              delta={`${kpis.presencePct}% of staff`}
              deltaTone={
                kpis.presencePct >= 80
                  ? "positive"
                  : kpis.presencePct >= 50
                  ? "neutral"
                  : "negative"
              }
              icon={<Icon name="check" className="h-5 w-5" />}
              tone="brand"
            />
            <StatTile
              label="Tasks completed today"
              value={kpis.completed}
              delta={`${kpis.completionPct}% completion rate`}
              deltaTone={
                kpis.completionPct >= 70
                  ? "positive"
                  : kpis.completionPct >= 40
                  ? "neutral"
                  : "negative"
              }
              icon={<Icon name="inbox" className="h-5 w-5" />}
              tone="accent"
            />
            <StatTile
              label="Active sites"
              value={kpis.activeSites}
              icon={<Icon name="leaf" className="h-5 w-5" />}
              tone="info"
            />
          </>
        )}
      </div>

      {/* Section 2 — Site comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {loadingSnapshot ? (
          <>
            <ChartSkeleton />
            <ChartSkeleton />
          </>
        ) : (
          <>
            <ChartCard
              title="Attendance by site"
              subtitle="Today"
              height={260}
            >
              {attendanceBySite.length === 0 ? (
                <EmptyState
                  title="No sites reporting"
                  description="Pick a different date to see site activity."
                />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={attendanceBySite}
                    margin={{ top: 10, right: 12, bottom: 10, left: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="location"
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      interval={0}
                    />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} />
                    <Tooltip cursor={{ fill: "rgba(22,163,74,0.06)" }} contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar
                      dataKey="present"
                      name="Present"
                      stackId="a"
                      fill="var(--color-brand-500)"
                      radius={[0, 0, 0, 0]}
                    />
                    <Bar
                      dataKey="absent"
                      name="Absent"
                      stackId="a"
                      fill="#cbd5e1"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>

            <ChartCard
              title="Task progress by site"
              subtitle="Today"
              height={260}
            >
              {taskBySite.length === 0 ? (
                <EmptyState
                  title="No tasks reporting"
                  description="No task activity logged for the selected date."
                />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={taskBySite}
                    layout="vertical"
                    margin={{ top: 10, right: 16, bottom: 10, left: 16 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                    <XAxis
                      type="number"
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      allowDecimals={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="location"
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      width={120}
                    />
                    <Tooltip cursor={{ fill: "rgba(22,163,74,0.06)" }} contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar
                      dataKey="completed"
                      name="Completed"
                      fill="var(--color-brand-500)"
                      radius={[0, 6, 6, 0]}
                    />
                    <Bar
                      dataKey="pending"
                      name="Pending"
                      fill="var(--color-accent-500)"
                      radius={[0, 6, 6, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </ChartCard>
          </>
        )}
      </div>

      {/* Section 3 — Trends */}
      <div className="mb-6">
        {loadingTrends ? (
          <ChartSkeleton height={300} />
        ) : (
          <ChartCard
            title="Attendance trend"
            subtitle={`Last ${trendDays} days`}
            height={300}
            action={
              <div className="w-36">
                <Select
                  value={trendDays}
                  onChange={(e) => setTrendDays(Number(e.target.value))}
                  aria-label="Trend window"
                >
                  <option value={7}>Last 7 days</option>
                  <option value={30}>Last 30 days</option>
                  <option value={90}>Last 90 days</option>
                </Select>
              </div>
            }
          >
            {attendanceTrend.length === 0 ? (
              <EmptyState
                title="No trend data"
                description="Once attendance is recorded, the trend will show up here."
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={attendanceTrend}
                  margin={{ top: 10, right: 16, bottom: 10, left: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    tickFormatter={fmtAxisDate}
                  />
                  <YAxis tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelFormatter={(label) =>
                      typeof label === "string"
                        ? formatDate(new Date(`${label}T00:00:00`))
                        : label
                    }
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line
                    type="monotone"
                    name="Present"
                    dataKey="present"
                    stroke="var(--color-brand-500)"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    name="Absent"
                    dataKey="absent"
                    stroke="var(--color-accent-500)"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        )}
      </div>

      {/* Section 4 — Three-column lower row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Tasks by category */}
        {loadingBreakdown ? (
          <ChartSkeleton height={260} />
        ) : (
          <ChartCard
            title="Tasks by category"
            subtitle={`Last ${trendDays} days`}
            height={260}
          >
            {categoryData.length === 0 ? (
              <EmptyState
                title="No tasks yet"
                description="Categories will appear once tasks are created."
              />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={86}
                    paddingAngle={2}
                    stroke="white"
                    strokeWidth={2}
                  >
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend
                    verticalAlign="bottom"
                    wrapperStyle={{ fontSize: 11 }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </ChartCard>
        )}

        {/* Top performers */}
        <Card>
          <CardHeader>
            <CardTitle>Top performers</CardTitle>
            <span className="text-[11px] text-ink-muted font-medium">
              Last {trendDays} days
            </span>
          </CardHeader>
          {loadingLeaderboard ? (
            <div className="px-4 py-3 space-y-3">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-6 w-6" />
                  <Skeleton className="h-7 w-7 rounded-full" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-2.5 w-20" />
                  </div>
                  <Skeleton className="h-5 w-10 rounded-full" />
                </div>
              ))}
            </div>
          ) : topLeaders.length === 0 ? (
            <EmptyState
              icon={<Icon name="trophy" className="h-6 w-6" />}
              title="No scores yet"
              description="Scores will appear once activity is recorded."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {topLeaders.map((row, i) => (
                <LeaderRow
                  key={row.employeeId || i}
                  row={row}
                  rank={i + 1}
                  onClick={
                    row.employeeId
                      ? () =>
                          navigate(`/performance/${row.employeeId}`, {
                            state: { name: row.name, location: row.location },
                          })
                      : undefined
                  }
                />
              ))}
            </ul>
          )}
          <div className="px-4 py-3 border-t border-slate-100">
            <Button
              variant="subtle"
              fullWidth
              onClick={() => navigate("/performance")}
              rightIcon={<Icon name="arrowRight" className="h-3.5 w-3.5" />}
            >
              View full leaderboard
            </Button>
          </div>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          {loadingActivity ? (
            <div className="px-4 py-3 space-y-3">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-start gap-3">
                  <Skeleton className="h-7 w-7" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-2.5 w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentActivity.length === 0 ? (
            <EmptyState
              title="No recent activity"
              description="Check-ins and task changes will appear here."
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentActivity.map((a, i) => (
                <ActivityRow key={`${a.at}-${i}`} item={a} />
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Section 5 — Announcements preview */}
      <Card className="mb-2">
        <CardHeader>
          <CardTitle>Latest announcements</CardTitle>
          <Button
            variant="subtle"
            size="sm"
            onClick={() => navigate("/announcements")}
            rightIcon={<Icon name="arrowRight" className="h-3.5 w-3.5" />}
          >
            View all
          </Button>
        </CardHeader>
        {loadingAnnouncements ? (
          <CardContent>
            <div className="space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              ))}
            </div>
          </CardContent>
        ) : topAnnouncements.length === 0 ? (
          <EmptyState
            icon={<Icon name="bell" className="h-6 w-6" />}
            title="No announcements yet"
            description="When you post site updates, the latest will appear here."
          />
        ) : (
          <ul className="divide-y divide-slate-100">
            {topAnnouncements.map((a, i) => (
              <li key={a.id || a._id || i} className="px-6 py-4">
                <AnnouncementCard announcement={a} dense />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </AppShell>
  );
};

export default OwnerDashboard;

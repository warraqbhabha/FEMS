import React, { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

import { AuthContext } from "../context/AuthContext";
import AppShell from "../components/layout/AppShell";
import { ownerNavItems, managerNavItems } from "../components/layout/navItems";
import PageHeader from "../components/ui/PageHeader";
import Card, { CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import Button from "../components/ui/Button";
import Label from "../components/ui/Label";
import Select from "../components/ui/Select";
import Badge from "../components/ui/Badge";
import StatTile from "../components/ui/StatTile";
import ChartCard from "../components/ui/ChartCard";
import DataTable from "../components/ui/DataTable";
import EmptyState from "../components/ui/EmptyState";
import Icon from "../components/ui/Icon";
import { useToast } from "../components/ui/ToastProvider";
import { getLeaderboard, getActivity } from "../api/reportService";
import { timeAgo } from "../lib/format";
import { scoreVariant } from "../lib/taskConstants";
import { activityIcon } from "../lib/activityHelpers";

const LOCATIONS = ["Dera Haqbahu", "Khuh Khan Muhammad"];

const PerformancePage = () => {
  const { user } = useContext(AuthContext);
  const toast = useToast();
  const navigate = useNavigate();
  const isOwner = user?.role === "Owner";
  const navItems = isOwner ? ownerNavItems() : managerNavItems();

  const [location, setLocation] = useState(
    isOwner ? "" : user?.assignedLocation || ""
  );
  const [days, setDays] = useState(30);
  const [leaderboard, setLeaderboard] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const [lbData, actData] = await Promise.all([
          getLeaderboard({ location: location || undefined, days }),
          getActivity({ location: location || undefined, limit: 20 }),
        ]);
        if (!alive) return;
        setLeaderboard(Array.isArray(lbData) ? lbData : []);
        setActivity(Array.isArray(actData) ? actData : []);
      } catch (err) {
        const msg = err.response?.data?.error || "Failed to load performance data.";
        if (alive) toast.error(msg);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [location, days, toast]);

  const stats = useMemo(() => {
    if (!leaderboard.length) {
      return { total: 0, avgAtt: 0, avgComp: 0 };
    }
    const total = leaderboard.length;
    const avgAtt =
      leaderboard.reduce((s, r) => s + (Number(r.attendancePercentage) || 0), 0) / total;
    const avgComp =
      leaderboard.reduce((s, r) => s + (Number(r.taskCompletionRate) || 0), 0) / total;
    return {
      total,
      avgAtt: Math.round(avgAtt),
      avgComp: Math.round(avgComp),
    };
  }, [leaderboard]);

  const chartData = useMemo(() => {
    return [...leaderboard]
      .sort((a, b) => (b.score || 0) - (a.score || 0))
      .slice(0, 10)
      .map((r) => ({
        name: (r.name || "—").split(" ")[0],
        fullName: r.name || "—",
        score: Math.round(Number(r.score) || 0),
      }));
  }, [leaderboard]);

  const lbRows = useMemo(() => {
    return [...leaderboard]
      .sort((a, b) => (b.score || 0) - (a.score || 0))
      .map((r, i) => ({ ...r, _rank: i + 1 }));
  }, [leaderboard]);

  const handleDrill = () => {
    if (!selectedEmployee) {
      toast.info("Pick an employee first.");
      return;
    }
    const emp = leaderboard.find((r) => String(r.employeeId) === String(selectedEmployee));
    navigate(`/performance/${selectedEmployee}`, {
      state: emp
        ? {
            name: emp.name,
            location: emp.location,
          }
        : undefined,
    });
  };

  const columns = [
    {
      key: "rank",
      header: "#",
      render: (r) => <span className="font-semibold text-ink-muted">{r._rank}</span>,
    },
    {
      key: "name",
      header: "Name",
      render: (r) => <span className="font-medium text-ink">{r.name || "—"}</span>,
    },
    {
      key: "location",
      header: "Site",
      render: (r) => <span className="text-ink-muted">{r.location || "—"}</span>,
    },
    {
      key: "att",
      header: "Attendance",
      align: "right",
      render: (r) => (
        <span className="tabular-nums">
          {Math.round(Number(r.attendancePercentage) || 0)}%
        </span>
      ),
    },
    {
      key: "comp",
      header: "Completion",
      align: "right",
      render: (r) => (
        <span className="tabular-nums">
          {Math.round(Number(r.taskCompletionRate) || 0)}%
        </span>
      ),
    },
    {
      key: "score",
      header: "Score",
      align: "right",
      render: (r) => (
        <Badge variant={scoreVariant(Number(r.score) || 0)}>
          {Math.round(Number(r.score) || 0)}
        </Badge>
      ),
    },
  ];

  return (
    <AppShell navItems={navItems} pageTitle="Performance">
      <PageHeader
        title="Performance"
        subtitle="Leaderboards, activity, and per-employee detail."
      />

      {/* Filter row */}
      <Card className="mb-5">
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="perf-location">Site</Label>
              <Select
                id="perf-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                disabled={!isOwner}
              >
                {isOwner ? (
                  <>
                    <option value="">All sites</option>
                    {LOCATIONS.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </>
                ) : (
                  <option value={user?.assignedLocation}>
                    {user?.assignedLocation || "Your site"}
                  </option>
                )}
              </Select>
            </div>
            <div>
              <Label htmlFor="perf-days">Window</Label>
              <Select
                id="perf-days"
                value={days}
                onChange={(e) => setDays(Number(e.target.value))}
              >
                <option value={7}>Last 7 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Leaderboard */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Leaderboard</CardTitle>
            </CardHeader>
            <DataTable
              columns={columns}
              rows={lbRows}
              loading={loading}
              empty={{
                title: "No leaderboard data",
                description: "No scores were computed for the chosen filters.",
              }}
              getRowKey={(r) => r.employeeId}
              onRowClick={(r) =>
                r.employeeId &&
                navigate(`/performance/${r.employeeId}`, {
                  state: { name: r.name, location: r.location },
                })
              }
            />
          </Card>
        </div>

        {/* Right rail: stats + activity */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            <StatTile
              label="Employees"
              value={stats.total}
              icon={<Icon name="users" className="h-5 w-5" />}
              tone="brand"
            />
            <StatTile
              label="Avg attendance"
              value={`${stats.avgAtt}%`}
              icon={<Icon name="calendar" className="h-5 w-5" />}
              tone="info"
            />
            <StatTile
              label="Avg completion"
              value={`${stats.avgComp}%`}
              icon={<Icon name="check" className="h-5 w-5" />}
              tone="accent"
            />
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
            </CardHeader>
            <div className="px-1 max-h-[360px] overflow-y-auto scrollbar-thin">
              {activity.length === 0 ? (
                <EmptyState
                  title="No recent activity"
                  description="Check-ins and task changes will appear here."
                />
              ) : (
                <ul className="divide-y divide-slate-100">
                  {activity.map((a, i) => (
                    <li key={`${a.at}-${i}`} className="px-4 py-3 flex items-start gap-3">
                      <span className="shrink-0 inline-flex h-7 w-7 items-center justify-center rounded-md bg-surface-muted text-ink-muted">
                        <Icon name={activityIcon(a.type)} className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-ink leading-snug">
                          <span className="font-medium">{a.who || "—"}</span>{" "}
                          <span className="text-ink-muted">{a.detail}</span>
                        </p>
                        <p className="text-[11px] text-ink-muted mt-0.5">{timeAgo(a.at)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Top 10 chart */}
      <div className="mt-5">
        <ChartCard
          title="Top 10 by score"
          subtitle={`Score over the last ${days} days`}
          height={300}
        >
          {chartData.length === 0 ? (
            <EmptyState title="No data" description="No scores to chart yet." />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, bottom: 10, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#64748b" }}
                  interval={0}
                  angle={-30}
                  textAnchor="end"
                  height={60}
                />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} domain={[0, 100]} />
                <Tooltip
                  cursor={{ fill: "rgba(22, 163, 74, 0.06)" }}
                  contentStyle={{
                    fontSize: "12px",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                  }}
                  formatter={(value, _key, payload) => [value, payload?.payload?.fullName || "Score"]}
                />
                <Bar dataKey="score" fill="var(--color-brand-500)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Drill-into employee */}
      <Card className="mt-5">
        <CardHeader>
          <CardTitle>Drill into an employee</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="flex-1">
              <Label htmlFor="drill-emp">Employee</Label>
              <Select
                id="drill-emp"
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
              >
                <option value="">Select an employee...</option>
                {leaderboard.map((r) => (
                  <option key={r.employeeId} value={r.employeeId}>
                    {r.name} {r.location ? `· ${r.location}` : ""}
                  </option>
                ))}
              </Select>
            </div>
            <Button variant="primary" onClick={handleDrill}>
              View details
            </Button>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
};

export default PerformancePage;

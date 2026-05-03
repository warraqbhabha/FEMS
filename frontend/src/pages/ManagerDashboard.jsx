import React, { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

import { AuthContext } from "../context/AuthContext";
import AppShell from "../components/layout/AppShell";
import { managerNavItems } from "../components/layout/navItems";
import PageHeader from "../components/ui/PageHeader";
import Card, {
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Input from "../components/ui/Input";
import Textarea from "../components/ui/Textarea";
import Select from "../components/ui/Select";
import Label from "../components/ui/Label";
import Modal from "../components/ui/Modal";
import StatTile from "../components/ui/StatTile";
import ChartCard from "../components/ui/ChartCard";
import EmptyState from "../components/ui/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import Avatar from "../components/ui/Avatar";
import DataTable from "../components/ui/DataTable";
import Icon from "../components/ui/Icon";
import { useToast } from "../components/ui/ToastProvider";

import { getEmployeesByLocation } from "../api/userService";
import { createTask } from "../api/taskService";
import { logCheckIn, getSiteAttendance } from "../api/attendanceService";
import {
  getManagerDashboard,
  getManagerTrends,
  getLeaderboard,
  getTaskBreakdown,
  getActivity,
} from "../api/reportService";
import { getAnnouncements } from "../api/announcementService";
import { timeAgo, formatDate, formatTime, formatHours, toISODate } from "../lib/format";
import {
  TASK_PRIORITIES,
  TASK_CATEGORIES,
  ATTENDANCE_VARIANT,
  scoreVariant,
} from "../lib/taskConstants";
import { activityIcon } from "../lib/activityHelpers";
import AnnouncementCard from "../components/AnnouncementCard";

const STATUS_VARIANTS = ATTENDANCE_VARIANT;
const PRIORITIES = TASK_PRIORITIES;
const CATEGORIES = TASK_CATEGORIES;

// ---------- Inline subcomponents ---------- //

const AttendanceRow = ({ name, status, checkIn, checkOut, onMark }) => {
  if (status === "Not logged") {
    return (
      <div className="flex items-center justify-between gap-3">
        <Badge variant="neutral">Not logged</Badge>
        <Button size="sm" variant="subtle" onClick={onMark}>
          Mark in
        </Button>
      </div>
    );
  }
  return (
    <Badge variant={STATUS_VARIANTS[status] || "neutral"}>{status}</Badge>
  );
};

const ActivityRow = ({ a }) => (
  <li className="px-4 py-3 flex items-start gap-3">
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
);

const LeaderRow = ({ rank, row, onClick }) => {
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
      className={
        "flex items-center gap-3 px-4 py-2.5 transition-colors" +
        (onClick
          ? " cursor-pointer hover:bg-brand-50/40 focus:outline-none focus-visible:bg-brand-50/60"
          : "")
      }
    >
      <span className="w-5 text-xs font-semibold text-ink-muted tabular-nums">
        {rank}
      </span>
      <Avatar name={row.name} size="sm" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink truncate">{row.name || "—"}</p>
        <p className="text-[11px] text-ink-muted truncate">
          {Math.round(Number(row.attendancePercentage) || 0)}% attendance ·{" "}
          {Math.round(Number(row.taskCompletionRate) || 0)}% done
        </p>
      </div>
      <Badge variant={scoreVariant(Number(row.score) || 0)}>
        {Math.round(Number(row.score) || 0)}
      </Badge>
    </li>
  );
};

// ---------- Page ---------- //

const ManagerDashboard = () => {
  const { user } = useContext(AuthContext);
  const toast = useToast();
  const navigate = useNavigate();
  const location = user?.assignedLocation || "";

  const [date, setDate] = useState(toISODate(new Date()));
  const [days, setDays] = useState(30);

  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [siteAttendance, setSiteAttendance] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [breakdown, setBreakdown] = useState(null);
  const [activity, setActivity] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  const [loadingDay, setLoadingDay] = useState(true);
  const [loadingTrends, setLoadingTrends] = useState(true);
  const [loadingAttendance, setLoadingAttendance] = useState(true);
  const [loadingLower, setLoadingLower] = useState(true);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true);

  // Modal state
  const [taskOpen, setTaskOpen] = useState(false);
  const [attOpen, setAttOpen] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    assignedTo: "",
    dueDate: "",
    priority: "Medium",
    category: "General",
  });
  const [attForm, setAttForm] = useState({ employeeId: "", status: "Present" });
  const [submittingTask, setSubmittingTask] = useState(false);
  const [submittingAtt, setSubmittingAtt] = useState(false);

  const employeesById = useMemo(() => {
    const m = new Map();
    for (const e of employees) m.set(String(e.id), e);
    return m;
  }, [employees]);

  // ---- fetches (per-section so partial successes still render) ----
  const loadDay = async () => {
    if (!location) return;
    setLoadingDay(true);
    try {
      const data = await getManagerDashboard(location, date);
      setSummary(data || null);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to load summary.");
    } finally {
      setLoadingDay(false);
    }
  };

  const loadEmployees = async () => {
    if (!location) return;
    try {
      const data = await getEmployeesByLocation(location);
      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to load employees.");
    }
  };

  const loadAttendance = async () => {
    if (!location) return;
    setLoadingAttendance(true);
    try {
      const data = await getSiteAttendance({ location, date });
      setSiteAttendance(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to load attendance.");
    } finally {
      setLoadingAttendance(false);
    }
  };

  const loadTrends = async () => {
    if (!location) return;
    setLoadingTrends(true);
    try {
      const data = await getManagerTrends(location, days);
      setTrends(data || null);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to load trends.");
    } finally {
      setLoadingTrends(false);
    }
  };

  const loadLower = async () => {
    if (!location) return;
    setLoadingLower(true);
    try {
      const [lb, bd, act] = await Promise.allSettled([
        getLeaderboard({ location, days }),
        getTaskBreakdown({ location, days }),
        getActivity({ location, limit: 20 }),
      ]);
      if (lb.status === "fulfilled") setLeaderboard(Array.isArray(lb.value) ? lb.value : []);
      else toast.error("Failed to load leaderboard.");
      if (bd.status === "fulfilled") setBreakdown(bd.value || null);
      else toast.error("Failed to load task breakdown.");
      if (act.status === "fulfilled") setActivity(Array.isArray(act.value) ? act.value : []);
      else toast.error("Failed to load activity.");
    } finally {
      setLoadingLower(false);
    }
  };

  const loadAnnouncements = async () => {
    setLoadingAnnouncements(true);
    try {
      const data = await getAnnouncements();
      setAnnouncements(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to load announcements.");
    } finally {
      setLoadingAnnouncements(false);
    }
  };

  useEffect(() => {
    loadEmployees();
    loadAnnouncements();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  useEffect(() => {
    loadDay();
    loadAttendance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, date]);

  useEffect(() => {
    loadTrends();
    loadLower();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, days]);

  // ---- derived ----
  const attendanceRate = useMemo(() => {
    if (!summary) return 0;
    const total = Number(summary.totalEmployeesAssigned) || 0;
    const present = Number(summary.presentCount) || 0;
    return total ? Math.round((present / total) * 100) : 0;
  }, [summary]);

  const completionRate = useMemo(() => {
    if (!summary) return 0;
    const done = Number(summary.tasksCompleted) || 0;
    const pend = Number(summary.tasksPending) || 0;
    const total = done + pend;
    return total ? Math.round((done / total) * 100) : 0;
  }, [summary]);

  const attendanceRows = useMemo(() => {
    const byEmp = new Map();
    for (const r of siteAttendance) {
      const id = String(r.employeeId ?? r.employee?.id ?? r.userId ?? "");
      if (id) byEmp.set(id, r);
    }
    return employees.map((emp) => {
      const rec = byEmp.get(String(emp.id));
      return {
        id: emp.id,
        name: emp.name,
        record: rec || null,
        status: rec?.status || "Not logged",
        checkIn: rec?.checkInTime || rec?.checkIn || null,
        checkOut: rec?.checkOutTime || rec?.checkOut || null,
      };
    });
  }, [employees, siteAttendance]);

  const topLeaders = useMemo(
    () =>
      [...leaderboard]
        .sort((a, b) => (b.score || 0) - (a.score || 0))
        .slice(0, 5),
    [leaderboard]
  );

  const breakdownData = useMemo(() => {
    const cats = breakdown?.byCategory;
    if (!cats) return [];
    if (Array.isArray(cats)) {
      return cats.map((c) => ({
        category: c.category || c.name || "—",
        total: Number(c.total ?? c.count ?? 0),
      }));
    }
    return Object.entries(cats).map(([k, v]) => ({
      category: k,
      total: Number(v?.total ?? v?.count ?? v ?? 0),
    }));
  }, [breakdown]);

  const topAnnouncements = useMemo(() => announcements.slice(0, 3), [announcements]);

  // ---- handlers ----
  const handleRefreshAttendance = () => {
    loadAttendance();
    loadDay();
  };

  const openMarkIn = (employeeId) => {
    setAttForm({ employeeId: String(employeeId), status: "Present" });
    setAttOpen(true);
  };

  const resetTaskForm = () =>
    setTaskForm({
      title: "",
      description: "",
      assignedTo: "",
      dueDate: "",
      priority: "Medium",
      category: "General",
    });

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskForm.title.trim() || !taskForm.assignedTo || !taskForm.dueDate) {
      toast.error("Title, assignee, and due date are required.");
      return;
    }
    setSubmittingTask(true);
    try {
      await createTask({
        title: taskForm.title.trim(),
        description: taskForm.description.trim(),
        assignedTo: taskForm.assignedTo,
        dueDate: taskForm.dueDate,
        priority: taskForm.priority,
        category: taskForm.category,
        location,
      });
      toast.success("Task assigned.");
      setTaskOpen(false);
      resetTaskForm();
      loadDay();
      loadTrends();
      loadLower();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to create task.");
    } finally {
      setSubmittingTask(false);
    }
  };

  const handleAttendanceSubmit = async (e) => {
    e.preventDefault();
    if (!attForm.employeeId) {
      toast.error("Pick an employee.");
      return;
    }
    setSubmittingAtt(true);
    try {
      await logCheckIn({
        employeeId: attForm.employeeId,
        location,
        status: attForm.status,
        date,
      });
      toast.success("Attendance logged.");
      setAttOpen(false);
      setAttForm({ employeeId: "", status: "Present" });
      loadAttendance();
      loadDay();
      loadTrends();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to log attendance.");
    } finally {
      setSubmittingAtt(false);
    }
  };

  // ---- columns ----
  const attendanceColumns = [
    {
      key: "name",
      header: "Employee",
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.name} size="sm" />
          <span className="font-medium text-ink">{r.name || "—"}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => (
        <AttendanceRow
          name={r.name}
          status={r.status}
          checkIn={r.checkIn}
          checkOut={r.checkOut}
          onMark={() => openMarkIn(r.id)}
        />
      ),
    },
    {
      key: "checkIn",
      header: "Check-in",
      render: (r) => <span className="tabular-nums">{r.checkIn ? formatTime(r.checkIn) : "—"}</span>,
    },
    {
      key: "checkOut",
      header: "Check-out",
      render: (r) => <span className="tabular-nums">{r.checkOut ? formatTime(r.checkOut) : "—"}</span>,
    },
    {
      key: "hours",
      header: "Hours",
      align: "right",
      render: (r) => <span className="tabular-nums">{formatHours(r.checkIn, r.checkOut)}</span>,
    },
  ];

  // ---- KPI tiles ----
  const renderKpis = () => {
    if (loadingDay && !summary) {
      return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[104px] w-full" />
          ))}
        </div>
      );
    }
    const s = summary || {};
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          label="Workers on site"
          value={Number(s.totalEmployeesAssigned) || 0}
          icon={<Icon name="users" className="h-5 w-5" />}
          tone="brand"
        />
        <StatTile
          label="Present today"
          value={Number(s.presentCount) || 0}
          delta={`${attendanceRate}% of crew`}
          deltaTone={attendanceRate >= 75 ? "positive" : attendanceRate >= 50 ? "neutral" : "negative"}
          icon={<Icon name="check" className="h-5 w-5" />}
          tone="brand"
        />
        <StatTile
          label="Tasks completed"
          value={Number(s.tasksCompleted) || 0}
          delta={`${completionRate}% rate`}
          deltaTone={completionRate >= 75 ? "positive" : completionRate >= 50 ? "neutral" : "negative"}
          icon={<Icon name="inbox" className="h-5 w-5" />}
          tone="accent"
        />
        <StatTile
          label="Tasks pending"
          value={Number(s.tasksPending) || 0}
          icon={<Icon name="alert" className="h-5 w-5" />}
          tone="info"
        />
      </div>
    );
  };

  // ---- chart pieces ----
  const windowSelect = (id) => (
    <Select
      id={id}
      value={days}
      onChange={(e) => setDays(Number(e.target.value))}
      className="h-9"
    >
      <option value={7}>Last 7 days</option>
      <option value={30}>Last 30 days</option>
      <option value={90}>Last 90 days</option>
    </Select>
  );

  const tickDate = (val) =>
    typeof val === "string" ? val.split("-").slice(1).join("/") : val;

  const pageActions = (
    <div className="flex flex-wrap items-center gap-2 max-w-full overflow-x-auto">
      <Input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="h-9 w-[140px]"
      />
      <Button
        variant="outline"
        size="sm"
        onClick={() => setAttOpen(true)}
        leftIcon={<Icon name="calendar" className="h-4 w-4" />}
      >
        Log Attendance
      </Button>
      <Button
        variant="primary"
        size="sm"
        onClick={() => setTaskOpen(true)}
        leftIcon={<Icon name="plus" className="h-4 w-4" />}
      >
        Assign Task
      </Button>
    </div>
  );

  return (
    <AppShell
      navItems={managerNavItems()}
      pageTitle="Site Overview"
      pageActions={pageActions}
    >
      <PageHeader
        title={`Today at ${location || "your site"}`}
        subtitle={formatDate(new Date(date))}
      />

      {/* Section 1 — KPI tiles */}
      <div className="mb-6">{renderKpis()}</div>

      {/* Section 2 — Today's site attendance */}
      <Card className="mb-6">
        <CardHeader>
          <div>
            <CardTitle>Today's attendance</CardTitle>
            <p className="text-xs text-ink-muted mt-1">
              Live view of who's on site for {formatDate(new Date(date))}.
            </p>
          </div>
          <Button
            variant="subtle"
            size="sm"
            onClick={handleRefreshAttendance}
            leftIcon={<Icon name="refresh" className="h-4 w-4" />}
          >
            Refresh
          </Button>
        </CardHeader>
        <DataTable
          columns={attendanceColumns}
          rows={attendanceRows}
          loading={loadingAttendance && employees.length === 0}
          empty={{
            title: "No employees assigned",
            description: "No workers are currently assigned to this site.",
          }}
          getRowKey={(r) => r.id}
        />
      </Card>

      {/* Section 3 — Two-column charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
        <ChartCard
          title={`${days}-day attendance trend`}
          action={windowSelect("att-window")}
          height={260}
        >
          {loadingTrends && !trends ? (
            <Skeleton className="h-full w-full" />
          ) : !trends?.attendance?.length ? (
            <EmptyState title="No attendance data" description="Logs will appear here." />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends.attendance} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} tickFormatter={tickDate} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ fontSize: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Line type="monotone" dataKey="present" name="Present" stroke="var(--color-brand-500)" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="absent" name="Absent" stroke="var(--color-accent-500)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title="Task progress"
          subtitle={`Last ${days} days`}
          action={windowSelect("task-window")}
          height={260}
        >
          {loadingTrends && !trends ? (
            <Skeleton className="h-full w-full" />
          ) : !trends?.tasks?.length ? (
            <EmptyState title="No task data" description="Task activity will appear here." />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends.tasks} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} tickFormatter={tickDate} />
                <YAxis tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: "rgba(22, 163, 74, 0.06)" }}
                  contentStyle={{ fontSize: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="completed" name="Completed" fill="var(--color-brand-500)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" name="Pending" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Section 4 — Three-column lower row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <ChartCard title="Tasks by category" subtitle={`Last ${days} days`} height={300}>
          {loadingLower && breakdownData.length === 0 ? (
            <Skeleton className="h-full w-full" />
          ) : breakdownData.length === 0 ? (
            <EmptyState title="No tasks yet" description="Categories will appear here." />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={breakdownData}
                margin={{ top: 4, right: 12, bottom: 4, left: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} />
                <YAxis
                  dataKey="category"
                  type="category"
                  width={120}
                  tick={{ fontSize: 11, fill: "#64748b" }}
                />
                <Tooltip
                  cursor={{ fill: "rgba(22, 163, 74, 0.06)" }}
                  contentStyle={{ fontSize: "12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}
                />
                <Bar dataKey="total" fill="var(--color-brand-500)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <Card>
          <CardHeader>
            <CardTitle>Top performers at this site</CardTitle>
          </CardHeader>
          <CardContent className="px-0 py-1">
            {loadingLower && topLeaders.length === 0 ? (
              <div className="px-4 py-3 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-9 w-full" />
                ))}
              </div>
            ) : topLeaders.length === 0 ? (
              <EmptyState title="No data" description="Performance scores will appear here." />
            ) : (
              <ul className="divide-y divide-slate-100">
                {topLeaders.map((row, i) => (
                  <LeaderRow
                    key={row.employeeId || i}
                    rank={i + 1}
                    row={row}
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
          </CardContent>
          <CardFooter>
            <Button variant="ghost" size="sm" onClick={() => navigate("/performance")}>
              View full leaderboard
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <div className="px-1 max-h-[360px] overflow-y-auto scrollbar-thin">
            {loadingLower && activity.length === 0 ? (
              <div className="px-4 py-3 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : activity.length === 0 ? (
              <EmptyState title="No recent activity" description="Check-ins and task changes will appear here." />
            ) : (
              <ul className="divide-y divide-slate-100">
                {activity.slice(0, 8).map((a, i) => (
                  <ActivityRow key={`${a.at}-${i}`} a={a} />
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>

      {/* Section 5 — Announcements */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Latest announcements</CardTitle>
          <Button variant="subtle" size="sm" onClick={() => navigate("/announcements")}>
            View all
          </Button>
        </CardHeader>
        <CardContent className="px-0 py-0">
          {loadingAnnouncements && topAnnouncements.length === 0 ? (
            <div className="px-6 py-5 space-y-3">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </div>
          ) : topAnnouncements.length === 0 ? (
            <EmptyState title="No announcements" description="When one is posted it will appear here." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {topAnnouncements.map((a, i) => (
                <li key={a.id || a._id || i} className="px-6 py-4">
                  <AnnouncementCard announcement={a} dense />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* ---- Modals ---- */}
      <Modal
        open={taskOpen}
        onClose={() => !submittingTask && setTaskOpen(false)}
        title="Assign New Task"
        description={`Assign a task to a worker at ${location || "your site"}.`}
        size="lg"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setTaskOpen(false)}
              disabled={submittingTask}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="manager-task-form"
              variant="primary"
              loading={submittingTask}
            >
              Assign
            </Button>
          </>
        }
      >
        <form id="manager-task-form" onSubmit={handleTaskSubmit} className="space-y-4">
          <div>
            <Label htmlFor="task-title" required>Title</Label>
            <Input
              id="task-title"
              value={taskForm.title}
              onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
              placeholder="e.g. Inspect drip lines on field B"
              required
            />
          </div>
          <div>
            <Label htmlFor="task-desc">Description</Label>
            <Textarea
              id="task-desc"
              rows={3}
              value={taskForm.description}
              onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              placeholder="Optional details, instructions, or context."
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="task-assigned" required>Assign to</Label>
              <Select
                id="task-assigned"
                value={taskForm.assignedTo}
                onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
                required
              >
                <option value="">Select an employee...</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>{e.name}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="task-due" required>Due date</Label>
              <Input
                id="task-due"
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="task-priority">Priority</Label>
              <Select
                id="task-priority"
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="task-category">Category</Label>
              <Select
                id="task-category"
                value={taskForm.category}
                onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={attOpen}
        onClose={() => !submittingAtt && setAttOpen(false)}
        title="Log Site Attendance"
        description={`Record attendance for ${formatDate(new Date(date))}.`}
        size="md"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAttOpen(false)}
              disabled={submittingAtt}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="manager-att-form"
              variant="primary"
              loading={submittingAtt}
            >
              Log attendance
            </Button>
          </>
        }
      >
        <form id="manager-att-form" onSubmit={handleAttendanceSubmit} className="space-y-4">
          <div>
            <Label htmlFor="att-emp" required>Employee</Label>
            <Select
              id="att-emp"
              value={attForm.employeeId}
              onChange={(e) => setAttForm({ ...attForm, employeeId: e.target.value })}
              required
            >
              <option value="">Select an employee...</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                  {employeesById.get(String(e.id))?.role
                    ? ` · ${employeesById.get(String(e.id)).role}`
                    : ""}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="att-status" required>Status</Label>
            <Select
              id="att-status"
              value={attForm.status}
              onChange={(e) => setAttForm({ ...attForm, status: e.target.value })}
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Half-day">Half-day</option>
              <option value="Leave">Leave</option>
            </Select>
          </div>
          <div>
            <Label>Date</Label>
            <Input type="date" value={date} disabled />
            <p className="text-[11px] text-ink-muted mt-1.5">
              Change the header date to log for a different day.
            </p>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
};

export default ManagerDashboard;

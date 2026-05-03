import React, { useEffect, useMemo, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import { getMyTasks, updateTaskStatus } from "../api/taskService";
import { logCheckIn, logCheckOut, getMyToday, getMyHistory } from "../api/attendanceService";
import { getEmployeePerformance } from "../api/reportService";
import { getAnnouncements } from "../api/announcementService";

import MobileShell from "../components/layout/MobileShell";
import { employeeMobileTabs } from "../components/layout/navItems";

import Card, { CardHeader, CardTitle, CardContent } from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Select from "../components/ui/Select";
import StatTile from "../components/ui/StatTile";
import ChartCard from "../components/ui/ChartCard";
import EmptyState from "../components/ui/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import DataTable from "../components/ui/DataTable";
import Icon from "../components/ui/Icon";
import { useToast } from "../components/ui/ToastProvider";

import AttendanceHeatmap from "../components/AttendanceHeatmap";
import AnnouncementCard from "../components/AnnouncementCard";
import { cn } from "../lib/cn";
import { formatDate, formatTime, formatHours, toISODate } from "../lib/format";
import {
  PRIORITY_VARIANT,
  STATUS_VARIANT,
  ATTENDANCE_VARIANT,
} from "../lib/taskConstants";

/* ------------------------------------------------------------------ */
/* Constants & helpers                                                 */
/* ------------------------------------------------------------------ */

const ATT_VARIANT = {
  ...ATTENDANCE_VARIANT,
  HalfDay: "warning",
  Halfday: "warning",
  Leave: "neutral",
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
};

const firstName = (name) => (name ? String(name).trim().split(/\s+/)[0] : "");
const errMsg = (err, fallback) => err?.response?.data?.error || fallback;

const PILL_CN =
  "inline-flex items-center gap-2 rounded-full bg-white/15 ring-1 ring-white/20 px-3 py-1 text-xs font-medium text-white";
const LIGHT_BTN_CN =
  "bg-white text-brand-700 hover:bg-brand-50 active:bg-brand-100 shadow-card disabled:hover:bg-white";

/* ------------------------------------------------------------------ */
/* Sub-components                                                      */
/* ------------------------------------------------------------------ */

const CheckInCard = ({ user, today, todayLoading, busy, onCheckIn, onCheckOut }) => {
  const greeting = getGreeting();
  const fname = firstName(user?.name) || "there";
  const dateLine = `${formatDate(new Date())}${user?.assignedLocation ? ` • ${user.assignedLocation}` : ""}`;

  let statusNode, actionNode;
  if (todayLoading) {
    statusNode = <Skeleton className="h-7 w-44 bg-white/20" />;
  } else if (!today) {
    statusNode = (
      <span className={PILL_CN}>
        <Icon name="clock" className="h-3.5 w-3.5" /> Not checked in yet
      </span>
    );
    actionNode = (
      <Button variant="primary" size="md" loading={busy} onClick={onCheckIn} className={LIGHT_BTN_CN}
        leftIcon={<Icon name="check" className="h-4 w-4" />}>
        Check in
      </Button>
    );
  } else if (!today.checkOutTime && (today.status === "Present" || today.status === "Half-day")) {
    statusNode = (
      <span className={PILL_CN}>
        <Icon name="clock" className="h-3.5 w-3.5" />
        Checked in at {formatTime(today.checkInTime)}
      </span>
    );
    actionNode = (
      <Button variant="primary" size="md" loading={busy} onClick={onCheckOut} className={LIGHT_BTN_CN}
        leftIcon={<Icon name="logout" className="h-4 w-4" />}>
        Check out
      </Button>
    );
  } else if (today.checkOutTime) {
    statusNode = (
      <span className={PILL_CN}>
        <Icon name="check" className="h-3.5 w-3.5" />
        Day complete — {formatHours(today.checkInTime, today.checkOutTime)}
      </span>
    );
  } else {
    statusNode = <span className={PILL_CN}>{today.status || "Logged"}</span>;
  }

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-brand-700 to-brand-900 text-white shadow-card-lg">
      <div className="absolute -top-4 -right-4 sm:-top-8 sm:-right-6 opacity-10 pointer-events-none">
        <Icon name="leaf" className="h-28 w-28 sm:h-40 sm:w-40" strokeWidth={1.2} />
      </div>
      <div className="relative px-5 py-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-white/70">Today</p>
        <h2 className="font-display text-2xl font-bold leading-tight mt-1">
          Good {greeting}, {fname}
        </h2>
        <p className="text-sm text-white/80 mt-1">{dateLine}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {statusNode}
          {actionNode}
        </div>
      </div>
    </div>
  );
};

const TaskItem = ({ task, busy, onAdvance }) => {
  const priority = task.priority || "Medium";
  const status = task.status || "Pending";
  return (
    <div className="rounded-lg border border-slate-200/70 p-4 bg-white">
      <div className="flex items-start justify-between gap-3">
        <h4 className={cn("font-medium text-ink leading-snug min-w-0", status === "Completed" && "text-ink-muted line-through")}>
          {task.title}
        </h4>
        <Badge variant={PRIORITY_VARIANT[priority] || "neutral"}>{priority}</Badge>
      </div>
      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-muted">
        {task.category && <span>{task.category}</span>}
        {task.dueDate && (<><span aria-hidden>•</span><span>due {formatDate(task.dueDate)}</span></>)}
        <span aria-hidden>•</span>
        <Badge variant={STATUS_VARIANT[status] || "neutral"} dot>{status}</Badge>
      </div>
      {task.description && (
        <p className="mt-2 text-sm text-ink-muted line-clamp-2">{task.description}</p>
      )}
      <div className="mt-3 flex justify-end">
        {status === "Pending" && (
          <Button variant="primary" size="sm" loading={busy} onClick={() => onAdvance(task, "In Progress")}>
            Start
          </Button>
        )}
        {status === "In Progress" && (
          <Button variant="primary" size="sm" loading={busy} onClick={() => onAdvance(task, "Completed")}
            leftIcon={<Icon name="check" className="h-3.5 w-3.5" />}>
            Mark complete
          </Button>
        )}
        {status === "Completed" && <Badge variant="success">Completed</Badge>}
      </div>
    </div>
  );
};

const AnnouncementItem = ({ a }) => (
  <div className="py-3 first:pt-0 last:pb-0 border-b last:border-0 border-slate-100">
    <AnnouncementCard announcement={a} dense />
  </div>
);

const RECENT_COLUMNS = [
  { key: "date", header: "Date", render: (r) => formatDate(r.date || r.attendanceDate) },
  {
    key: "status",
    header: "Status",
    render: (r) => (
      <Badge variant={ATT_VARIANT[r.status] || "neutral"} dot>{r.status || "—"}</Badge>
    ),
  },
  {
    key: "hours",
    header: "Hours",
    align: "right",
    render: (r) => <span className="tabular-nums text-ink">{formatHours(r.checkInTime, r.checkOutTime)}</span>,
  },
];

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

const EmployeeDashboard = () => {
  const { user } = useContext(AuthContext);
  const toast = useToast();
  const navigate = useNavigate();

  const [today, setToday] = useState(null);
  const [todayLoading, setTodayLoading] = useState(true);
  const [todayBusy, setTodayBusy] = useState(false);

  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [taskFilter, setTaskFilter] = useState("All");
  const [busyTaskId, setBusyTaskId] = useState(null);

  const [perf, setPerf] = useState(null);
  const [perfLoading, setPerfLoading] = useState(true);

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const [announcements, setAnnouncements] = useState([]);
  const [annLoading, setAnnLoading] = useState(true);

  /* fetchers */
  const refreshToday = async () => {
    try {
      const rec = await getMyToday();
      setToday(rec || null);
    } catch (err) {
      toast.error(errMsg(err, "Failed to load today's attendance."));
    } finally {
      setTodayLoading(false);
    }
  };

  const refreshTasks = async () => {
    try {
      const data = await getMyTasks();
      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      toast.error(errMsg(err, "Failed to load tasks."));
    } finally {
      setTasksLoading(false);
    }
  };

  useEffect(() => {
    let alive = true;
    refreshToday();
    refreshTasks();

    if (user?.id) {
      (async () => {
        try {
          const end = new Date();
          const start = new Date();
          start.setDate(end.getDate() - 30);
          const data = await getEmployeePerformance(user.id, toISODate(start), toISODate(end));
          if (alive) setPerf(data || null);
        } catch (err) {
          if (alive) toast.error(errMsg(err, "Failed to load performance."));
        } finally {
          if (alive) setPerfLoading(false);
        }
      })();
    } else {
      setPerfLoading(false);
    }

    (async () => {
      try {
        const data = await getMyHistory(30);
        if (alive) setHistory(Array.isArray(data) ? data : []);
      } catch (err) {
        if (alive) toast.error(errMsg(err, "Failed to load attendance history."));
      } finally {
        if (alive) setHistoryLoading(false);
      }
    })();

    (async () => {
      try {
        const data = await getAnnouncements();
        if (alive) setAnnouncements(Array.isArray(data) ? data : []);
      } catch (err) {
        if (alive) toast.error(errMsg(err, "Failed to load announcements."));
      } finally {
        if (alive) setAnnLoading(false);
      }
    })();

    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  /* handlers */
  const handleCheckIn = async () => {
    if (!user?.id) return;
    setTodayBusy(true);
    try {
      await logCheckIn({
        employeeId: user.id,
        location: user.assignedLocation,
        status: "Present",
        date: toISODate(new Date()),
      });
      toast.success("Checked in. Have a good shift.");
      await refreshToday();
    } catch (err) {
      toast.error(errMsg(err, "Failed to check in."));
    } finally {
      setTodayBusy(false);
    }
  };

  const handleCheckOut = async () => {
    if (!user?.id) return;
    setTodayBusy(true);
    try {
      await logCheckOut(user.id);
      toast.success("Checked out. Nice work today.");
      await refreshToday();
    } catch (err) {
      toast.error(errMsg(err, "Failed to check out."));
    } finally {
      setTodayBusy(false);
    }
  };

  const handleAdvance = async (task, nextStatus) => {
    setBusyTaskId(task.id);
    try {
      await updateTaskStatus(task.id, nextStatus);
      toast.success(nextStatus === "Completed" ? "Task completed." : "Task started.");
      await refreshTasks();
    } catch (err) {
      toast.error(errMsg(err, "Failed to update task."));
    } finally {
      setBusyTaskId(null);
    }
  };

  /* derived */
  const filteredTasks = useMemo(
    () => (taskFilter === "All" ? tasks : tasks.filter((t) => (t.status || "Pending") === taskFilter)),
    [tasks, taskFilter]
  );
  const openTaskCount = useMemo(
    () => tasks.filter((t) => (t.status || "Pending") !== "Completed").length,
    [tasks]
  );
  const recent7 = useMemo(() => {
    const sorted = [...history].sort((a, b) => {
      const ad = new Date(a.date || a.attendanceDate || 0).getTime();
      const bd = new Date(b.date || b.attendanceDate || 0).getTime();
      return bd - ad;
    });
    return sorted.slice(0, 7);
  }, [history]);

  const statsBlock = (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {perfLoading ? (
        <>
          <Skeleton className="h-[88px]" />
          <Skeleton className="h-[88px]" />
          <Skeleton className="h-[88px]" />
        </>
      ) : (
        <>
          <StatTile
            label="Attendance"
            value={`${Math.round(Number(perf?.attendancePercentage) || 0)}%`}
            tone="brand"
            icon={<Icon name="calendar" className="h-5 w-5" />}
          />
          <StatTile
            label="Task completion"
            value={`${Math.round(Number(perf?.taskCompletionRate) || 0)}%`}
            tone="accent"
            icon={<Icon name="check" className="h-5 w-5" />}
          />
          <StatTile
            label="Open tasks"
            value={tasksLoading ? "—" : String(openTaskCount)}
            tone="info"
            icon={<Icon name="inbox" className="h-5 w-5" />}
          />
        </>
      )}
    </div>
  );

  const tasksCard = (
    <Card>
      <CardHeader>
        <CardTitle>My tasks</CardTitle>
        <div className="w-36 shrink-0">
          <Select value={taskFilter} onChange={(e) => setTaskFilter(e.target.value)} aria-label="Filter tasks by status">
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {tasksLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : filteredTasks.length === 0 ? (
          <EmptyState
            icon={<Icon name="check" className="h-6 w-6" />}
            title={taskFilter === "All" ? "No tasks yet" : `No ${taskFilter.toLowerCase()} tasks`}
            description={
              taskFilter === "All"
                ? "You're all caught up. New work will appear here."
                : "Try a different filter to see other tasks."
            }
          />
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <TaskItem key={task.id} task={task} busy={busyTaskId === task.id} onAdvance={handleAdvance} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const heatmapCard = (
    <ChartCard title="Last 30 days" subtitle="Your attendance" height="auto">
      {historyLoading ? <Skeleton className="h-32 w-full" /> : <AttendanceHeatmap records={history} days={30} />}
    </ChartCard>
  );

  const recentCard = (
    <Card>
      <CardHeader>
        <CardTitle>Recent days</CardTitle>
        <span className="text-xs text-ink-muted">Last 7 entries</span>
      </CardHeader>
      <DataTable
        columns={RECENT_COLUMNS}
        rows={recent7}
        loading={historyLoading}
        stickyHeader={false}
        empty={{
          title: "No history yet",
          description: "Once you start checking in, your daily log will show here.",
        }}
        getRowKey={(r, i) => r.id || r.date || i}
        className="rounded-t-none border-t-0 shadow-none border-0"
      />
    </Card>
  );

  const updatesCard = (
    <Card>
      <CardHeader>
        <CardTitle>Updates</CardTitle>
        <Button
          variant="subtle"
          size="sm"
          onClick={() => navigate("/announcements/feed")}
          rightIcon={<Icon name="arrowRight" className="h-3.5 w-3.5" />}
        >
          View all
        </Button>
      </CardHeader>
      <CardContent>
        {annLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
            <Skeleton className="h-16" />
          </div>
        ) : announcements.length === 0 ? (
          <EmptyState
            icon={<Icon name="bell" className="h-6 w-6" />}
            title="No updates"
            description="New announcements from your managers will show up here."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {announcements.slice(0, 3).map((a) => (
              <AnnouncementItem key={a.id || a._id} a={a} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <MobileShell tabs={employeeMobileTabs()}>
      <div className="space-y-5">
        <CheckInCard
          user={user}
          today={today}
          todayLoading={todayLoading}
          busy={todayBusy}
          onCheckIn={handleCheckIn}
          onCheckOut={handleCheckOut}
        />

        {statsBlock}

        {/* On lg+ split into two columns; below lg keep stacked */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 space-y-5 min-w-0">
            {tasksCard}
            {heatmapCard}
          </div>
          <div className="lg:col-span-5 space-y-5 min-w-0">
            {recentCard}
            {updatesCard}
          </div>
        </div>
      </div>
    </MobileShell>
  );
};

export default EmployeeDashboard;

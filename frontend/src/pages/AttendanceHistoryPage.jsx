import React, { useContext, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import AppShell from "../components/layout/AppShell";
import MobileShell from "../components/layout/MobileShell";
import {
  ownerNavItems,
  managerNavItems,
  employeeMobileTabs,
} from "../components/layout/navItems";
import PageHeader from "../components/ui/PageHeader";
import Card, { CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import StatTile from "../components/ui/StatTile";
import Badge from "../components/ui/Badge";
import DataTable from "../components/ui/DataTable";
import Skeleton from "../components/ui/Skeleton";
import Icon from "../components/ui/Icon";
import { useToast } from "../components/ui/ToastProvider";
import AttendanceHeatmap from "../components/AttendanceHeatmap";
import {
  getMyHistory,
  getEmployeeHistory,
} from "../api/attendanceService";
import { formatDate, formatTime, formatHours } from "../lib/format";
import { ATTENDANCE_VARIANT } from "../lib/taskConstants";

const STATUS_VARIANT = {
  ...ATTENDANCE_VARIANT,
  Halfday: "warning",
  HalfDay: "warning",
};

const AttendanceHistoryPage = () => {
  const { employeeId } = useParams();
  const { user } = useContext(AuthContext);
  const toast = useToast();
  const isEmployee = user?.role === "Employee";
  const isOwner = user?.role === "Owner";
  const usingMobileShell = isEmployee || (!employeeId && isEmployee);

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const data =
          employeeId && !isEmployee
            ? await getEmployeeHistory(employeeId, 60)
            : await getMyHistory(60);
        if (alive) setRecords(Array.isArray(data) ? data : []);
      } catch (err) {
        const msg = err.response?.data?.error || "Failed to load attendance history.";
        if (alive) toast.error(msg);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [employeeId, isEmployee, toast]);

  const counts = useMemo(() => {
    const out = { Present: 0, Absent: 0, "Half-day": 0, Leave: 0 };
    for (const r of records) {
      const s = r.status || r.attendanceStatus;
      if (!s) continue;
      const norm =
        s === "Halfday" || s === "HalfDay" ? "Half-day" : s;
      if (out[norm] != null) out[norm] += 1;
    }
    return out;
  }, [records]);

  const sortedRows = useMemo(() => {
    const list = [...records];
    list.sort((a, b) => {
      const da = new Date(a.date || a.attendanceDate || 0).getTime();
      const db = new Date(b.date || b.attendanceDate || 0).getTime();
      return db - da;
    });
    return list;
  }, [records]);

  const columns = [
    {
      key: "date",
      header: "Date",
      render: (r) => formatDate(r.date || r.attendanceDate),
    },
    {
      key: "status",
      header: "Status",
      render: (r) => {
        const s = r.status || r.attendanceStatus || "—";
        const variant = STATUS_VARIANT[s] || "neutral";
        return <Badge variant={variant}>{s}</Badge>;
      },
    },
    {
      key: "in",
      header: "Check-in",
      render: (r) => formatTime(r.checkInTime || r.checkIn || r.checkedInAt),
    },
    {
      key: "out",
      header: "Check-out",
      render: (r) => formatTime(r.checkOutTime || r.checkOut || r.checkedOutAt),
    },
    {
      key: "hours",
      header: "Hours",
      align: "right",
      render: (r) =>
        formatHours(
          r.checkInTime || r.checkIn || r.checkedInAt,
          r.checkOutTime || r.checkOut || r.checkedOutAt
        ),
    },
  ];

  const stats = (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
      <StatTile
        label="Present"
        value={counts.Present}
        icon={<Icon name="check" className="h-5 w-5" />}
        tone="brand"
      />
      <StatTile
        label="Absent"
        value={counts.Absent}
        icon={<Icon name="alert" className="h-5 w-5" />}
        tone="danger"
      />
      <StatTile
        label="Half-day"
        value={counts["Half-day"]}
        icon={<Icon name="clock" className="h-5 w-5" />}
        tone="accent"
      />
      <StatTile
        label="Leave"
        value={counts.Leave}
        icon={<Icon name="info" className="h-5 w-5" />}
        tone="info"
      />
    </div>
  );

  const heatmap = (
    <Card className="mb-5">
      <CardHeader>
        <CardTitle>Last 60 days</CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-40 w-full" />
        ) : (
          <AttendanceHeatmap records={records} days={60} />
        )}
      </CardContent>
    </Card>
  );

  const table = (
    <Card>
      <CardHeader>
        <CardTitle>Daily records</CardTitle>
      </CardHeader>
      <DataTable
        columns={columns}
        rows={sortedRows}
        loading={loading}
        empty={{
          title: "No attendance records",
          description: "No records were found for this window.",
        }}
        getRowKey={(r, i) =>
          r.id || r._id || `${r.date || r.attendanceDate || ""}-${i}`
        }
      />
    </Card>
  );

  const subtitle = employeeId
    ? "60-day attendance summary."
    : "Your attendance over the last 60 days.";

  if (isEmployee) {
    return (
      <MobileShell tabs={employeeMobileTabs()}>
        <PageHeader compact title="Attendance" subtitle={subtitle} />
        {stats}
        {heatmap}
        {table}
      </MobileShell>
    );
  }

  const navItems = isOwner ? ownerNavItems() : managerNavItems();
  return (
    <AppShell navItems={navItems} pageTitle="Attendance">
      <PageHeader
        title={employeeId ? "Employee attendance" : "Attendance"}
        subtitle={subtitle}
      />
      {stats}
      {heatmap}
      {table}
    </AppShell>
  );
};

export default AttendanceHistoryPage;

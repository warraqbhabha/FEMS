import React, { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import AppShell from "../components/layout/AppShell";
import { ownerNavItems, managerNavItems } from "../components/layout/navItems";
import PageHeader from "../components/ui/PageHeader";
import Card, { CardContent } from "../components/ui/Card";
import Button from "../components/ui/Button";
import Badge from "../components/ui/Badge";
import Avatar from "../components/ui/Avatar";
import Input from "../components/ui/Input";
import Label from "../components/ui/Label";
import Select from "../components/ui/Select";
import DataTable from "../components/ui/DataTable";
import Icon from "../components/ui/Icon";
import { useToast } from "../components/ui/ToastProvider";
import { getEmployeesByLocation } from "../api/userService";
import { getSiteAttendance } from "../api/attendanceService";
import { formatTime, formatHours, toISODate } from "../lib/format";
import { ATTENDANCE_VARIANT } from "../lib/taskConstants";

const LOCATIONS = ["Dera Haqbahu", "Khuh Khan Muhammad"];

const AttendanceSitePage = () => {
  const { user } = useContext(AuthContext);
  const toast = useToast();
  const navigate = useNavigate();
  const isOwner = user?.role === "Owner";
  const navItems = isOwner ? ownerNavItems() : managerNavItems();

  const [date, setDate] = useState(toISODate(new Date()));
  const [location, setLocation] = useState(
    isOwner ? LOCATIONS[0] : user?.assignedLocation || ""
  );
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!location) return;
    setLoading(true);
    try {
      const [emps, recs] = await Promise.all([
        getEmployeesByLocation(location),
        getSiteAttendance({ location, date }),
      ]);
      setEmployees(Array.isArray(emps) ? emps : []);
      setRecords(Array.isArray(recs) ? recs : []);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to load attendance.");
      setEmployees([]);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, date]);

  const rows = useMemo(() => {
    const byEmp = new Map();
    for (const r of records) {
      const id = String(r.employeeId ?? r.employee?.id ?? r.userId ?? "");
      if (id) byEmp.set(id, r);
    }
    return employees.map((emp) => {
      const rec = byEmp.get(String(emp.id));
      return {
        id: emp.id,
        name: emp.name,
        status: rec?.status || "Not logged",
        checkIn: rec?.checkInTime || rec?.checkIn || null,
        checkOut: rec?.checkOutTime || rec?.checkOut || null,
      };
    });
  }, [employees, records]);

  const columns = [
    {
      key: "name",
      header: "Employee",
      render: (r) => (
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar name={r.name} size="sm" />
          <span className="font-medium text-ink truncate">{r.name || "—"}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (r) =>
        r.status === "Not logged" ? (
          <Badge variant="neutral">Not logged</Badge>
        ) : (
          <Badge variant={ATTENDANCE_VARIANT[r.status] || "neutral"}>
            {r.status}
          </Badge>
        ),
    },
    {
      key: "in",
      header: "Check-in",
      render: (r) => (
        <span className="tabular-nums">
          {r.checkIn ? formatTime(r.checkIn) : "—"}
        </span>
      ),
    },
    {
      key: "out",
      header: "Check-out",
      render: (r) => (
        <span className="tabular-nums">
          {r.checkOut ? formatTime(r.checkOut) : "—"}
        </span>
      ),
    },
    {
      key: "hours",
      header: "Hours",
      align: "right",
      render: (r) => (
        <span className="tabular-nums">{formatHours(r.checkIn, r.checkOut)}</span>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      render: (r) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => navigate(`/attendance/history/${r.id}`)}
        >
          View history
        </Button>
      ),
    },
  ];

  const pageActions = (
    <div className="flex flex-wrap items-center gap-2">
      {isOwner && (
        <div className="w-[180px]">
          <Select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            aria-label="Site"
          >
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </Select>
        </div>
      )}
      <Input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className="h-9 w-[160px]"
        aria-label="Date"
      />
      <Button
        variant="subtle"
        size="sm"
        onClick={load}
        leftIcon={<Icon name="refresh" className="h-4 w-4" />}
      >
        Refresh
      </Button>
    </div>
  );

  return (
    <AppShell
      navItems={navItems}
      pageTitle="Site Attendance"
      pageActions={pageActions}
    >
      <PageHeader
        title={isOwner ? `Site attendance · ${location}` : "Site attendance"}
        subtitle="Live view of who's on site for the chosen date."
      />

      {!location ? (
        <Card>
          <CardContent>
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label>Site</Label>
                <p className="text-sm text-ink-muted">
                  Pick a site to view attendance.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          loading={loading}
          empty={{
            title: "No employees assigned",
            description: "No workers are currently assigned to this site.",
          }}
          getRowKey={(r) => r.id}
        />
      )}
    </AppShell>
  );
};

export default AttendanceSitePage;

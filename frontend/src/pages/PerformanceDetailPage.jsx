import React, { useContext, useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";

import { AuthContext } from "../context/AuthContext";
import AppShell from "../components/layout/AppShell";
import { ownerNavItems, managerNavItems } from "../components/layout/navItems";
import PageHeader from "../components/ui/PageHeader";
import Card, { CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import Button from "../components/ui/Button";
import StatTile from "../components/ui/StatTile";
import Skeleton from "../components/ui/Skeleton";
import Icon from "../components/ui/Icon";
import { useToast } from "../components/ui/ToastProvider";
import AttendanceHeatmap from "../components/AttendanceHeatmap";
import { getEmployeePerformance } from "../api/reportService";
import { getEmployeeHistory } from "../api/attendanceService";
import { toISODate } from "../lib/format";

const PerformanceDetailPage = () => {
  const { employeeId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const toast = useToast();
  const isOwner = user?.role === "Owner";
  const navItems = isOwner ? ownerNavItems() : managerNavItems();

  const stateInfo = location.state || {};

  const [perf, setPerf] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const today = new Date();
        const start = new Date();
        start.setDate(today.getDate() - 60);
        const startDate = toISODate(start);
        const endDate = toISODate(today);
        const [perfData, histData] = await Promise.all([
          getEmployeePerformance(employeeId, startDate, endDate),
          getEmployeeHistory(employeeId, 60),
        ]);
        if (!alive) return;
        setPerf(perfData);
        setHistory(Array.isArray(histData) ? histData : []);
      } catch (err) {
        if (!alive) return;
        const status = err?.response?.status;
        const msg =
          status === 403
            ? "You don't have access to this employee."
            : err?.response?.data?.error || "Failed to load employee details.";
        toast.error(msg);
        navigate(-1);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [employeeId, toast, navigate]);

  const name = stateInfo.name || perf?.name || perf?.employeeName || "Employee";
  const role = stateInfo.role || perf?.role || "Employee";
  const empLocation = stateInfo.location || perf?.location || perf?.assignedLocation || "—";

  const attendancePct = perf?.attendancePercentage ?? perf?.attendance ?? 0;
  const completionPct = perf?.taskCompletionRate ?? perf?.completion ?? 0;

  return (
    <AppShell navItems={navItems} pageTitle={name}>
      <PageHeader
        title={name}
        subtitle={`${role} · ${empLocation}`}
        actions={
          <Button variant="outline" onClick={() => navigate("/performance")}>
            Back to leaderboard
          </Button>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <StatTile
            label="Attendance"
            value={`${Math.round(Number(attendancePct) || 0)}%`}
            icon={<Icon name="calendar" className="h-5 w-5" />}
            tone="brand"
          />
          <StatTile
            label="Task completion"
            value={`${Math.round(Number(completionPct) || 0)}%`}
            icon={<Icon name="check" className="h-5 w-5" />}
            tone="accent"
          />
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Last 60 days attendance</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-40 w-full" />
          ) : (
            <AttendanceHeatmap records={history} days={60} />
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
};

export default PerformanceDetailPage;

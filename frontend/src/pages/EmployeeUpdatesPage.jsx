import React, { useEffect, useState } from "react";
import MobileShell from "../components/layout/MobileShell";
import { employeeMobileTabs } from "../components/layout/navItems";
import PageHeader from "../components/ui/PageHeader";
import Card, { CardContent } from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import { useToast } from "../components/ui/ToastProvider";
import { getAnnouncements } from "../api/announcementService";
import AnnouncementCard from "../components/AnnouncementCard";

const EmployeeUpdatesPage = () => {
  const toast = useToast();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const data = await getAnnouncements();
        if (alive) setList(Array.isArray(data) ? data : []);
      } catch (err) {
        const msg = err.response?.data?.error || "Failed to load updates.";
        if (alive) toast.error(msg);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [toast]);

  return (
    <MobileShell tabs={employeeMobileTabs()}>
      <PageHeader compact title="Updates" subtitle="Latest news from your manager." />

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : list.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              title="No updates yet"
              description="When your manager posts something, it'll appear here."
            />
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {list.map((a, i) => (
            <Card key={a.id || a._id || i}>
              <CardContent>
                <AnnouncementCard announcement={a} />
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </MobileShell>
  );
};

export default EmployeeUpdatesPage;

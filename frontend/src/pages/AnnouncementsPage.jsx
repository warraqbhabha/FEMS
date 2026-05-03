import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import AppShell from "../components/layout/AppShell";
import { ownerNavItems, managerNavItems } from "../components/layout/navItems";
import PageHeader from "../components/ui/PageHeader";
import Card, { CardContent } from "../components/ui/Card";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Label from "../components/ui/Label";
import Input from "../components/ui/Input";
import Textarea from "../components/ui/Textarea";
import Select from "../components/ui/Select";
import EmptyState from "../components/ui/EmptyState";
import Skeleton from "../components/ui/Skeleton";
import Icon from "../components/ui/Icon";
import { useToast } from "../components/ui/ToastProvider";
import { getAnnouncements, postAnnouncement } from "../api/announcementService";
import AnnouncementCard from "../components/AnnouncementCard";

const LOCATIONS = ["Dera Haqbahu", "Khuh Khan Muhammad"];

const AnnouncementsPage = () => {
  const { user } = useContext(AuthContext);
  const toast = useToast();
  const isOwner = user?.role === "Owner";
  const navItems = isOwner ? ownerNavItems() : managerNavItems();

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  // form state
  const defaultScope = isOwner ? "All" : user?.assignedLocation || "";
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [scope, setScope] = useState(defaultScope);
  const [submitting, setSubmitting] = useState(false);

  const fetchList = async () => {
    setLoading(true);
    try {
      const data = await getAnnouncements();
      setList(Array.isArray(data) ? data : []);
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to load announcements.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setTitle("");
    setBody("");
    setScope(defaultScope);
  };

  const handleOpen = () => {
    resetForm();
    setOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim() || !scope) {
      toast.error("Please fill in all fields.");
      return;
    }
    setSubmitting(true);
    try {
      await postAnnouncement({ title: title.trim(), body: body.trim(), scope });
      toast.success("Announcement posted.");
      setOpen(false);
      resetForm();
      fetchList();
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to post announcement.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell
      navItems={navItems}
      pageTitle="Announcements"
      pageActions={
        <Button variant="primary" onClick={handleOpen} leftIcon={<Icon name="plus" className="h-4 w-4" />}>
          New announcement
        </Button>
      }
    >
      <PageHeader
        title="Announcements"
        subtitle="Share updates with your team across the farm."
      />

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : list.length === 0 ? (
        <Card>
          <CardContent>
            <EmptyState
              title="No announcements yet"
              description="When you post one, it will show up here for your team."
              action={
                <Button variant="primary" onClick={handleOpen}>
                  Post the first one
                </Button>
              }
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

      <Modal
        open={open}
        onClose={() => !submitting && setOpen(false)}
        title="New announcement"
        description="Share an update with employees at one or all sites."
        size="lg"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="announcement-form"
              variant="primary"
              loading={submitting}
            >
              Post
            </Button>
          </>
        }
      >
        <form id="announcement-form" onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="ann-title" required>
              Title
            </Label>
            <Input
              id="ann-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. New irrigation schedule"
              required
            />
          </div>
          <div>
            <Label htmlFor="ann-body" required>
              Body
            </Label>
            <Textarea
              id="ann-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={5}
              placeholder="What do you want your team to know?"
              required
            />
          </div>
          <div>
            <Label htmlFor="ann-scope" required>
              Scope
            </Label>
            <Select
              id="ann-scope"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              disabled={!isOwner}
            >
              {isOwner ? (
                <>
                  <option value="All">All sites</option>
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
        </form>
      </Modal>
    </AppShell>
  );
};

export default AnnouncementsPage;

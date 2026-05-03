import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
import Button from "../components/ui/Button";
import Label from "../components/ui/Label";
import Input from "../components/ui/Input";
import Avatar from "../components/ui/Avatar";
import Skeleton from "../components/ui/Skeleton";
import Icon from "../components/ui/Icon";
import { useToast } from "../components/ui/ToastProvider";
import { getMe, changePassword } from "../api/userService";

const SettingsPage = () => {
  const { user, logout } = useContext(AuthContext);
  const toast = useToast();
  const navigate = useNavigate();
  const isEmployee = user?.role === "Employee";
  const isOwner = user?.role === "Owner";

  const [profile, setProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoadingProfile(true);
      try {
        const data = await getMe();
        if (alive) setProfile(data);
      } catch (err) {
        // fall back to context user
        if (alive) setProfile(user);
        const msg = err.response?.data?.error;
        if (msg && alive) toast.error(msg);
      } finally {
        if (alive) setLoadingProfile(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [toast, user]);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword || !confirm) {
      toast.error("Please fill in all password fields.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirm) {
      toast.error("New passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await changePassword(currentPassword, newPassword);
      toast.success("Password updated.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirm("");
    } catch (err) {
      const msg = err.response?.data?.error || "Failed to change password.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout?.();
    navigate("/login", { replace: true });
  };

  const profileCard = (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
      </CardHeader>
      <CardContent>
        {loadingProfile ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-12 rounded-full" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ) : (
          <div className="flex items-start gap-4">
            <Avatar name={profile?.name} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-semibold text-ink leading-tight">
                {profile?.name || "—"}
              </p>
              <dl className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-ink-muted">Role</dt>
                  <dd className="text-ink">{profile?.role || "—"}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-ink-muted">Site</dt>
                  <dd className="text-ink">{profile?.assignedLocation || "—"}</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-wide text-ink-muted">Phone</dt>
                  <dd className="text-ink">{profile?.phoneNumber || "—"}</dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );

  const passwordCard = (
    <Card>
      <CardHeader>
        <CardTitle>Change password</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
          <div>
            <Label htmlFor="cur-pass" required>
              Current password
            </Label>
            <Input
              id="cur-pass"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <div>
            <Label htmlFor="new-pass" required>
              New password
            </Label>
            <Input
              id="new-pass"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              required
              helperText="At least 6 characters."
            />
          </div>
          <div>
            <Label htmlFor="conf-pass" required>
              Confirm new password
            </Label>
            <Input
              id="conf-pass"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>
          <div className="pt-2">
            <Button type="submit" variant="primary" loading={submitting}>
              Update password
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );

  const logoutCard = (
    <Card>
      <CardContent>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-display font-semibold text-ink">Sign out</p>
            <p className="text-sm text-ink-muted mt-0.5">
              You will need to sign in again to access FEMS.
            </p>
          </div>
          <Button
            variant="danger"
            leftIcon={<Icon name="logout" className="h-4 w-4" />}
            onClick={handleLogout}
          >
            Log out
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const desktopBody = (
    <>
      <PageHeader title="Settings" subtitle="Account, security, and session." />
      <div className="space-y-5">
        {profileCard}
        {passwordCard}
        {logoutCard}
      </div>
    </>
  );

  if (isEmployee) {
    return (
      <MobileShell tabs={employeeMobileTabs()}>
        <PageHeader compact title="Settings" subtitle="Account, security, and session." />
        <div className="space-y-5">
          {profileCard}
          {passwordCard}
          {logoutCard}
        </div>
      </MobileShell>
    );
  }
  const navItems = isOwner ? ownerNavItems() : managerNavItems();
  return (
    <AppShell navItems={navItems} pageTitle="Settings">
      {desktopBody}
    </AppShell>
  );
};

export default SettingsPage;

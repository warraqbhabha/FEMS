import React from "react";
import Icon from "../ui/Icon";

/**
 * Nav helpers for the AppShell sidebar (Owner/Manager) and the
 * MobileShell tab bar (Employee).
 *
 * Each item is { to, label, icon } where icon is a ready-rendered <Icon />.
 */

const ico = (name) => <Icon name={name} className="h-4 w-4" />;
const tabIco = (name) => <Icon name={name} className="h-5 w-5" />;

export function ownerNavItems() {
  return [
    { to: "/owner-dashboard", label: "Overview", icon: ico("home") },
    { to: "/tasks/site", label: "Tasks", icon: ico("check") },
    { to: "/attendance/site", label: "Site Attendance", icon: ico("calendar") },
    { to: "/announcements", label: "Announcements", icon: ico("bell") },
    { to: "/performance", label: "Performance", icon: ico("trophy") },
    { to: "/settings", label: "Settings", icon: ico("settings") },
  ];
}

export function managerNavItems() {
  return [
    { to: "/manager-dashboard", label: "Overview", icon: ico("home") },
    { to: "/tasks/site", label: "Tasks", icon: ico("check") },
    { to: "/attendance/site", label: "Site Attendance", icon: ico("calendar") },
    { to: "/announcements", label: "Announcements", icon: ico("bell") },
    { to: "/performance", label: "Performance", icon: ico("trophy") },
    { to: "/settings", label: "Settings", icon: ico("settings") },
  ];
}

export function employeeMobileTabs() {
  return [
    { to: "/employee-dashboard", label: "Today", icon: tabIco("home") },
    { to: "/attendance/history", label: "History", icon: tabIco("calendar") },
    { to: "/announcements/feed", label: "Updates", icon: tabIco("bell") },
    { to: "/settings", label: "Settings", icon: tabIco("settings") },
  ];
}

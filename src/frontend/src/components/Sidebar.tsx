import { cn } from "@/lib/utils";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Award,
  BarChart2,
  BookMarked,
  BookOpen,
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock,
  CreditCard,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Library,
  User,
  Users,
  Wallet,
} from "lucide-react";
import type { PortalRole } from "../types/index";

interface SidebarProps {
  role: PortalRole;
  collapsed: boolean;
  onToggle: () => void;
}

const studentLinks = [
  { label: "Dashboard", path: "/student/dashboard", icon: LayoutDashboard },
  { label: "My Profile", path: "/student/profile", icon: User },
  { label: "ID Card", path: "/student/id-card", icon: CreditCard },
  { label: "My Courses", path: "/student/courses", icon: BookOpen },
  { label: "Gradebook", path: "/student/gradebook", icon: BarChart2 },
  { label: "Attendance", path: "/student/attendance", icon: Calendar },
  { label: "Course Catalog", path: "/student/catalog", icon: Library },
  { label: "Fees & Payments", path: "/student/fees", icon: Wallet },
];

const adminLinks = [
  { label: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  {
    label: "Departments & Branches",
    path: "/admin/departments",
    icon: Building2,
  },
  { label: "Courses", path: "/admin/courses", icon: BookOpen },
  { label: "Timetable", path: "/admin/timetable", icon: Clock },
  { label: "Exam Schedules", path: "/admin/exams", icon: ClipboardList },
  {
    label: "Attendance Reports",
    path: "/admin/attendance-reports",
    icon: BarChart2,
  },
  { label: "Result Analysis", path: "/admin/results", icon: GraduationCap },
];

const facultyLinks = [
  { label: "Dashboard", path: "/faculty/dashboard", icon: LayoutDashboard },
  { label: "My Schedule", path: "/faculty/schedule", icon: Calendar },
  {
    label: "Attendance Register",
    path: "/faculty/attendance",
    icon: ClipboardList,
  },
  { label: "Marks Entry", path: "/faculty/marks", icon: FileText },
  { label: "Final Grades", path: "/faculty/grades", icon: Award },
  { label: "Student Roster", path: "/faculty/roster", icon: Users },
  { label: "Syllabus Tracker", path: "/faculty/syllabus", icon: BookMarked },
];

const linksMap: Record<PortalRole, typeof studentLinks> = {
  student: studentLinks,
  admin: adminLinks,
  faculty: facultyLinks,
  unassigned: [],
};

const roleAccentClass: Record<PortalRole, string> = {
  student: "text-primary",
  admin: "text-destructive",
  faculty: "text-accent",
  unassigned: "text-muted-foreground",
};

export function Sidebar({ role, collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const links = linksMap[role] ?? [];
  const accentClass = roleAccentClass[role];

  return (
    <aside
      className={cn(
        "relative flex h-full flex-col border-r border-sidebar-border bg-sidebar transition-all duration-300",
        collapsed ? "w-16" : "w-60",
      )}
      data-ocid="sidebar.panel"
    >
      {/* Logo */}
      <div
        className={cn(
          "flex h-14 items-center border-b border-sidebar-border px-4",
          collapsed && "justify-center",
        )}
      >
        {!collapsed && (
          <span className="font-display text-lg font-bold tracking-tight text-sidebar-foreground">
            Campus<span className={accentClass}>Core</span>
          </span>
        )}
        {collapsed && (
          <span className={cn("font-display text-lg font-bold", accentClass)}>
            C
          </span>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto py-3">
        {links.map(({ label, path, icon: Icon }) => {
          const isActive = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-smooth",
                collapsed && "justify-center px-0",
                isActive
                  ? "bg-sidebar-primary/10 text-sidebar-foreground border-r-2 border-sidebar-primary"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/10 hover:text-sidebar-foreground",
              )}
              data-ocid={`sidebar.${label.toLowerCase().replace(/[^a-z0-9]/g, "_")}.link`}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  isActive && "text-sidebar-primary",
                )}
              />
              {!collapsed && <span className="min-w-0 truncate">{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        type="button"
        onClick={onToggle}
        className="absolute -right-3 top-16 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-border bg-card shadow-sm hover:bg-muted transition-smooth"
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        data-ocid="sidebar.toggle"
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3 text-muted-foreground" />
        ) : (
          <ChevronLeft className="h-3 w-3 text-muted-foreground" />
        )}
      </button>
    </aside>
  );
}

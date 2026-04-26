import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { ChevronDown, LogOut, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useAuth } from "../hooks/useAuth";
import type { PortalRole } from "../types/index";

interface TopBarProps {
  role: PortalRole;
  userName?: string;
}

const roleLabelMap: Record<PortalRole, string> = {
  student: "Student",
  faculty: "Faculty",
  admin: "Administrator",
  unassigned: "Guest",
};

const roleBadgeClass: Record<PortalRole, string> = {
  student: "bg-primary/10 text-primary border-primary/20",
  faculty: "bg-accent/10 text-accent border-accent/20",
  admin: "bg-destructive/10 text-destructive border-destructive/20",
  unassigned: "bg-muted text-muted-foreground border-border",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function TopBar({ role, userName }: TopBarProps) {
  const { theme, setTheme } = useTheme();
  const { logout, principal } = useAuth();
  const displayName =
    userName ?? (principal ? `${principal.slice(0, 8)}...` : "User");
  const roleLabel = roleLabelMap[role];
  const badgeClass = roleBadgeClass[role];

  return (
    <header
      className="flex h-14 items-center justify-between border-b border-border bg-card px-4 shadow-sm"
      data-ocid="topbar.panel"
    >
      {/* Left: Page context slot */}
      <div className="flex-1" />

      {/* Right: controls */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
          data-ocid="topbar.theme_toggle"
          className="h-8 w-8"
        >
          {theme === "dark" ? (
            <Sun className="h-4 w-4 text-muted-foreground" />
          ) : (
            <Moon className="h-4 w-4 text-muted-foreground" />
          )}
        </Button>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "flex items-center gap-2 rounded-md px-2 py-1.5 text-sm",
                "hover:bg-muted transition-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              )}
              data-ocid="topbar.user_menu.open_modal_button"
            >
              <Avatar className="h-7 w-7">
                <AvatarFallback className="text-xs bg-primary/10 text-primary">
                  {getInitials(displayName)}
                </AvatarFallback>
              </Avatar>
              <div className="hidden flex-col items-start sm:flex">
                <span className="font-medium text-foreground leading-tight max-w-[120px] truncate">
                  {displayName}
                </span>
                <Badge
                  variant="outline"
                  className={cn(
                    "h-4 px-1 text-[10px] font-medium border",
                    badgeClass,
                  )}
                >
                  {roleLabel}
                </Badge>
              </div>
              <ChevronDown className="h-3 w-3 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-48"
            data-ocid="topbar.user_menu.dropdown_menu"
          >
            <div className="px-2 py-1.5">
              <p className="text-xs font-medium text-foreground truncate">
                {displayName}
              </p>
              <p className="text-xs text-muted-foreground">
                {roleLabel} Portal
              </p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={logout}
              className="text-destructive focus:text-destructive"
              data-ocid="topbar.logout_button"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

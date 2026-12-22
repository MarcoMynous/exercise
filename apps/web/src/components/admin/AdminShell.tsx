"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  CreditCard,
  Dumbbell,
  ExternalLink,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Settings,
  Users,
  Workflow,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import type { AdminUser } from "@/lib/admin-auth";

export interface GlobalSearchItem {
  id: string;
  label: string;
  sublabel: string;
  type: "Member" | "Program" | "Recipe";
  href: string;
}

interface AdminShellProps {
  admin: AdminUser;
  pendingCheckInsCount: number;
  searchItems: GlobalSearchItem[];
  children: React.ReactNode;
}

const NAV_GROUPS = [
  {
    label: "WORKSPACE",
    items: [
      { label: "Overview", href: "/admin", icon: LayoutDashboard },
      { label: "Members", href: "/admin/members", icon: Users },
      { label: "Payments", href: "/admin/payments", icon: CreditCard },
    ],
  },
  {
    label: "CONTENT & COACHING",
    items: [
      { label: "Training", href: "/admin/training", icon: Dumbbell },
      { label: "Cookbook", href: "/admin/cookbook", icon: BookOpen },
      { label: "Check-ins", href: "/admin/check-ins", icon: ClipboardCheck, hasBadge: true },
      { label: "Media Library", href: "/admin/media", icon: FolderOpen },
    ],
  },
  {
    label: "ENGAGEMENT",
    items: [
      { label: "Communications", href: "/admin/communications", icon: MessageSquare },
      { label: "Automations", href: "/admin/automations", icon: Workflow },
    ],
  },
  {
    label: "MANAGEMENT",
    items: [
      { label: "Reports", href: "/admin/reports", icon: BarChart3 },
      { label: "Activity", href: "/admin/activity", icon: Activity },
      { label: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
] as const;

function getBreadcrumb(pathname: string): string {
  if (pathname === "/admin") return "Overview";
  const parts = pathname.replace(/^\/admin\/?/, "").split("/");
  const section = parts[0] || "Overview";
  const label = section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, " ");
  return parts.length > 1 ? `${label} / Details` : label;
}

export function AdminShell({
  admin,
  pendingCheckInsCount,
  searchItems,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setQuickCreateOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredSearch = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return searchItems.slice(0, 8);
    return searchItems
      .filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.sublabel.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [searchItems, searchQuery]);

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/sign-in");
    router.refresh();
  };

  const renderSidebarContent = (isCompact: boolean) => (
    <div className="flex h-full flex-col justify-between">
      <div className="flex flex-col gap-5 overflow-y-auto px-3 py-4">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2">
          <Link href="/admin" className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-burgundy text-[13px] font-bold text-pure-white">
              DB
            </span>
            {!isCompact && (
              <div className="min-w-0">
                <p className="truncate font-serif text-[20px] font-semibold leading-none text-burgundy">
                  Dream Body.
                </p>
                <p className="mt-0.5 truncate text-[11px] font-medium text-muted-sage">
                  Admin workspace
                </p>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md text-muted-sage hover:bg-pure-white hover:text-deep-charcoal lg:inline-flex"
          >
            {isCompact ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav aria-label="Admin navigation" className="flex flex-col gap-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="flex flex-col gap-1">
              {!isCompact && (
                <p className="px-2.5 pb-1 text-[10.5px] font-semibold uppercase tracking-[1.4px] text-muted-sage">
                  {group.label}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                const showBadge =
                  "hasBadge" in item && item.hasBadge && pendingCheckInsCount > 0;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    title={isCompact ? item.label : undefined}
                    className={`flex min-h-[38px] items-center justify-between rounded-[9px] px-2.5 text-[13.5px] font-medium transition-colors ${
                      active
                        ? "bg-burgundy-tint font-semibold text-burgundy"
                        : "text-deep-charcoal/85 hover:bg-pure-white hover:text-deep-charcoal"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className="h-4 w-4 shrink-0" />
                      {!isCompact && <span className="truncate">{item.label}</span>}
                    </span>
                    {!isCompact && showBadge && (
                      <span className="rounded-full bg-burgundy px-2 py-0.5 text-[11px] font-semibold tabular-nums text-pure-white">
                        {pendingCheckInsCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Admin Identity */}
      <div className="border-t border-neutral-border p-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-pale-sage text-[12px] font-semibold text-dark-forest">
              AD
            </span>
            {!isCompact && (
              <div className="min-w-0">
                <p className="truncate text-[13px] font-semibold text-deep-charcoal">
                  {admin.name}
                </p>
                <p className="truncate text-[11px] text-muted-sage">
                  Business owner
                </p>
              </div>
            )}
          </div>
          {!isCompact && (
            <button
              type="button"
              onClick={handleSignOut}
              title="Sign out"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted-sage hover:bg-pure-white hover:text-burgundy"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh bg-pure-white font-sans text-deep-charcoal">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-neutral-border bg-soft-mist transition-all duration-200 lg:block ${
          collapsed ? "w-[72px]" : "w-[244px]"
        }`}
      >
        <div className="sticky top-0 h-dvh">
          {renderSidebarContent(collapsed)}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-deep-charcoal/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-[264px] border-r border-neutral-border bg-soft-mist shadow-xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-3.5 flex h-8 w-8 items-center justify-center rounded-lg text-muted-sage hover:bg-pure-white"
            >
              <X className="h-4 w-4" />
            </button>
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Minimal Top Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-neutral-border bg-pure-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-border text-deep-charcoal lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <p className="truncate text-[13.5px] font-semibold text-deep-charcoal">
              {getBreadcrumb(pathname)}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Global Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-[9px] border border-neutral-border bg-soft-mist/80 px-3 text-[13px] text-muted-sage transition-colors hover:bg-soft-mist hover:text-deep-charcoal"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Search workspace...</span>
              <kbd className="hidden rounded border border-neutral-border bg-pure-white px-1.5 py-0.5 text-[10.5px] font-semibold text-muted-sage md:inline">
                ⌘K
              </kbd>
            </button>

            {/* Quick Create Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setQuickCreateOpen((o) => !o)}
                className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[9px] bg-burgundy px-3.5 text-[13px] font-semibold text-pure-white transition-colors hover:bg-burgundy-hover"
              >
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Create</span>
              </button>

              {quickCreateOpen && (
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-neutral-border bg-pure-white py-1.5 shadow-lg">
                  {[
                    { label: "New recipe", href: "/admin/cookbook?new=1" },
                    { label: "New training program", href: "/admin/training?new=1" },
                    { label: "Add member", href: "/admin/members?new=1" },
                    { label: "Compose message", href: "/admin/communications" },
                    { label: "New automation rule", href: "/admin/automations?new=1" },
                  ].map((action) => (
                    <Link
                      key={action.label}
                      href={action.href}
                      onClick={() => setQuickCreateOpen(false)}
                      className="block px-4 py-2 text-[13px] font-medium text-deep-charcoal hover:bg-soft-mist"
                    >
                      {action.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Switch to Member App */}
            <Link
              href="/app"
              title="Open Member App"
              className="hidden h-9 items-center gap-1.5 rounded-[9px] border border-neutral-border px-3 text-[12.5px] font-medium text-muted-sage hover:bg-soft-mist hover:text-deep-charcoal md:inline-flex"
            >
              Member View
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-[1220px]">{children}</div>
        </main>
      </div>

      {/* Global Search Modal */}
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-deep-charcoal/40 p-4 pt-20 backdrop-blur-[2px]"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-neutral-border bg-pure-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-neutral-border px-4 py-3">
              <Search className="h-4 w-4 text-muted-sage" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search members, programs, or recipes..."
                className="flex-1 bg-transparent text-[14.5px] text-deep-charcoal placeholder:text-muted-sage focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-[12px] font-medium text-muted-sage hover:text-deep-charcoal"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto divide-y divide-neutral-border">
              {filteredSearch.length === 0 ? (
                <p className="px-4 py-8 text-center text-[13.5px] text-muted-sage">
                  No matching records found.
                </p>
              ) : (
                filteredSearch.map((item) => (
                  <Link
                    key={`${item.type}-${item.id}`}
                    href={item.href}
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                    }}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-soft-mist"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold text-deep-charcoal">
                        {item.label}
                      </p>
                      <p className="truncate text-[12px] text-muted-sage">
                        {item.sublabel}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-pale-sage px-2.5 py-0.5 text-[11px] font-semibold text-dark-forest">
                      {item.type}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

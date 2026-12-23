import type { Permission } from "@/server/admin/rbac";

export interface NavItem { href: string; label: string; permission?: Permission; superOnly?: boolean }
export interface NavGroup { heading: string; items: NavItem[] }

/** Sidebar structure. Items render only if the admin holds the permission. */
export const NAV: NavGroup[] = [
  { heading: "Overview", items: [
    { href: "/admin/dashboard", label: "Dashboard" },
  ]},
  { heading: "Content", items: [
    { href: "/admin/services", label: "Services", permission: "store.read" },
    { href: "/admin/packages", label: "Packages", permission: "store.read" },
  ]},
  { heading: "Commerce", items: [
    { href: "/admin/orders", label: "Orders", permission: "orders.read" },
    { href: "/admin/customers", label: "Customers", permission: "customers.read" },
  ]},
  { heading: "Engagement", items: [
    { href: "/admin/forms", label: "Submissions", permission: "forms.read" },
  ]},
  { heading: "System", items: [
    { href: "/admin/audit-logs", label: "Audit logs", permission: "audit.read" },
  ]},
];

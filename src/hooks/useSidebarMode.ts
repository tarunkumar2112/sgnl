export function useSidebarMode() {
  const saved = typeof window !== "undefined" ? localStorage.getItem("sidebar-mode") : null;
  if (saved === "prospects" || saved === "clients" || saved === "admin") return saved;
  return "prospects" as const;
}

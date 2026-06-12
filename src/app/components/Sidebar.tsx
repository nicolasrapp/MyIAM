import { User, UserType } from "../types";
import { ShieldCheck, LogOut, Users, Grid3X3, List, CheckSquare, Building2, ChevronRight } from "lucide-react";

interface SidebarProps {
  currentUser: User;
  activeSection: string;
  onSectionChange: (section: string) => void;
  onLogout: () => void;
}

const ROLE_COLORS: Record<UserType, string> = {
  "Super User": "#f59e0b",
  "APS": "#3b82f6",
  "CCCO": "#8b5cf6",
  "BO": "#10b981",
};

const ROLE_BG: Record<UserType, string> = {
  "Super User": "rgba(245,158,11,0.15)",
  "APS": "rgba(59,130,246,0.15)",
  "CCCO": "rgba(139,92,246,0.15)",
  "BO": "rgba(16,185,129,0.15)",
};

function getNavItems(type: UserType) {
  switch (type) {
    case "APS": return [{ id: "aps-entitlements", label: "Mes Entitlements", icon: List }];
    case "CCCO": return [{ id: "ccco-review", label: "Validation CCCO", icon: CheckSquare }];
    case "BO": return [
      { id: "bo-applications", label: "Applications", icon: Building2 },
      { id: "bo-entitlements", label: "Validation BO", icon: CheckSquare },
    ];
    case "Super User": return [
      { id: "su-users", label: "Utilisateurs", icon: Users },
      { id: "su-applications", label: "Applications", icon: Grid3X3 },
      { id: "su-entitlements", label: "Entitlements", icon: List },
    ];
  }
}

export function Sidebar({ currentUser, activeSection, onSectionChange, onLogout }: SidebarProps) {
  const navItems = getNavItems(currentUser.type);
  const roleColor = ROLE_COLORS[currentUser.type];
  const roleBg = ROLE_BG[currentUser.type];

  return (
    <aside className="flex flex-col h-full" style={{ width: 240, background: "#0f172a", borderRight: "1px solid rgba(255,255,255,0.06)" }}>
      {/* Brand */}
      <div className="px-5 py-5 flex items-center gap-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "linear-gradient(135deg, #1e3a5f, #0f4c75)" }}>
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        <div>
          <p style={{ color: "#f8fafc", fontSize: "0.9375rem", fontWeight: 700, lineHeight: 1.2 }}>MyIAM</p>
          <p style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.6875rem", lineHeight: 1.2 }}>Revue Entitlements</p>
        </div>
      </div>

      {/* User info */}
      <div className="px-4 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="rounded-xl px-3 py-3" style={{ backgroundColor: "rgba(255,255,255,0.04)" }}>
          <p style={{ color: "#f8fafc", fontSize: "0.875rem", fontWeight: 600, lineHeight: 1.3 }}>{currentUser.nom}</p>
          <span className="inline-flex items-center mt-1.5 rounded-md px-2 py-0.5" style={{ backgroundColor: roleBg, color: roleColor, fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.04em" }}>
            {currentUser.type}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p style={{ color: "rgba(255,255,255,0.3)", fontSize: "0.6875rem", fontWeight: 700, letterSpacing: "0.08em", paddingLeft: 8, marginBottom: 8, textTransform: "uppercase" }}>Navigation</p>
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all"
              style={{
                backgroundColor: isActive ? roleColor + "22" : "transparent",
                color: isActive ? roleColor : "rgba(255,255,255,0.55)",
                borderLeft: isActive ? `3px solid ${roleColor}` : "3px solid transparent",
                fontSize: "0.875rem",
                fontWeight: isActive ? 600 : 400,
                textAlign: "left",
              }}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">{item.label}</span>
              {isActive && <ChevronRight className="w-3.5 h-3.5" />}
            </button>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="px-3 pb-5" style={{ borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: 12 }}>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all"
          style={{ color: "rgba(255,255,255,0.4)", fontSize: "0.875rem", textAlign: "left" }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = "rgba(239,68,68,0.1)"; (e.currentTarget as HTMLElement).style.color = "#f87171"; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; (e.currentTarget as HTMLElement).style.color = "rgba(255,255,255,0.4)"; }}
        >
          <LogOut className="w-4 h-4" />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}

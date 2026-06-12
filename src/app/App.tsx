/* MARKER-MAKE-KIT-INVOKED */
import { useState } from "react";
import { User, Application, Entitlement } from "./types";
import { USERS, APPLICATIONS, ENTITLEMENTS } from "./data/mockData";
import { Login } from "./components/Login";
import { Sidebar } from "./components/Sidebar";
import { APSView } from "./components/APSView";
import { CCCOView } from "./components/CCCOView";
import { BOView } from "./components/BOView";
import { SuperUserView } from "./components/SuperUserView";

function getDefaultSection(type: User["type"]): string {
  switch (type) {
    case "APS": return "aps-entitlements";
    case "CCCO": return "ccco-review";
    case "BO": return "bo-applications";
    case "Super User": return "su-users";
  }
}

export default function App() {
  const [users, setUsers] = useState<User[]>(USERS);
  const [applications, setApplications] = useState<Application[]>(APPLICATIONS);
  const [entitlements, setEntitlements] = useState<Entitlement[]>(ENTITLEMENTS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeSection, setActiveSection] = useState("");

  function handleLogin(user: User) {
    setCurrentUser(user);
    setActiveSection(getDefaultSection(user.type));
  }

  function handleLogout() {
    setCurrentUser(null);
    setActiveSection("");
  }

  function handleChangePassword(userId: string, newPassword: string) {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, password: newPassword } : u));
  }

  if (!currentUser) {
    return (
      <Login
        users={users}
        onLogin={handleLogin}
        onChangePassword={handleChangePassword}
      />
    );
  }

  function renderContent() {
    if (!currentUser) return null;
    switch (currentUser.type) {
      case "APS":
        return (
          <APSView
            currentUser={currentUser}
            applications={applications}
            entitlements={entitlements}
            onUpdateEntitlements={setEntitlements}
          />
        );
      case "CCCO":
        return (
          <CCCOView
            currentUser={currentUser}
            applications={applications}
            entitlements={entitlements}
            onUpdateEntitlements={setEntitlements}
          />
        );
      case "BO":
        return (
          <BOView
            currentUser={currentUser}
            activeSection={activeSection}
            applications={applications}
            entitlements={entitlements}
            onUpdateApplications={setApplications}
            onUpdateEntitlements={setEntitlements}
          />
        );
      case "Super User":
        return (
          <SuperUserView
            activeSection={activeSection}
            users={users}
            applications={applications}
            entitlements={entitlements}
            onUpdateUsers={setUsers}
            onUpdateApplications={setApplications}
            onUpdateEntitlements={setEntitlements}
          />
        );
    }
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <Sidebar
        currentUser={currentUser}
        activeSection={activeSection}
        onSectionChange={setActiveSection}
        onLogout={handleLogout}
      />
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-3.5 flex-shrink-0" style={{ backgroundColor: "white", borderBottom: "1px solid #e2e8f0", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <div className="flex items-center gap-2">
            <span style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: 500 }}>MyIAM</span>
            <span style={{ color: "#cbd5e1" }}>/</span>
            <span style={{ fontSize: "0.75rem", color: "#374151", fontWeight: 600 }}>
              {activeSection === "aps-entitlements" && "Mes Entitlements"}
              {activeSection === "ccco-review" && "Validation CCCO"}
              {activeSection === "bo-applications" && "Applications"}
              {activeSection === "bo-entitlements" && "Validation BO"}
              {activeSection === "su-users" && "Utilisateurs"}
              {activeSection === "su-applications" && "Applications"}
              {activeSection === "su-entitlements" && "Entitlements"}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {[
              { label: "APS", count: entitlements.filter(e => e.apsDone === "Yes").length, total: entitlements.length, color: "#3b82f6" },
              { label: "CCCO", count: entitlements.filter(e => e.checkCCCO === "OK").length, total: entitlements.filter(e => e.apsDone === "Yes").length, color: "#8b5cf6" },
              { label: "BO", count: entitlements.filter(e => e.boValidation === "OK").length, total: entitlements.filter(e => e.checkCCCO === "OK").length, color: "#10b981" },
            ].map((step, i) => (
              <div key={step.label} className="flex items-center gap-1.5">
                {i > 0 && <span style={{ color: "#cbd5e1", fontSize: "0.75rem" }}>→</span>}
                <div className="flex items-center gap-1.5 rounded-full px-2.5 py-1" style={{ backgroundColor: step.color + "14", border: `1px solid ${step.color}33` }}>
                  <span style={{ fontSize: "0.6875rem", fontWeight: 700, color: step.color }}>{step.label}</span>
                  <span style={{ fontSize: "0.6875rem", color: step.color, fontWeight: 600 }}>{step.count}/{step.total}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

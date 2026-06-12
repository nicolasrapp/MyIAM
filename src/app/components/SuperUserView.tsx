import { useState, useMemo } from "react";
import { Application, Entitlement, User } from "../types";
import { StatusBadge } from "./StatusBadge";
import { Filter, ChevronUp, ChevronDown, Download, Plus, Trash2, Edit3, Check, X, Users, Grid3X3, List } from "lucide-react";

interface SuperUserViewProps {
  activeSection: string;
  users: User[];
  applications: Application[];
  entitlements: Entitlement[];
  onUpdateUsers: (u: User[]) => void;
  onUpdateApplications: (a: Application[]) => void;
  onUpdateEntitlements: (e: Entitlement[]) => void;
}

function exportToCSV(data: Record<string, string | null>[], filename: string) {
  if (!data.length) return;
  const keys = Object.keys(data[0]);
  const csvContent = [keys.join(","), ...data.map(row => keys.map(k => `"${(row[k] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
}

export function SuperUserView({ activeSection, users, applications, entitlements, onUpdateUsers, onUpdateApplications, onUpdateEntitlements }: SuperUserViewProps) {
  const [userFilter, setUserFilter] = useState("");
  const [appFilter, setAppFilter] = useState("");
  const [entFilter, setEntFilter] = useState("");
  const [sort, setSort] = useState<{ field: string; dir: "asc" | "desc" }>({ field: "id", dir: "asc" });
  const [editingUser, setEditingUser] = useState<string | null>(null);
  const [editingApp, setEditingApp] = useState<string | null>(null);
  const [editingEnt, setEditingEnt] = useState<string | null>(null);
  const [userDraft, setUserDraft] = useState<Partial<User>>({});
  const [appDraft, setAppDraft] = useState<Partial<Application>>({});
  const [entDraft, setEntDraft] = useState<Partial<Entitlement>>({});
  const [newUser, setNewUser] = useState(false);
  const [newUserData, setNewUserData] = useState<Partial<User>>({ type: "APS" });

  function toggleSort(field: string) {
    setSort(s => s.field === field ? { field, dir: s.dir === "asc" ? "desc" : "asc" } : { field, dir: "asc" });
  }

  const SortIcon = ({ field }: { field: string }) => (
    <span className="ml-1 inline-flex" style={{ opacity: sort.field === field ? 1 : 0.3 }}>
      {sort.field === field && sort.dir === "asc" ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
    </span>
  );

  // --- Users ---
  const filteredUsers = useMemo(() => {
    return users.filter(u => !userFilter || u.nom.toLowerCase().includes(userFilter.toLowerCase()) || u.type.toLowerCase().includes(userFilter.toLowerCase()));
  }, [users, userFilter]);

  function saveUser(u: User) {
    onUpdateUsers(users.map(x => x.id === u.id ? { ...x, ...userDraft } : x));
    setEditingUser(null); setUserDraft({});
  }

  function deleteUser(id: string) {
    onUpdateUsers(users.filter(u => u.id !== id));
  }

  function addUser() {
    if (!newUserData.nom || !newUserData.password) return;
    const newU: User = { id: `u${Date.now()}`, nom: newUserData.nom!, type: newUserData.type as any ?? "APS", password: newUserData.password! };
    onUpdateUsers([...users, newU]);
    setNewUser(false); setNewUserData({ type: "APS" });
  }

  // --- Applications ---
  const filteredApps = useMemo(() => {
    return applications.filter(a => !appFilter || a.applicationUID.toLowerCase().includes(appFilter.toLowerCase()) || a.applicationName.toLowerCase().includes(appFilter.toLowerCase()));
  }, [applications, appFilter]);

  function saveApp(a: Application) {
    onUpdateApplications(applications.map(x => x.applicationUID === a.applicationUID ? { ...x, ...appDraft } : x));
    setEditingApp(null); setAppDraft({});
  }

  // --- Entitlements ---
  const filteredEnts = useMemo(() => {
    return entitlements.filter(e => !entFilter || e.applicationUID.toLowerCase().includes(entFilter.toLowerCase()) || e.entitlementName.toLowerCase().includes(entFilter.toLowerCase()));
  }, [entitlements, entFilter]);

  function saveEnt(e: Entitlement) {
    onUpdateEntitlements(entitlements.map(x => x.entitlementUID === e.entitlementUID ? { ...x, ...entDraft } : x));
    setEditingEnt(null); setEntDraft({});
  }

  function doExport() {
    const rows = entitlements.map(e => {
      const app = applications.find(a => a.applicationUID === e.applicationUID);
      return {
        "Application UID": e.applicationUID,
        "Application Name": app?.applicationName ?? "",
        "APS Name": app?.apsName ?? "",
        "BO Name": app?.boName ?? "",
        "Entitlement UID": e.entitlementUID,
        "Entitlement Name": e.entitlementName,
        "Current Definition": e.currentEntitlementDefinition,
        "Target Definition": e.targetEntitlementDefinition,
        "APS Done": e.apsDone ?? "",
        "Check CCCO": e.checkCCCO ?? "",
        "BO Validation": e.boValidation ?? "",
      };
    });
    exportToCSV(rows, "MyIAM_Export.csv");
  }

  const thStyle = { padding: "10px 14px", textAlign: "left" as const, fontSize: "0.75rem", fontWeight: 700, color: "#64748b", letterSpacing: "0.04em", textTransform: "uppercase" as const, whiteSpace: "nowrap" as const, cursor: "pointer" };
  const tdStyle = { padding: "9px 14px", fontSize: "0.8125rem", color: "#374151" };

  if (activeSection === "su-users") {
    return (
      <div className="flex-1 overflow-auto p-6" style={{ background: "#f8fafc" }}>
        <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 style={{ color: "#0f172a", fontSize: "1.375rem", fontWeight: 700 }}>Gestion des Utilisateurs</h2>
            <p style={{ color: "#64748b", fontSize: "0.875rem", marginTop: 2 }}>{users.length} utilisateurs</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setNewUser(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg text-white" style={{ backgroundColor: "#f59e0b", fontSize: "0.875rem", fontWeight: 600 }}>
              <Plus className="w-4 h-4" />Ajouter
            </button>
          </div>
        </div>
        <div className="flex gap-3 mb-4 p-4 rounded-xl" style={{ backgroundColor: "white", border: "1px solid #e2e8f0" }}>
          <Filter className="w-4 h-4 mt-2.5 text-gray-400" />
          <input value={userFilter} onChange={e => setUserFilter(e.target.value)} placeholder="Filtrer par nom ou type..." className="px-3 py-2 rounded-lg border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.875rem", minWidth: 240 }} />
        </div>
        {newUser && (
          <div className="mb-4 p-4 rounded-xl flex flex-wrap gap-3 items-end" style={{ backgroundColor: "#fffbeb", border: "1px solid #fde68a" }}>
            <div><label style={{ fontSize: "0.75rem", fontWeight: 600, color: "#92400e" }}>Nom</label>
              <input value={newUserData.nom ?? ""} onChange={e => setNewUserData(d => ({ ...d, nom: e.target.value }))} className="block mt-1 px-3 py-1.5 rounded-lg border outline-none" style={{ borderColor: "#fde68a", fontSize: "0.875rem" }} /></div>
            <div><label style={{ fontSize: "0.75rem", fontWeight: 600, color: "#92400e" }}>Type</label>
              <select value={newUserData.type ?? "APS"} onChange={e => setNewUserData(d => ({ ...d, type: e.target.value as any }))} className="block mt-1 px-3 py-1.5 rounded-lg border outline-none" style={{ borderColor: "#fde68a", fontSize: "0.875rem" }}>
                {["APS", "CCCO", "BO", "Super User"].map(t => <option key={t}>{t}</option>)}
              </select></div>
            <div><label style={{ fontSize: "0.75rem", fontWeight: 600, color: "#92400e" }}>Password</label>
              <input value={newUserData.password ?? ""} onChange={e => setNewUserData(d => ({ ...d, password: e.target.value }))} className="block mt-1 px-3 py-1.5 rounded-lg border outline-none" style={{ borderColor: "#fde68a", fontSize: "0.875rem" }} /></div>
            <button onClick={addUser} className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-white" style={{ backgroundColor: "#d97706", fontSize: "0.875rem", fontWeight: 600 }}><Check className="w-4 h-4" />Créer</button>
            <button onClick={() => setNewUser(false)} className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg" style={{ backgroundColor: "#f3f4f6", color: "#374151", fontSize: "0.875rem" }}><X className="w-4 h-4" />Annuler</button>
          </div>
        )}
        <div className="rounded-xl overflow-hidden" style={{ backgroundColor: "white", border: "1px solid #e2e8f0" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              {["Nom", "Type", "Password", "Actions"].map(h => <th key={h} style={thStyle}>{h}</th>)}
            </tr></thead>
            <tbody>
              {filteredUsers.map((u, idx) => (
                <tr key={u.id} style={{ borderBottom: idx < filteredUsers.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                  <td style={tdStyle}>{editingUser === u.id ? <input value={userDraft.nom ?? u.nom} onChange={e => setUserDraft(d => ({ ...d, nom: e.target.value }))} className="px-2 py-1 rounded border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.8125rem" }} /> : u.nom}</td>
                  <td style={tdStyle}>{editingUser === u.id ? <select value={userDraft.type ?? u.type} onChange={e => setUserDraft(d => ({ ...d, type: e.target.value as any }))} className="px-2 py-1 rounded border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.8125rem" }}>
                    {["APS", "CCCO", "BO", "Super User"].map(t => <option key={t}>{t}</option>)}
                  </select> : <span className="rounded px-2 py-0.5" style={{ backgroundColor: "#fef3c7", color: "#b45309", fontSize: "0.75rem", fontWeight: 600 }}>{u.type}</span>}</td>
                  <td style={tdStyle}>{editingUser === u.id ? <input value={userDraft.password ?? u.password} onChange={e => setUserDraft(d => ({ ...d, password: e.target.value }))} className="px-2 py-1 rounded border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.8125rem" }} /> : "••••••"}</td>
                  <td style={tdStyle}>
                    <div className="flex gap-2">
                      {editingUser === u.id ? <>
                        <button onClick={() => saveUser(u)} className="p-1.5 rounded-lg" style={{ backgroundColor: "#f0fdf4", color: "#15803d" }}><Check className="w-3.5 h-3.5" /></button>
                        <button onClick={() => { setEditingUser(null); setUserDraft({}); }} className="p-1.5 rounded-lg" style={{ backgroundColor: "#f9fafb", color: "#6b7280" }}><X className="w-3.5 h-3.5" /></button>
                      </> : <>
                        <button onClick={() => { setEditingUser(u.id); setUserDraft({}); }} className="p-1.5 rounded-lg" style={{ backgroundColor: "#fef3c7", color: "#b45309" }}><Edit3 className="w-3.5 h-3.5" /></button>
                        <button onClick={() => deleteUser(u.id)} className="p-1.5 rounded-lg" style={{ backgroundColor: "#fef2f2", color: "#dc2626" }}><Trash2 className="w-3.5 h-3.5" /></button>
                      </>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeSection === "su-applications") {
    return (
      <div className="flex-1 overflow-auto p-6" style={{ background: "#f8fafc" }}>
        <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 style={{ color: "#0f172a", fontSize: "1.375rem", fontWeight: 700 }}>Gestion des Applications</h2>
            <p style={{ color: "#64748b", fontSize: "0.875rem", marginTop: 2 }}>{applications.length} applications</p>
          </div>
          <button onClick={doExport} className="flex items-center gap-2 px-4 py-2 rounded-lg text-white" style={{ backgroundColor: "#0f172a", fontSize: "0.875rem", fontWeight: 600 }}>
            <Download className="w-4 h-4" />Export CSV
          </button>
        </div>
        <div className="flex gap-3 mb-4 p-4 rounded-xl" style={{ backgroundColor: "white", border: "1px solid #e2e8f0" }}>
          <Filter className="w-4 h-4 mt-2.5 text-gray-400" />
          <input value={appFilter} onChange={e => setAppFilter(e.target.value)} placeholder="Filtrer..." className="px-3 py-2 rounded-lg border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.875rem", minWidth: 240 }} />
        </div>
        <div className="rounded-xl overflow-hidden" style={{ backgroundColor: "white", border: "1px solid #e2e8f0" }}>
          <div className="overflow-x-auto">
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                {["UID", "Nom App", "APS", "BO", "BO Validation", "Nom suggéré", "Actions"].map(h => <th key={h} style={thStyle}>{h}</th>)}
              </tr></thead>
              <tbody>
                {filteredApps.map((a, idx) => (
                  <tr key={a.applicationUID} style={{ borderBottom: idx < filteredApps.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                    <td style={tdStyle}><span className="rounded px-2 py-0.5" style={{ backgroundColor: "#fef3c7", color: "#b45309", fontSize: "0.75rem", fontWeight: 700 }}>{a.applicationUID}</span></td>
                    <td style={tdStyle}>{a.applicationName}</td>
                    <td style={tdStyle}>{editingApp === a.applicationUID ? <input value={appDraft.apsName ?? a.apsName} onChange={e => setAppDraft(d => ({ ...d, apsName: e.target.value }))} className="px-2 py-1 rounded border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.8125rem", width: 130 }} /> : a.apsName}</td>
                    <td style={tdStyle}>{editingApp === a.applicationUID ? <input value={appDraft.boName ?? a.boName} onChange={e => setAppDraft(d => ({ ...d, boName: e.target.value }))} className="px-2 py-1 rounded border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.8125rem", width: 130 }} /> : a.boName}</td>
                    <td style={tdStyle}>{editingApp === a.applicationUID ? <select value={appDraft.boNameValidation ?? a.boNameValidation ?? ""} onChange={e => setAppDraft(d => ({ ...d, boNameValidation: (e.target.value || null) as any }))} className="px-2 py-1 rounded border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.8125rem" }}>
                      <option value="">—</option><option>Yes</option><option>No</option>
                    </select> : <StatusBadge value={a.boNameValidation} />}</td>
                    <td style={tdStyle}>{editingApp === a.applicationUID ? <input value={appDraft.boSuggestedName ?? a.boSuggestedName} onChange={e => setAppDraft(d => ({ ...d, boSuggestedName: e.target.value }))} className="px-2 py-1 rounded border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.8125rem", width: 160 }} /> : (a.boSuggestedName || <span style={{ color: "#cbd5e1" }}>—</span>)}</td>
                    <td style={tdStyle}>
                      {editingApp === a.applicationUID ? <div className="flex gap-2">
                        <button onClick={() => saveApp(a)} className="p-1.5 rounded-lg" style={{ backgroundColor: "#f0fdf4", color: "#15803d" }}><Check className="w-3.5 h-3.5" /></button>
                        <button onClick={() => { setEditingApp(null); setAppDraft({}); }} className="p-1.5 rounded-lg" style={{ backgroundColor: "#f9fafb", color: "#6b7280" }}><X className="w-3.5 h-3.5" /></button>
                      </div> : <button onClick={() => { setEditingApp(a.applicationUID); setAppDraft({}); }} className="p-1.5 rounded-lg" style={{ backgroundColor: "#fef3c7", color: "#b45309" }}><Edit3 className="w-3.5 h-3.5" /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // su-entitlements
  return (
    <div className="flex-1 overflow-auto p-6" style={{ background: "#f8fafc" }}>
      <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 style={{ color: "#0f172a", fontSize: "1.375rem", fontWeight: 700 }}>Gestion des Entitlements</h2>
          <p style={{ color: "#64748b", fontSize: "0.875rem", marginTop: 2 }}>{entitlements.length} entitlements</p>
        </div>
        <button onClick={doExport} className="flex items-center gap-2 px-4 py-2 rounded-lg text-white" style={{ backgroundColor: "#0f172a", fontSize: "0.875rem", fontWeight: 600 }}>
          <Download className="w-4 h-4" />Export CSV
        </button>
      </div>
      <div className="flex gap-3 mb-4 p-4 rounded-xl" style={{ backgroundColor: "white", border: "1px solid #e2e8f0" }}>
        <Filter className="w-4 h-4 mt-2.5 text-gray-400" />
        <input value={entFilter} onChange={e => setEntFilter(e.target.value)} placeholder="Filtrer par App UID ou Entitlement..." className="px-3 py-2 rounded-lg border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.875rem", minWidth: 260 }} />
      </div>
      <div className="rounded-xl overflow-hidden" style={{ backgroundColor: "white", border: "1px solid #e2e8f0" }}>
        <div className="overflow-x-auto">
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead><tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              {["App UID", "Entitlement UID", "Entitlement Name", "Définition actuelle", "Définition cible", "APS Done", "Check CCCO", "BO Validation", "Actions"].map(h => <th key={h} style={thStyle}>{h}</th>)}
            </tr></thead>
            <tbody>
              {filteredEnts.map((e, idx) => (
                <tr key={e.entitlementUID} style={{ borderBottom: idx < filteredEnts.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                  <td style={tdStyle}><span className="rounded px-2 py-0.5" style={{ backgroundColor: "#fef3c7", color: "#b45309", fontSize: "0.75rem", fontWeight: 700 }}>{e.applicationUID}</span></td>
                  <td style={{ ...tdStyle, fontFamily: "monospace", fontSize: "0.75rem", color: "#64748b" }}>{e.entitlementUID}</td>
                  <td style={{ ...tdStyle, fontFamily: "monospace" }}>{e.entitlementName}</td>
                  <td style={tdStyle}><p style={{ maxWidth: 160, fontSize: "0.75rem", color: "#64748b", lineHeight: 1.4 }}>{e.currentEntitlementDefinition}</p></td>
                  <td style={tdStyle}>{editingEnt === e.entitlementUID ? <textarea value={entDraft.targetEntitlementDefinition ?? e.targetEntitlementDefinition} onChange={ev => setEntDraft(d => ({ ...d, targetEntitlementDefinition: ev.target.value }))} rows={2} className="px-2 py-1 rounded border outline-none resize-none" style={{ borderColor: "#e2e8f0", fontSize: "0.75rem", width: 200 }} /> : <p style={{ maxWidth: 200, fontSize: "0.75rem", color: "#374151", lineHeight: 1.4 }}>{e.targetEntitlementDefinition || <span style={{ color: "#cbd5e1" }}>—</span>}</p>}</td>
                  <td style={tdStyle}>{editingEnt === e.entitlementUID ? <select value={entDraft.apsDone ?? e.apsDone ?? ""} onChange={ev => setEntDraft(d => ({ ...d, apsDone: (ev.target.value || null) as any }))} className="px-2 py-1 rounded border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.75rem" }}><option value="">—</option><option>Yes</option></select> : <StatusBadge value={e.apsDone} />}</td>
                  <td style={tdStyle}>{editingEnt === e.entitlementUID ? <select value={entDraft.checkCCCO ?? e.checkCCCO ?? ""} onChange={ev => setEntDraft(d => ({ ...d, checkCCCO: (ev.target.value || null) as any }))} className="px-2 py-1 rounded border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.75rem" }}><option value="">—</option><option>OK</option><option>KO</option></select> : <StatusBadge value={e.checkCCCO} />}</td>
                  <td style={tdStyle}>{editingEnt === e.entitlementUID ? <select value={entDraft.boValidation ?? e.boValidation ?? ""} onChange={ev => setEntDraft(d => ({ ...d, boValidation: (ev.target.value || null) as any }))} className="px-2 py-1 rounded border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.75rem" }}><option value="">—</option><option>OK</option><option>KO</option></select> : <StatusBadge value={e.boValidation} />}</td>
                  <td style={tdStyle}>
                    {editingEnt === e.entitlementUID ? <div className="flex gap-2">
                      <button onClick={() => saveEnt(e)} className="p-1.5 rounded-lg" style={{ backgroundColor: "#f0fdf4", color: "#15803d" }}><Check className="w-3.5 h-3.5" /></button>
                      <button onClick={() => { setEditingEnt(null); setEntDraft({}); }} className="p-1.5 rounded-lg" style={{ backgroundColor: "#f9fafb", color: "#6b7280" }}><X className="w-3.5 h-3.5" /></button>
                    </div> : <button onClick={() => { setEditingEnt(e.entitlementUID); setEntDraft({}); }} className="p-1.5 rounded-lg" style={{ backgroundColor: "#fef3c7", color: "#b45309" }}><Edit3 className="w-3.5 h-3.5" /></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

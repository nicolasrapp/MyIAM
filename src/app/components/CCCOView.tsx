import { useState, useMemo } from "react";
import { Application, Entitlement, User } from "../types";
import { StatusBadge } from "./StatusBadge";
import { Save, Filter, ChevronUp, ChevronDown, CheckCircle, XCircle } from "lucide-react";

interface CCCOViewProps {
  currentUser: User;
  applications: Application[];
  entitlements: Entitlement[];
  onUpdateEntitlements: (updated: Entitlement[]) => void;
}

type SortField = "applicationUID" | "applicationName";

export function CCCOView({ applications, entitlements, onUpdateEntitlements }: CCCOViewProps) {
  const pending = entitlements.filter(e => e.apsDone === "Yes");
  const [drafts, setDrafts] = useState<Record<string, "OK" | "KO" | null>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [filterUID, setFilterUID] = useState("");
  const [sort, setSort] = useState<{ field: SortField; dir: "asc" | "desc" }>({ field: "applicationUID", dir: "asc" });

  function getVal(e: Entitlement): "OK" | "KO" | null {
    return drafts[e.entitlementUID] !== undefined ? drafts[e.entitlementUID] : e.checkCCCO;
  }

  function setVal(uid: string, val: "OK" | "KO") {
    setDrafts(d => ({ ...d, [uid]: val }));
  }

  function handleSave(e: Entitlement) {
    const val = getVal(e);
    const updated = entitlements.map(ent => {
      if (ent.entitlementUID !== e.entitlementUID) return ent;
      return {
        ...ent,
        checkCCCO: val,
        apsDone: val === "KO" ? null : ent.apsDone,
      };
    });
    onUpdateEntitlements(updated);
    setSaved(s => ({ ...s, [e.entitlementUID]: true }));
    setDrafts(d => { const nd = { ...d }; delete nd[e.entitlementUID]; return nd; });
    setTimeout(() => setSaved(s => ({ ...s, [e.entitlementUID]: false })), 1500);
  }

  function toggleSort(field: SortField) {
    setSort(s => s.field === field ? { field, dir: s.dir === "asc" ? "desc" : "asc" } : { field, dir: "asc" });
  }

  const filtered = useMemo(() => {
    let rows = pending.filter(e => {
      const app = applications.find(a => a.applicationUID === e.applicationUID);
      if (filterUID && !e.applicationUID.toLowerCase().includes(filterUID.toLowerCase()) && !(app?.applicationName.toLowerCase().includes(filterUID.toLowerCase()))) return false;
      return true;
    });
    return [...rows].sort((a, b) => {
      let va = sort.field === "applicationUID" ? a.applicationUID : (applications.find(ap => ap.applicationUID === a.applicationUID)?.applicationName ?? "");
      let vb = sort.field === "applicationUID" ? b.applicationUID : (applications.find(ap => ap.applicationUID === b.applicationUID)?.applicationName ?? "");
      return sort.dir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
    });
  }, [pending, filterUID, sort, applications]);

  const okCount = pending.filter(e => e.checkCCCO === "OK").length;
  const koCount = pending.filter(e => e.checkCCCO === "KO").length;

  const SortIcon = ({ field }: { field: SortField }) => (
    <span className="ml-1 inline-flex" style={{ opacity: sort.field === field ? 1 : 0.3 }}>
      {sort.field === field && sort.dir === "asc" ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
    </span>
  );

  return (
    <div className="flex-1 overflow-auto p-6" style={{ background: "#f8fafc" }}>
      <div>
        {/* Header */}
        <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 style={{ color: "#0f172a", fontSize: "1.375rem", fontWeight: 700 }}>Validation CCCO</h2>
            <p style={{ color: "#64748b", fontSize: "0.875rem", marginTop: 2 }}>Entitlements soumis par les APS (APS Done = Yes)</p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-xl px-4 py-2 text-center" style={{ backgroundColor: "#f0fdf4", border: "1px solid #bbf7d0" }}>
              <p style={{ color: "#15803d", fontSize: "1.25rem", fontWeight: 700, lineHeight: 1 }}>{okCount}</p>
              <p style={{ color: "#16a34a", fontSize: "0.6875rem", fontWeight: 600, marginTop: 2 }}>OK</p>
            </div>
            <div className="rounded-xl px-4 py-2 text-center" style={{ backgroundColor: "#fef2f2", border: "1px solid #fecaca" }}>
              <p style={{ color: "#dc2626", fontSize: "1.25rem", fontWeight: 700, lineHeight: 1 }}>{koCount}</p>
              <p style={{ color: "#ef4444", fontSize: "0.6875rem", fontWeight: 600, marginTop: 2 }}>KO</p>
            </div>
            <div className="rounded-xl px-4 py-2 text-center" style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb" }}>
              <p style={{ color: "#374151", fontSize: "1.25rem", fontWeight: 700, lineHeight: 1 }}>{pending.length - okCount - koCount}</p>
              <p style={{ color: "#6b7280", fontSize: "0.6875rem", fontWeight: 600, marginTop: 2 }}>En attente</p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-5 p-4 rounded-xl" style={{ backgroundColor: "white", border: "1px solid #e2e8f0" }}>
          <Filter className="w-4 h-4 mt-2.5 text-gray-400" />
          <input value={filterUID} onChange={e => setFilterUID(e.target.value)} placeholder="Filtrer par Application UID / Nom..." className="px-3 py-2 rounded-lg border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.875rem", minWidth: 240 }} />
          <button onClick={() => setFilterUID("")} className="px-3 py-2 rounded-lg" style={{ backgroundColor: "#f1f5f9", color: "#64748b", fontSize: "0.8125rem" }}>Réinitialiser</button>
        </div>

        {/* Table */}
        <div className="rounded-xl overflow-hidden" style={{ backgroundColor: "white", border: "1px solid #e2e8f0", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div className="overflow-x-auto">
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                  {[
                    { label: "App UID", field: "applicationUID" as SortField },
                    { label: "Application", field: "applicationName" as SortField },
                    { label: "Entitlement", field: null },
                    { label: "Définition actuelle", field: null },
                    { label: "Définition cible", field: null },
                    { label: "Check CCCO", field: null },
                    { label: "Actions", field: null },
                  ].map(col => (
                    <th key={col.label} style={{ padding: "10px 14px", textAlign: "left", fontSize: "0.75rem", fontWeight: 700, color: "#64748b", letterSpacing: "0.04em", textTransform: "uppercase", whiteSpace: "nowrap", cursor: col.field ? "pointer" : "default" }} onClick={() => col.field && toggleSort(col.field)}>
                      {col.label}{col.field && <SortIcon field={col.field} />}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((ent, idx) => {
                  const app = applications.find(a => a.applicationUID === ent.applicationUID);
                  const val = getVal(ent);
                  return (
                    <tr key={ent.entitlementUID} style={{ borderBottom: idx < filtered.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                      <td style={{ padding: "10px 14px" }}>
                        <span className="rounded px-2 py-0.5" style={{ backgroundColor: "#f5f3ff", color: "#7c3aed", fontSize: "0.75rem", fontWeight: 700 }}>{ent.applicationUID}</span>
                      </td>
                      <td style={{ padding: "10px 14px", fontSize: "0.875rem", color: "#374151", fontWeight: 500 }}>{app?.applicationName}</td>
                      <td style={{ padding: "10px 14px", fontSize: "0.8125rem", color: "#374151", fontFamily: "monospace" }}>{ent.entitlementName}</td>
                      <td style={{ padding: "10px 14px" }}>
                        <p style={{ fontSize: "0.8125rem", color: "#64748b", lineHeight: 1.5, maxWidth: 200 }}>{ent.currentEntitlementDefinition}</p>
                      </td>
                      <td style={{ padding: "10px 14px" }}>
                        <p style={{ fontSize: "0.8125rem", color: "#374151", lineHeight: 1.5, maxWidth: 240 }}>{ent.targetEntitlementDefinition}</p>
                      </td>
                      <td style={{ padding: "10px 14px" }}>
                        <div className="flex gap-2">
                          <button onClick={() => setVal(ent.entitlementUID, "OK")} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all" style={{ backgroundColor: val === "OK" ? "#f0fdf4" : "#f8fafc", color: val === "OK" ? "#15803d" : "#9ca3af", border: `1px solid ${val === "OK" ? "#86efac" : "#e2e8f0"}`, fontSize: "0.75rem", fontWeight: 600 }}>
                            <CheckCircle className="w-3.5 h-3.5" />OK
                          </button>
                          <button onClick={() => setVal(ent.entitlementUID, "KO")} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all" style={{ backgroundColor: val === "KO" ? "#fef2f2" : "#f8fafc", color: val === "KO" ? "#dc2626" : "#9ca3af", border: `1px solid ${val === "KO" ? "#fecaca" : "#e2e8f0"}`, fontSize: "0.75rem", fontWeight: 600 }}>
                            <XCircle className="w-3.5 h-3.5" />KO
                          </button>
                        </div>
                      </td>
                      <td style={{ padding: "10px 14px" }}>
                        <button onClick={() => handleSave(ent)} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all" style={{ backgroundColor: saved[ent.entitlementUID] ? "#f0fdf4" : "#f5f3ff", color: saved[ent.entitlementUID] ? "#15803d" : "#7c3aed", border: `1px solid ${saved[ent.entitlementUID] ? "#86efac" : "#ddd6fe"}`, fontSize: "0.75rem", fontWeight: 600 }}>
                          <Save className="w-3.5 h-3.5" />
                          {saved[ent.entitlementUID] ? "Sauvé" : "Save"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontSize: "0.875rem" }}>Aucun entitlement en attente de validation CCCO.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useMemo } from "react";
import { Application, Entitlement, User } from "../types";
import { StatusBadge } from "./StatusBadge";
import { Save, AlertCircle, Filter, ChevronUp, ChevronDown } from "lucide-react";

interface APSViewProps {
  currentUser: User;
  applications: Application[];
  entitlements: Entitlement[];
  onUpdateEntitlements: (updated: Entitlement[]) => void;
}

type SortField = "applicationUID" | "applicationName" | "apsDone";
type SortDir = "asc" | "desc";

export function APSView({ currentUser, applications, entitlements, onUpdateEntitlements }: APSViewProps) {
  const myApps = applications.filter(a => a.apsName === currentUser.nom);
  const myAppUIDs = new Set(myApps.map(a => a.applicationUID));
  const myEntitlements = entitlements.filter(e => myAppUIDs.has(e.applicationUID));

  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [filterUID, setFilterUID] = useState("");
  const [filterDone, setFilterDone] = useState<"" | "Yes" | "null">("");
  const [sort, setSort] = useState<{ field: SortField; dir: SortDir }>({ field: "applicationUID", dir: "asc" });

  function getTarget(e: Entitlement) {
    return drafts[e.entitlementUID] !== undefined ? drafts[e.entitlementUID] : e.targetEntitlementDefinition;
  }

  function handleSave(e: Entitlement) {
    const target = getTarget(e);
    const canDone = target.length >= 50;
    const updated = entitlements.map(ent => {
      if (ent.entitlementUID !== e.entitlementUID) return ent;
      const newDone = canDone ? ent.apsDone : null;
      return { ...ent, targetEntitlementDefinition: target, apsDone: newDone, boValidation: newDone === null ? null : ent.boValidation };
    });
    onUpdateEntitlements(updated);
    setSaved(s => ({ ...s, [e.entitlementUID]: true }));
    setDrafts(d => { const nd = { ...d }; delete nd[e.entitlementUID]; return nd; });
    setTimeout(() => setSaved(s => ({ ...s, [e.entitlementUID]: false })), 1500);
  }

  function handleSetDone(e: Entitlement, val: "Yes" | null) {
    const target = getTarget(e);
    if (val === "Yes" && target.length < 50) return;
    const updated = entitlements.map(ent => {
      if (ent.entitlementUID !== e.entitlementUID) return ent;
      return { ...ent, targetEntitlementDefinition: target, apsDone: val, boValidation: val === null ? null : ent.boValidation };
    });
    onUpdateEntitlements(updated);
  }

  function toggleSort(field: SortField) {
    setSort(s => s.field === field ? { field, dir: s.dir === "asc" ? "desc" : "asc" } : { field, dir: "asc" });
  }

  const filtered = useMemo(() => {
    let rows = myEntitlements.filter(e => {
      const app = applications.find(a => a.applicationUID === e.applicationUID);
      if (filterUID && !e.applicationUID.toLowerCase().includes(filterUID.toLowerCase()) && !(app?.applicationName.toLowerCase().includes(filterUID.toLowerCase()))) return false;
      if (filterDone === "Yes" && e.apsDone !== "Yes") return false;
      if (filterDone === "null" && e.apsDone !== null) return false;
      return true;
    });
    rows = [...rows].sort((a, b) => {
      let va = "", vb = "";
      if (sort.field === "applicationUID") { va = a.applicationUID; vb = b.applicationUID; }
      else if (sort.field === "applicationName") {
        va = applications.find(ap => ap.applicationUID === a.applicationUID)?.applicationName ?? "";
        vb = applications.find(ap => ap.applicationUID === b.applicationUID)?.applicationName ?? "";
      }
      else if (sort.field === "apsDone") { va = a.apsDone ?? ""; vb = b.apsDone ?? ""; }
      return sort.dir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
    });
    return rows;
  }, [myEntitlements, filterUID, filterDone, sort, applications]);

  const SortIcon = ({ field }: { field: SortField }) => (
    <span className="ml-1 inline-flex flex-col" style={{ opacity: sort.field === field ? 1 : 0.3 }}>
      {sort.field === field && sort.dir === "asc" ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
    </span>
  );

  const doneCount = myEntitlements.filter(e => e.apsDone === "Yes").length;
  const total = myEntitlements.length;

  return (
    <div className="flex-1 overflow-auto p-6" style={{ background: "#f8fafc" }}>
      <div className="max-w-full">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 style={{ color: "#0f172a", fontSize: "1.375rem", fontWeight: 700 }}>Mes Entitlements</h2>
            <p style={{ color: "#64748b", fontSize: "0.875rem", marginTop: 2 }}>Applications : {myApps.map(a => a.applicationName).join(", ")}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl px-4 py-2 text-center" style={{ backgroundColor: "#eff6ff", border: "1px solid #bfdbfe" }}>
              <p style={{ color: "#1d4ed8", fontSize: "1.25rem", fontWeight: 700, lineHeight: 1 }}>{doneCount}/{total}</p>
              <p style={{ color: "#3b82f6", fontSize: "0.6875rem", fontWeight: 600, marginTop: 2 }}>APS Done</p>
            </div>
            <div className="rounded-xl" style={{ width: 80, height: 8, backgroundColor: "#e2e8f0", overflow: "hidden" }}>
              <div style={{ width: `${total > 0 ? (doneCount / total) * 100 : 0}%`, height: "100%", backgroundColor: "#3b82f6", borderRadius: 4, transition: "width 0.3s" }} />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-5 p-4 rounded-xl" style={{ backgroundColor: "white", border: "1px solid #e2e8f0" }}>
          <Filter className="w-4 h-4 mt-2.5 text-gray-400" />
          <input value={filterUID} onChange={e => setFilterUID(e.target.value)} placeholder="Filtrer par Application UID / Nom..." className="px-3 py-2 rounded-lg border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.875rem", minWidth: 240 }} />
          <select value={filterDone} onChange={e => setFilterDone(e.target.value as "" | "Yes" | "null")} className="px-3 py-2 rounded-lg border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.875rem" }}>
            <option value="">Tous les statuts</option>
            <option value="Yes">APS Done = Yes</option>
            <option value="null">APS Done = En attente</option>
          </select>
          <button onClick={() => { setFilterUID(""); setFilterDone(""); }} className="px-3 py-2 rounded-lg transition-colors" style={{ backgroundColor: "#f1f5f9", color: "#64748b", fontSize: "0.8125rem" }}>Réinitialiser</button>
        </div>

        {/* Table */}
        <div className="rounded-xl overflow-hidden" style={{ backgroundColor: "white", border: "1px solid #e2e8f0", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div className="overflow-x-auto">
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                  {[
                    { label: "App UID", field: "applicationUID" as SortField, w: 90 },
                    { label: "Application", field: "applicationName" as SortField, w: 150 },
                    { label: "Entitlement", field: null, w: 150 },
                    { label: "Définition actuelle", field: null, w: 220 },
                    { label: "Définition cible", field: null, w: 280 },
                    { label: "APS Done", field: "apsDone" as SortField, w: 110 },
                    { label: "Actions", field: null, w: 80 },
                  ].map(col => (
                    <th key={col.label} style={{ padding: "10px 14px", textAlign: "left", fontSize: "0.75rem", fontWeight: 700, color: "#64748b", letterSpacing: "0.04em", textTransform: "uppercase", whiteSpace: "nowrap", width: col.w, cursor: col.field ? "pointer" : "default" }} onClick={() => col.field && toggleSort(col.field)}>
                      {col.label}{col.field && <SortIcon field={col.field} />}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((ent, idx) => {
                  const app = applications.find(a => a.applicationUID === ent.applicationUID);
                  const target = getTarget(ent);
                  const canDone = target.length >= 50;
                  const isDraft = drafts[ent.entitlementUID] !== undefined;
                  const isKOFromBO = ent.boValidation === "KO";
                  return (
                    <tr key={ent.entitlementUID} style={{ borderBottom: idx < filtered.length - 1 ? "1px solid #f1f5f9" : "none", backgroundColor: isKOFromBO ? "#fff7ed" : "white" }}>
                      <td style={{ padding: "10px 14px" }}>
                        <span className="rounded px-2 py-0.5" style={{ backgroundColor: "#eff6ff", color: "#1d4ed8", fontSize: "0.75rem", fontWeight: 700 }}>{ent.applicationUID}</span>
                      </td>
                      <td style={{ padding: "10px 14px", fontSize: "0.875rem", color: "#374151", fontWeight: 500 }}>{app?.applicationName}</td>
                      <td style={{ padding: "10px 14px", fontSize: "0.8125rem", color: "#374151", fontFamily: "monospace" }}>{ent.entitlementName}</td>
                      <td style={{ padding: "10px 14px" }}>
                        <p style={{ fontSize: "0.8125rem", color: "#64748b", lineHeight: 1.5, maxWidth: 220 }}>{ent.currentEntitlementDefinition}</p>
                      </td>
                      <td style={{ padding: "10px 14px" }}>
                        {isKOFromBO && (
                          <div className="flex items-center gap-1 mb-1.5" style={{ color: "#ea580c", fontSize: "0.75rem" }}>
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>Rejeté par BO — à corriger</span>
                          </div>
                        )}
                        <textarea
                          value={target}
                          onChange={e => setDrafts(d => ({ ...d, [ent.entitlementUID]: e.target.value }))}
                          rows={3}
                          className="w-full px-2.5 py-2 rounded-lg border outline-none transition-all resize-none"
                          style={{ borderColor: isDraft ? "#3b82f6" : "#e2e8f0", fontSize: "0.8125rem", color: "#374151", lineHeight: 1.5 }}
                          placeholder="Saisir la définition cible (min. 50 caractères pour valider)..."
                        />
                        <p style={{ fontSize: "0.6875rem", color: target.length >= 50 ? "#16a34a" : "#94a3b8", marginTop: 2 }}>{target.length} / 50 car. min.</p>
                      </td>
                      <td style={{ padding: "10px 14px" }}>
                        <div className="flex flex-col gap-1.5">
                          <button
                            onClick={() => handleSetDone(ent, "Yes")}
                            disabled={!canDone}
                            className="flex items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 transition-all"
                            style={{ backgroundColor: ent.apsDone === "Yes" ? "#f0fdf4" : "#f8fafc", color: ent.apsDone === "Yes" ? "#15803d" : "#9ca3af", border: `1px solid ${ent.apsDone === "Yes" ? "#86efac" : "#e2e8f0"}`, fontSize: "0.75rem", fontWeight: 600, opacity: canDone ? 1 : 0.5, cursor: canDone ? "pointer" : "not-allowed" }}
                          >
                            {ent.apsDone === "Yes" ? "✓ Done" : "Marquer Done"}
                          </button>
                        </div>
                      </td>
                      <td style={{ padding: "10px 14px" }}>
                        <button
                          onClick={() => handleSave(ent)}
                          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all"
                          style={{ backgroundColor: saved[ent.entitlementUID] ? "#f0fdf4" : "#eff6ff", color: saved[ent.entitlementUID] ? "#15803d" : "#1d4ed8", border: `1px solid ${saved[ent.entitlementUID] ? "#86efac" : "#bfdbfe"}`, fontSize: "0.75rem", fontWeight: 600 }}
                        >
                          <Save className="w-3.5 h-3.5" />
                          {saved[ent.entitlementUID] ? "Sauvé" : "Save"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontSize: "0.875rem" }}>Aucun entitlement trouvé.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

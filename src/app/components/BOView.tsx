import { useState, useMemo } from "react";
import { Application, Entitlement, User } from "../types";
import { StatusBadge } from "./StatusBadge";
import { Save, Filter, ChevronUp, ChevronDown, CheckCircle, XCircle, Building2, List } from "lucide-react";

interface BOViewProps {
  currentUser: User;
  activeSection: string;
  applications: Application[];
  entitlements: Entitlement[];
  onUpdateApplications: (updated: Application[]) => void;
  onUpdateEntitlements: (updated: Entitlement[]) => void;
}

export function BOView({ currentUser, activeSection, applications, entitlements, onUpdateApplications, onUpdateEntitlements }: BOViewProps) {
  const myApps = applications.filter(a => a.boName === currentUser.nom);
  const myAppUIDs = new Set(myApps.map(a => a.applicationUID));

  // Applications screen state
  const [appDrafts, setAppDrafts] = useState<Record<string, { boNameValidation?: "Yes" | "No" | null; boSuggestedName?: string }>>({});
  const [appSaved, setAppSaved] = useState<Record<string, boolean>>({});

  // Entitlements screen state
  const [entDrafts, setEntDrafts] = useState<Record<string, "OK" | "KO" | null>>({});
  const [entSaved, setEntSaved] = useState<Record<string, boolean>>({});
  const [filterUID, setFilterUID] = useState("");
  const [filterBOVal, setFilterBOVal] = useState("");
  const [sort, setSort] = useState<{ field: string; dir: "asc" | "desc" }>({ field: "applicationUID", dir: "asc" });

  // Entitlements ready for BO = apps where ALL entitlements have checkCCCO = OK
  const eligibleAppUIDs = new Set(
    [...myAppUIDs].filter(uid => {
      const appEnts = entitlements.filter(e => e.applicationUID === uid);
      return appEnts.length > 0 && appEnts.every(e => e.checkCCCO === "OK");
    })
  );
  const boEntitlements = entitlements.filter(e => eligibleAppUIDs.has(e.applicationUID));

  function getAppDraft(uid: string, app: Application) {
    return { ...app, ...appDrafts[uid] };
  }

  function saveApp(app: Application) {
    const draft = getAppDraft(app.applicationUID, app);
    const updated = applications.map(a => a.applicationUID === app.applicationUID ? { ...a, ...appDrafts[app.applicationUID] } : a);
    onUpdateApplications(updated);
    setAppSaved(s => ({ ...s, [app.applicationUID]: true }));
    setAppDrafts(d => { const nd = { ...d }; delete nd[app.applicationUID]; return nd; });
    setTimeout(() => setAppSaved(s => ({ ...s, [app.applicationUID]: false })), 1500);
  }

  function getEntVal(e: Entitlement): "OK" | "KO" | null {
    return entDrafts[e.entitlementUID] !== undefined ? entDrafts[e.entitlementUID] : e.boValidation;
  }

  function setEntVal(uid: string, val: "OK" | "KO") {
    setEntDrafts(d => ({ ...d, [uid]: val }));
  }

  function saveEnt(e: Entitlement) {
    const val = getEntVal(e);
    const updated = entitlements.map(ent => {
      if (ent.entitlementUID !== e.entitlementUID) return ent;
      return {
        ...ent,
        boValidation: val,
        apsDone: val === "KO" ? null : ent.apsDone,
        checkCCCO: val === "KO" ? null : ent.checkCCCO,
      };
    });
    onUpdateEntitlements(updated);
    setEntSaved(s => ({ ...s, [e.entitlementUID]: true }));
    setEntDrafts(d => { const nd = { ...d }; delete nd[e.entitlementUID]; return nd; });
    setTimeout(() => setEntSaved(s => ({ ...s, [e.entitlementUID]: false })), 1500);
  }

  function toggleSort(field: string) {
    setSort(s => s.field === field ? { field, dir: s.dir === "asc" ? "desc" : "asc" } : { field, dir: "asc" });
  }

  const filteredEnts = useMemo(() => {
    let rows = boEntitlements.filter(e => {
      const app = applications.find(a => a.applicationUID === e.applicationUID);
      if (filterUID && !e.applicationUID.toLowerCase().includes(filterUID.toLowerCase()) && !(app?.applicationName.toLowerCase().includes(filterUID.toLowerCase()))) return false;
      if (filterBOVal === "OK" && e.boValidation !== "OK") return false;
      if (filterBOVal === "KO" && e.boValidation !== "KO") return false;
      if (filterBOVal === "null" && e.boValidation !== null) return false;
      return true;
    });
    return [...rows].sort((a, b) => {
      let va = sort.field === "applicationUID" ? a.applicationUID : (applications.find(ap => ap.applicationUID === a.applicationUID)?.applicationName ?? "");
      let vb = sort.field === "applicationUID" ? b.applicationUID : (applications.find(ap => ap.applicationUID === b.applicationUID)?.applicationName ?? "");
      return sort.dir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va);
    });
  }, [boEntitlements, filterUID, filterBOVal, sort, applications]);

  const SortIcon = ({ field }: { field: string }) => (
    <span className="ml-1 inline-flex" style={{ opacity: sort.field === field ? 1 : 0.3 }}>
      {sort.field === field && sort.dir === "asc" ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
    </span>
  );

  if (activeSection === "bo-applications") {
    return (
      <div className="flex-1 overflow-auto p-6" style={{ background: "#f8fafc" }}>
        <div className="mb-6">
          <h2 style={{ color: "#0f172a", fontSize: "1.375rem", fontWeight: 700 }}>Mes Applications</h2>
          <p style={{ color: "#64748b", fontSize: "0.875rem", marginTop: 2 }}>Validation des noms d'applications</p>
        </div>
        <div className="rounded-xl overflow-hidden" style={{ backgroundColor: "white", border: "1px solid #e2e8f0", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                {["App UID", "Application Name", "APS", "Validation Nom BO", "Nom suggéré", "Actions"].map(h => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: "0.75rem", fontWeight: 700, color: "#64748b", letterSpacing: "0.04em", textTransform: "uppercase" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {myApps.map((app, idx) => {
                const draft = getAppDraft(app.applicationUID, app);
                return (
                  <tr key={app.applicationUID} style={{ borderBottom: idx < myApps.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                    <td style={{ padding: "10px 14px" }}>
                      <span className="rounded px-2 py-0.5" style={{ backgroundColor: "#ecfdf5", color: "#059669", fontSize: "0.75rem", fontWeight: 700 }}>{app.applicationUID}</span>
                    </td>
                    <td style={{ padding: "10px 14px", fontSize: "0.875rem", color: "#374151", fontWeight: 500 }}>{app.applicationName}</td>
                    <td style={{ padding: "10px 14px", fontSize: "0.875rem", color: "#64748b" }}>{app.apsName}</td>
                    <td style={{ padding: "10px 14px" }}>
                      <div className="flex gap-2">
                        {(["Yes", "No"] as const).map(v => (
                          <button key={v} onClick={() => setAppDrafts(d => ({ ...d, [app.applicationUID]: { ...d[app.applicationUID], boNameValidation: v } }))} className="rounded-lg px-3 py-1.5 flex items-center gap-1.5 transition-all" style={{ backgroundColor: draft.boNameValidation === v ? (v === "Yes" ? "#f0fdf4" : "#fef2f2") : "#f8fafc", color: draft.boNameValidation === v ? (v === "Yes" ? "#15803d" : "#dc2626") : "#9ca3af", border: `1px solid ${draft.boNameValidation === v ? (v === "Yes" ? "#86efac" : "#fecaca") : "#e2e8f0"}`, fontSize: "0.75rem", fontWeight: 600 }}>
                            {v === "Yes" ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}{v}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      {draft.boNameValidation === "No" ? (
                        <input value={draft.boSuggestedName ?? ""} onChange={e => setAppDrafts(d => ({ ...d, [app.applicationUID]: { ...d[app.applicationUID], boSuggestedName: e.target.value } }))} className="px-3 py-1.5 rounded-lg border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.875rem", minWidth: 180 }} placeholder="Nom suggéré..." />
                      ) : (
                        <span style={{ color: "#cbd5e1", fontSize: "0.8125rem" }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: "10px 14px" }}>
                      <button onClick={() => saveApp(app)} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all" style={{ backgroundColor: appSaved[app.applicationUID] ? "#f0fdf4" : "#ecfdf5", color: appSaved[app.applicationUID] ? "#15803d" : "#059669", border: `1px solid ${appSaved[app.applicationUID] ? "#86efac" : "#a7f3d0"}`, fontSize: "0.75rem", fontWeight: 600 }}>
                        <Save className="w-3.5 h-3.5" />
                        {appSaved[app.applicationUID] ? "Sauvé" : "Save"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // bo-entitlements
  return (
    <div className="flex-1 overflow-auto p-6" style={{ background: "#f8fafc" }}>
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 style={{ color: "#0f172a", fontSize: "1.375rem", fontWeight: 700 }}>Validation BO — Entitlements</h2>
          <p style={{ color: "#64748b", fontSize: "0.875rem", marginTop: 2 }}>Applications dont tous les entitlements ont Check CCCO = OK</p>
        </div>
        <div className="flex gap-3">
          <div className="rounded-xl px-4 py-2 text-center" style={{ backgroundColor: "#ecfdf5", border: "1px solid #a7f3d0" }}>
            <p style={{ color: "#059669", fontSize: "1.25rem", fontWeight: 700, lineHeight: 1 }}>{boEntitlements.filter(e => e.boValidation === "OK").length}</p>
            <p style={{ color: "#10b981", fontSize: "0.6875rem", fontWeight: 600, marginTop: 2 }}>Validés</p>
          </div>
          <div className="rounded-xl px-4 py-2 text-center" style={{ backgroundColor: "#f9fafb", border: "1px solid #e5e7eb" }}>
            <p style={{ color: "#374151", fontSize: "1.25rem", fontWeight: 700, lineHeight: 1 }}>{boEntitlements.length}</p>
            <p style={{ color: "#6b7280", fontSize: "0.6875rem", fontWeight: 600, marginTop: 2 }}>Total</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5 p-4 rounded-xl" style={{ backgroundColor: "white", border: "1px solid #e2e8f0" }}>
        <Filter className="w-4 h-4 mt-2.5 text-gray-400" />
        <input value={filterUID} onChange={e => setFilterUID(e.target.value)} placeholder="Filtrer par Application UID / Nom..." className="px-3 py-2 rounded-lg border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.875rem", minWidth: 240 }} />
        <select value={filterBOVal} onChange={e => setFilterBOVal(e.target.value)} className="px-3 py-2 rounded-lg border outline-none" style={{ borderColor: "#e2e8f0", fontSize: "0.875rem" }}>
          <option value="">Tous statuts BO</option>
          <option value="OK">OK</option>
          <option value="KO">KO</option>
          <option value="null">En attente</option>
        </select>
        <button onClick={() => { setFilterUID(""); setFilterBOVal(""); }} className="px-3 py-2 rounded-lg" style={{ backgroundColor: "#f1f5f9", color: "#64748b", fontSize: "0.8125rem" }}>Réinitialiser</button>
      </div>

      {boEntitlements.length === 0 && (
        <div className="rounded-xl p-12 text-center" style={{ backgroundColor: "white", border: "1px solid #e2e8f0" }}>
          <List className="w-10 h-10 mx-auto mb-3 text-gray-300" />
          <p style={{ color: "#94a3b8", fontSize: "0.9375rem", fontWeight: 500 }}>Aucune application éligible pour l'instant.</p>
          <p style={{ color: "#cbd5e1", fontSize: "0.8125rem", marginTop: 4 }}>Tous les entitlements d'une application doivent avoir Check CCCO = OK.</p>
        </div>
      )}

      {boEntitlements.length > 0 && (
        <div className="rounded-xl overflow-hidden" style={{ backgroundColor: "white", border: "1px solid #e2e8f0", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
          <div className="overflow-x-auto">
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                  {[
                    { label: "App UID", field: "applicationUID" },
                    { label: "Application", field: "applicationName" },
                    { label: "Entitlement", field: null },
                    { label: "Définition cible", field: null },
                    { label: "Validation BO", field: null },
                    { label: "Actions", field: null },
                  ].map(col => (
                    <th key={col.label} style={{ padding: "10px 14px", textAlign: "left", fontSize: "0.75rem", fontWeight: 700, color: "#64748b", letterSpacing: "0.04em", textTransform: "uppercase", whiteSpace: "nowrap", cursor: col.field ? "pointer" : "default" }} onClick={() => col.field && toggleSort(col.field)}>
                      {col.label}{col.field && <SortIcon field={col.field} />}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filteredEnts.map((ent, idx) => {
                  const app = applications.find(a => a.applicationUID === ent.applicationUID);
                  const val = getEntVal(ent);
                  return (
                    <tr key={ent.entitlementUID} style={{ borderBottom: idx < filteredEnts.length - 1 ? "1px solid #f1f5f9" : "none" }}>
                      <td style={{ padding: "10px 14px" }}>
                        <span className="rounded px-2 py-0.5" style={{ backgroundColor: "#ecfdf5", color: "#059669", fontSize: "0.75rem", fontWeight: 700 }}>{ent.applicationUID}</span>
                      </td>
                      <td style={{ padding: "10px 14px", fontSize: "0.875rem", color: "#374151", fontWeight: 500 }}>{app?.applicationName}</td>
                      <td style={{ padding: "10px 14px", fontSize: "0.8125rem", color: "#374151", fontFamily: "monospace" }}>{ent.entitlementName}</td>
                      <td style={{ padding: "10px 14px" }}>
                        <p style={{ fontSize: "0.8125rem", color: "#374151", lineHeight: 1.5, maxWidth: 260 }}>{ent.targetEntitlementDefinition}</p>
                      </td>
                      <td style={{ padding: "10px 14px" }}>
                        <div className="flex gap-2">
                          {(["OK", "KO"] as const).map(v => (
                            <button key={v} onClick={() => setEntVal(ent.entitlementUID, v)} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all" style={{ backgroundColor: val === v ? (v === "OK" ? "#f0fdf4" : "#fef2f2") : "#f8fafc", color: val === v ? (v === "OK" ? "#15803d" : "#dc2626") : "#9ca3af", border: `1px solid ${val === v ? (v === "OK" ? "#86efac" : "#fecaca") : "#e2e8f0"}`, fontSize: "0.75rem", fontWeight: 600 }}>
                              {v === "OK" ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}{v}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td style={{ padding: "10px 14px" }}>
                        <button onClick={() => saveEnt(ent)} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition-all" style={{ backgroundColor: entSaved[ent.entitlementUID] ? "#f0fdf4" : "#ecfdf5", color: entSaved[ent.entitlementUID] ? "#15803d" : "#059669", border: `1px solid ${entSaved[ent.entitlementUID] ? "#86efac" : "#a7f3d0"}`, fontSize: "0.75rem", fontWeight: 600 }}>
                          <Save className="w-3.5 h-3.5" />
                          {entSaved[ent.entitlementUID] ? "Sauvé" : "Save"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {filteredEnts.length === 0 && boEntitlements.length > 0 && (
                  <tr><td colSpan={6} style={{ padding: 40, textAlign: "center", color: "#94a3b8", fontSize: "0.875rem" }}>Aucun entitlement correspondant aux filtres.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

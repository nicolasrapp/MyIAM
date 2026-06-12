import { useState } from "react";
import { User } from "../types";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";

interface LoginProps {
  users: User[];
  onLogin: (user: User) => void;
  onChangePassword: (userId: string, newPassword: string) => void;
}

export function Login({ users, onLogin, onChangePassword }: LoginProps) {
  const [nom, setNom] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [changePw, setChangePw] = useState(false);
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    const user = users.find(u => u.nom === nom && u.password === password);
    if (!user) {
      setError("Identifiants incorrects.");
      return;
    }
    onLogin(user);
  }

  function handleChangePw(e: React.FormEvent) {
    e.preventDefault();
    setPwError(""); setPwSuccess("");
    const user = users.find(u => u.nom === nom && u.password === oldPw);
    if (!user) { setPwError("Nom ou ancien mot de passe incorrect."); return; }
    if (newPw.length < 5) { setPwError("Le nouveau mot de passe doit contenir au moins 5 caractères."); return; }
    if (newPw === oldPw) { setPwError("Le nouveau mot de passe doit être différent de l'ancien."); return; }
    if (newPw !== confirmPw) { setPwError("Les mots de passe ne correspondent pas."); return; }
    onChangePassword(user.id, newPw);
    setPwSuccess("Mot de passe modifié avec succès.");
    setOldPw(""); setNewPw(""); setConfirmPw("");
    setTimeout(() => { setChangePw(false); setPwSuccess(""); }, 1500);
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 60%, #0f4c75 100%)" }}>
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="px-8 py-8 text-center" style={{ background: "linear-gradient(135deg, #1e3a5f 0%, #0f4c75 100%)" }}>
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
                <ShieldCheck className="w-9 h-9 text-white" />
              </div>
            </div>
            <h1 className="text-white mb-1" style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "-0.01em" }}>MyIAM</h1>
            <p style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.875rem" }}>Revue des définitions des Entitlements</p>
          </div>

          {/* Body */}
          <div className="px-8 py-8">
            {!changePw ? (
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block mb-1.5" style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#374151" }}>Nom d'utilisateur</label>
                  <input
                    value={nom}
                    onChange={e => { setNom(e.target.value); setError(""); }}
                    className="w-full px-3.5 py-2.5 rounded-lg border outline-none transition-all"
                    style={{ borderColor: "#d1d5db", fontSize: "0.9375rem", color: "#111827" }}
                    onFocus={e => e.target.style.borderColor = "#1e3a5f"}
                    onBlur={e => e.target.style.borderColor = "#d1d5db"}
                    placeholder="Votre nom"
                    autoComplete="username"
                  />
                </div>
                <div>
                  <label className="block mb-1.5" style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#374151" }}>Mot de passe</label>
                  <div className="relative">
                    <input
                      type={showPw ? "text" : "password"}
                      value={password}
                      onChange={e => { setPassword(e.target.value); setError(""); }}
                      className="w-full px-3.5 py-2.5 rounded-lg border outline-none transition-all pr-10"
                      style={{ borderColor: "#d1d5db", fontSize: "0.9375rem", color: "#111827" }}
                      onFocus={e => e.target.style.borderColor = "#1e3a5f"}
                      onBlur={e => e.target.style.borderColor = "#d1d5db"}
                      placeholder="••••••••"
                      autoComplete="current-password"
                    />
                    <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                      {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                {error && <p className="text-red-600 rounded-lg px-3 py-2" style={{ fontSize: "0.8125rem", backgroundColor: "#fef2f2" }}>{error}</p>}
                <button type="submit" className="w-full py-2.5 rounded-lg text-white transition-opacity hover:opacity-90 active:opacity-100" style={{ background: "linear-gradient(135deg, #1e3a5f 0%, #0f4c75 100%)", fontSize: "0.9375rem", fontWeight: 600 }}>
                  Se connecter
                </button>
                <button type="button" onClick={() => setChangePw(true)} className="w-full text-center transition-colors" style={{ fontSize: "0.8125rem", color: "#6b7280" }}>
                  Changer de mot de passe
                </button>
              </form>
            ) : (
              <form onSubmit={handleChangePw} className="space-y-4">
                <h3 style={{ fontSize: "1rem", fontWeight: 600, color: "#111827" }}>Changer le mot de passe</h3>
                {[
                  { label: "Nom d'utilisateur", val: nom, set: setNom, ph: "Votre nom", type: "text" },
                  { label: "Ancien mot de passe", val: oldPw, set: setOldPw, ph: "Ancien mot de passe", type: "password" },
                  { label: "Nouveau mot de passe (min. 5 car.)", val: newPw, set: setNewPw, ph: "Nouveau mot de passe", type: "password" },
                  { label: "Confirmation", val: confirmPw, set: setConfirmPw, ph: "Confirmer le mot de passe", type: "password" },
                ].map(f => (
                  <div key={f.label}>
                    <label className="block mb-1" style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#374151" }}>{f.label}</label>
                    <input type={f.type} value={f.val} onChange={e => f.set(e.target.value)} className="w-full px-3.5 py-2.5 rounded-lg border outline-none" style={{ borderColor: "#d1d5db", fontSize: "0.9375rem" }} placeholder={f.ph} />
                  </div>
                ))}
                {pwError && <p className="text-red-600 px-3 py-2 rounded-lg" style={{ fontSize: "0.8125rem", backgroundColor: "#fef2f2" }}>{pwError}</p>}
                {pwSuccess && <p className="text-green-700 px-3 py-2 rounded-lg" style={{ fontSize: "0.8125rem", backgroundColor: "#f0fdf4" }}>{pwSuccess}</p>}
                <div className="flex gap-3 pt-1">
                  <button type="button" onClick={() => setChangePw(false)} className="flex-1 py-2.5 rounded-lg border transition-colors hover:bg-gray-50" style={{ fontSize: "0.9375rem", fontWeight: 600, color: "#374151", borderColor: "#d1d5db" }}>Annuler</button>
                  <button type="submit" className="flex-1 py-2.5 rounded-lg text-white" style={{ background: "linear-gradient(135deg, #1e3a5f 0%, #0f4c75 100%)", fontSize: "0.9375rem", fontWeight: 600 }}>Valider</button>
                </div>
              </form>
            )}
          </div>

          {/* Footer hint */}
          <div className="px-8 pb-6">
            <p style={{ fontSize: "0.75rem", color: "#9ca3af", textAlign: "center" }}>Utilisateurs de démo : Alice Martin / Bruno APS1 / David CCCO / Eva BO</p>
          </div>
        </div>
      </div>
    </div>
  );
}

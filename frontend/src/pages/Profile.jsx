import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Mail, Lock, Loader2 } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";
import { Card, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";

export default function Profile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [msg, setMsg] = useState(null);
  const [err, setErr] = useState(null);
  const [saving, setSaving] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNew, setConfirmNew] = useState("");
  const [pwMsg, setPwMsg] = useState(null);
  const [pwErr, setPwErr] = useState(null);
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  if (!user) return null;

  const onSaveProfile = async (e) => {
    e.preventDefault();
    setErr(null);
    setMsg(null);
    setSaving(true);
    try {
      const body = {};
      if (name.trim() !== user.name) body.name = name.trim();
      if (email.trim().toLowerCase() !== user.email.toLowerCase()) body.email = email.trim();
      if (Object.keys(body).length === 0) {
        setMsg("No changes to save.");
        setSaving(false);
        return;
      }
      const { data } = await api.put("/api/profile/update", body);
      setUser(data);
      setMsg("Profile updated.");
    } catch (e2) {
      setErr(e2.response?.data?.detail || e2.message);
    } finally {
      setSaving(false);
    }
  };

  const onChangePassword = async (e) => {
    e.preventDefault();
    setPwErr(null);
    setPwMsg(null);
    if (newPassword.length < 6) {
      setPwErr("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmNew) {
      setPwErr("New passwords do not match.");
      return;
    }
    setPwSaving(true);
    try {
      await api.put("/api/profile/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
        confirm_new_password: confirmNew,
      });
      setPwMsg("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNew("");
    } catch (e2) {
      setPwErr(e2.response?.data?.detail || e2.message);
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-8">
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-2xl font-bold text-ink">Your profile</h1>
        <p className="mt-1 text-sm text-ink-secondary">Update your account and security settings.</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <Card>
          <CardHeader title="Account" description="Name and email used across the workspace." />
          <form onSubmit={onSaveProfile} className="space-y-4">
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary/70" strokeWidth={1.75} />
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field pl-10"
                placeholder="Full name"
              />
            </div>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary/70" strokeWidth={1.75} />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field pl-10" placeholder="Email" />
            </div>
            {err && (
              <div className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
                {err}
              </div>
            )}
            {msg && <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{msg}</div>}
            <Button type="submit" disabled={saving} className="w-full">
              {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
              Save profile
            </Button>
          </form>
        </Card>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card>
          <CardHeader title="Change password" description="Requires your current password." />
          <form onSubmit={onChangePassword} className="space-y-4">
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-secondary/70" strokeWidth={1.75} />
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="input-field pl-10"
                placeholder="Current password"
              />
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-primary/70" strokeWidth={1.75} />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-field pl-10"
                placeholder="New password (min 6)"
                minLength={6}
              />
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" strokeWidth={1.75} />
              <input
                type="password"
                value={confirmNew}
                onChange={(e) => setConfirmNew(e.target.value)}
                className="input-field pl-10"
                placeholder="Confirm new password"
              />
            </div>
            {pwErr && (
              <div className="rounded-xl border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
                {pwErr}
              </div>
            )}
            {pwMsg && <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{pwMsg}</div>}
            <Button type="submit" disabled={pwSaving} variant="secondary" className="w-full">
              {pwSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : null}
              Update password
            </Button>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}

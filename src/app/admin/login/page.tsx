"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, Logo } from "@/components/ui/Icons";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("iissma42@gmail.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.ok) router.replace("/admin");
      })
      .catch(() => undefined);
  }, [router]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error ?? "Connexion impossible.");
        setBusy(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Connexion impossible.");
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-night-900 px-4 py-16">
      <img
        src="/images/hero-agafay.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 h-full w-full object-cover opacity-25"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-night-900/80 via-night-900/70 to-night-900" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold-500/40 text-gold-400">
            <Logo className="h-9 w-9" />
          </span>
          <h1 className="font-display mt-5 text-3xl font-semibold text-sand-100">Agafay Hamdan Desert</h1>
          <p className="tracking-luxe mt-2 text-[10px] font-bold uppercase text-gold-400/80">
            Espace administrateur
          </p>
        </div>

        <form onSubmit={onSubmit} className="rounded-3xl border border-white/10 bg-night-800/80 p-7 backdrop-blur">
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-gold-400/90">
                E-mail
              </label>
              <input
                id="email"
                type="email"
                dir="ltr"
                autoComplete="username"
                className="admin-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-gold-400/90">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                className="admin-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {error && (
            <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 px-5 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-night-900 transition-colors hover:bg-gold-400 disabled:opacity-60"
          >
            {busy ? "…" : "Se connecter"} <Icon name="arrowRight" className="h-4 w-4" />
          </button>

          <p className="mt-5 text-center text-[11px] leading-relaxed text-sand-200/45">
            Compte par défaut&nbsp;: <span dir="ltr">iissma42@gmail.com</span>
            <br />
            Mot de passe initial défini par <code className="text-gold-400/80">ADMIN_PASSWORD</code> (défaut&nbsp;: Agafay@2025).
            <br />
            Changez-le immédiatement dans <span className="text-sand-200/70">Profil</span>.
          </p>
        </form>

        <a
          href="/"
          className="mt-6 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest text-sand-200/50 transition-colors hover:text-gold-400"
        >
          <Icon name="chevronLeft" className="h-4 w-4" /> Retour au site
        </a>
      </div>
    </div>
  );
}

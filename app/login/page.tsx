"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { guardarSesion } from "@/lib/sesion";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [hayUsuarios, setHayUsuarios] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/auth/tiene-usuarios")
      .then((res) => res.json())
      .then((data) => setHayUsuarios(Boolean(data.hayUsuarios)))
      .catch(() => setHayUsuarios(true));
  }, []);

  async function iniciarSesion(evento: FormEvent) {
    evento.preventDefault();
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Email y contraseña son obligatorios");
      return;
    }

    try {
      setCargando(true);

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "No se pudo iniciar sesión");
      }

      guardarSesion(data);
      router.push("/derivaciones");
    } catch (error: any) {
      setError(error.message);
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <form
        onSubmit={iniciarSesion}
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white/90 p-8 shadow-xl shadow-slate-300/40 backdrop-blur"
      >
        <div className="mb-6 flex flex-col items-center text-center">

          <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-xl font-bold text-white shadow-lg shadow-blue-600/30">
            E
          </span>

          <h1 className="text-2xl font-bold">
            EMAP
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Inicia sesión en tu cuenta
          </p>

        </div>

        <div className="flex flex-col gap-4">

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">
              Email
            </label>

            <input
              type="email"
              placeholder="tucorreo@emap.gob.bo"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">
              Contraseña
            </label>

            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-400"
            />
          </div>

        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        {hayUsuarios === false ? (
          <>
            <button
              type="button"
              onClick={() => router.push("/register")}
              className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white shadow-sm shadow-blue-600/30 hover:bg-blue-700"
            >
              Registrarse
            </button>

            <p className="mt-4 text-center text-sm text-slate-500">
              El primer usuario registrado será SUPERADMIN.
            </p>
          </>
        ) : (
          <>
            <button
              type="submit"
              disabled={cargando}
              className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white shadow-sm shadow-blue-600/30 hover:bg-blue-700 disabled:opacity-50"
            >
              {cargando ? "Ingresando..." : "Ingresar"}
            </button>

            <p className="mt-4 text-center text-sm text-slate-500">
              ¿No tienes cuenta? Comunícate con Sistemas
            </p>
          </>
        )}

      </form>
    </div>
  );
}

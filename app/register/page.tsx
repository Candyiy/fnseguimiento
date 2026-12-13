"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { guardarSesion } from "@/lib/sesion";
import { soloTexto } from "@/lib/validacion";

export default function RegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    nombre: "",
    paterno: "",
    materno: "",
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    fetch("/api/auth/tiene-usuarios")
      .then((res) => res.json())
      .then((data) => {
        if (data.hayUsuarios) {
          router.replace("/login");
        }
      })
      .catch(() => {});
  }, [router]);

  async function registrar(evento: FormEvent) {
    evento.preventDefault();
    setError("");

    if (!form.nombre.trim() || !form.email.trim() || !form.password.trim()) {
      setError("Nombre, email y contraseña son obligatorios");
      return;
    }

    try {
      setCargando(true);

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: form.nombre,
          paterno: form.paterno || null,
          materno: form.materno || null,
          email: form.email,
          password: form.password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "No se pudo registrar");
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
        onSubmit={registrar}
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
            Crear cuenta
          </p>

        </div>

        <p className="mb-4 rounded-lg bg-blue-50 px-3 py-2 text-center text-xs text-blue-700">
          El primer usuario registrado será SUPERADMIN.
        </p>

        <div className="flex flex-col gap-4">

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">
              Nombre
            </label>

            <input
              type="text"
              placeholder="Juan"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: soloTexto(e.target.value) })}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700">
                Ap. paterno
              </label>

              <input
                type="text"
                placeholder="Pérez"
                value={form.paterno}
                onChange={(e) => setForm({ ...form, paterno: soloTexto(e.target.value) })}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-slate-700">
                Ap. materno
              </label>

              <input
                type="text"
                placeholder="Gómez"
                value={form.materno}
                onChange={(e) => setForm({ ...form, materno: soloTexto(e.target.value) })}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-slate-700">
              Email
            </label>

            <input
              type="email"
              placeholder="tucorreo@emap.gob.bo"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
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
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-slate-900 placeholder:text-slate-400"
            />
          </div>

        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={cargando}
          className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-2.5 font-medium text-white shadow-sm shadow-blue-600/30 hover:bg-blue-700 disabled:opacity-50"
        >
          {cargando ? "Registrando..." : "Registrarse"}
        </button>

        <p className="mt-4 text-center text-sm text-slate-500">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-medium text-blue-600 hover:underline">
            Inicia sesión
          </Link>
        </p>

      </form>
    </div>
  );
}

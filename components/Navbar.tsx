"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { obtenerSesion, cerrarSesion, type SesionUsuario } from "@/lib/sesion";

interface EnlaceProps {
  href: string;
  etiqueta: string;
  icono: React.ReactNode;
}

function EnlaceNav({ href, etiqueta, icono }: EnlaceProps) {
  const pathname = usePathname();
  const activo = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
        activo
          ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      <span
        className={`flex h-5 w-5 items-center justify-center ${
          activo ? "text-white" : "text-slate-400 group-hover:text-slate-600"
        }`}
      >
        {icono}
      </span>

      {etiqueta}
    </Link>
  );
}

interface NavbarProps {
  oculto: boolean;
  onToggle: () => void;
}

export default function Navbar({ oculto, onToggle }: NavbarProps) {
  const router = useRouter();

  const [usuario, setUsuario] = useState<SesionUsuario | null>(null);
  const [hayUsuarios, setHayUsuarios] = useState(true);

  useEffect(() => {
    function actualizar() {
      setUsuario(obtenerSesion());
    }

    actualizar();

    window.addEventListener("sesion-cambiada", actualizar);
    window.addEventListener("storage", actualizar);

    fetch("/api/auth/tiene-usuarios")
      .then((res) => res.json())
      .then((data) => setHayUsuarios(Boolean(data.hayUsuarios)))
      .catch(() => {});

    return () => {
      window.removeEventListener("sesion-cambiada", actualizar);
      window.removeEventListener("storage", actualizar);
    };
  }, []);

  function salir() {
    cerrarSesion();
    router.push("/login");
  }

  const esAdmin = usuario?.rol === "SUPERADMIN" || usuario?.rol === "ADMIN";

  return (
    <>
      {oculto && (
        <button
          onClick={onToggle}
          title="Mostrar menú"
          aria-label="Mostrar menú"
          className="fixed left-3 top-3 z-50 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 shadow-md hover:bg-slate-100 hover:text-slate-900"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      )}

      <nav
        className={`fixed left-0 top-0 flex h-screen w-56 flex-col border-r border-slate-200 bg-white/95 p-4 text-slate-900 shadow-sm backdrop-blur transition-transform duration-200 ${
          oculto ? "-translate-x-full" : "translate-x-0"
        }`}
      >

      <div className="mb-8 flex items-center gap-3 px-1">

        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-lg font-bold text-white shadow-md shadow-blue-600/30">
          E
        </span>

        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-base font-bold">
            EMAP
          </p>
          <p className="text-xs text-slate-500">
            Seguimiento
          </p>
        </div>

        <button
          onClick={onToggle}
          title="Ocultar menú"
          aria-label="Ocultar menú"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
          >
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>

      </div>

      <div className="flex flex-1 flex-col gap-1.5">

        <EnlaceNav
          href="/derivaciones"
          etiqueta="Derivaciones"
          icono={
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M4 6h16M4 12h10M4 18h7" />
              <path d="m17 14 3 3-3 3" />
            </svg>
          }
        />

        {esAdmin && (
          <>
            <EnlaceNav
              href="/usuarios"
              etiqueta="Usuarios"
              icono={
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              }
            />

            <EnlaceNav
              href="/cargos"
              etiqueta="Cargos"
              icono={
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <rect x="2" y="7" width="20" height="14" rx="2" />
                  <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                </svg>
              }
            />

            <EnlaceNav
              href="/hojas-ruta"
              etiqueta="Hojas de Ruta"
              icono={
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6M9 13h6M9 17h6" />
                </svg>
              }
            />

            <EnlaceNav
              href="/reportes"
              etiqueta="Reportes"
              icono={
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M3 3v18h18" />
                  <path d="M7 15l3-4 3 3 4-6" />
                </svg>
              }
            />
          </>
        )}

      </div>

      <div className="mt-auto border-t border-slate-200 pt-4">

        {usuario ? (
          <div className="flex flex-col gap-3">

            <div className="flex items-center gap-3 px-1">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-sm font-semibold text-slate-700">
                {(usuario.nombre || "?").charAt(0).toUpperCase()}
              </span>

              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {usuario.nombre} {usuario.paterno || ""}
                </p>
                <p className="text-xs uppercase tracking-wide text-slate-500">
                  {usuario.rol}
                </p>
              </div>
            </div>

            <button
              onClick={salir}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <path d="m16 17 5-5-5-5M21 12H9" />
              </svg>
              Cerrar sesión
            </button>

          </div>
        ) : (
          <div className="flex flex-col gap-2">

            <Link
              href="/login"
              className="rounded-xl border border-slate-200 px-3 py-2 text-center text-sm font-medium hover:bg-slate-100"
            >
              Iniciar sesión
            </Link>

            {!hayUsuarios && (
              <Link
                href="/register"
                className="rounded-xl bg-blue-600 px-3 py-2 text-center text-sm font-medium text-white hover:bg-blue-700"
              >
                Registrarse
              </Link>
            )}

          </div>
        )}

      </div>
    </nav>
    </>
  );
}

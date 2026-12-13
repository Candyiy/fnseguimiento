"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import Navbar from "@/components/Navbar";
import { obtenerSesion } from "@/lib/sesion";

const RUTAS_PUBLICAS = ["/login", "/register"];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [navbarOculto, setNavbarOculto] = useState(false);

  const esPublica = RUTAS_PUBLICAS.includes(pathname);

  useEffect(() => {
    if (!esPublica && !obtenerSesion()) {
      router.replace("/login");
    }
  }, [esPublica, pathname, router]);

  if (esPublica) {
    return <div className="min-h-screen">{children}</div>;
  }

  return (
    <>
      <main
        className={`min-h-screen px-6 py-8 transition-[margin] duration-200 sm:px-10 ${
          navbarOculto ? "ml-0" : "ml-56"
        }`}
      >
        <div className="mx-auto w-full max-w-6xl">
          {children}
        </div>
      </main>

      <Navbar oculto={navbarOculto} onToggle={() => setNavbarOculto((v) => !v)} />
    </>
  );
}

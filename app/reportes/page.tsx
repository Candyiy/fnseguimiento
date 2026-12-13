"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import Paginacion from "@/components/Paginacion";
import { obtenerSesion, type SesionUsuario } from "@/lib/sesion";

const PLAZO_HORAS = 48;
const PLAZO_MS = PLAZO_HORAS * 60 * 60 * 1000;

interface FilaReporte {
  id_derivacion: string;
  id_hoja_ruta: string;
  numero_ruta: string;
  procedencia: string;
  hoja_fecha: string;
  fecha: string;
  hora: string;
  tarea: string;
  comentario: string | null;
  estado: string;
  registrado_por: string;
  cargos: string;
  usuarios: string;
}

function formatearFecha(fecha: string) {
  if (!fecha) return "—";

  const date = new Date(fecha);

  if (Number.isNaN(date.getTime())) return fecha;

  return date.toLocaleDateString("es-BO");
}

export default function ReportesPage() {
  const router = useRouter();

  const [sesion, setSesion] = useState<SesionUsuario | null>(null);

  const [filas, setFilas] = useState<FilaReporte[]>([]);
  const [cargando, setCargando] = useState(true);

  const [ahora, setAhora] = useState(() => Date.now());

  const [pagina, setPagina] = useState(1);
  const porPagina = 10;

  useEffect(() => {
    setSesion(obtenerSesion());

    fetch("/api/reportes")
      .then((res) => res.json())
      .then((data) => setFilas(Array.isArray(data) ? data : []))
      .catch(() => setFilas([]))
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    const intervalo = setInterval(() => setAhora(Date.now()), 60000);

    return () => clearInterval(intervalo);
  }, []);

  useEffect(() => {
    if (sesion && sesion.rol === "CLIENTE") {
      router.replace("/derivaciones");
    }
  }, [sesion, router]);

  const idsVencidas = useMemo(() => {
    const ultimaPorHoja = new Map<string, FilaReporte>();

    for (const fila of filas) {
      const actual = ultimaPorHoja.get(fila.id_hoja_ruta);
      const fechaFila = new Date(fila.fecha).getTime();

      if (!actual || fechaFila > new Date(actual.fecha).getTime()) {
        ultimaPorHoja.set(fila.id_hoja_ruta, fila);
      }
    }

    const vencidas = new Set<string>();

    for (const fila of ultimaPorHoja.values()) {
      const creado = new Date(fila.fecha).getTime();

      if (!Number.isNaN(creado) && ahora - creado > PLAZO_MS) {
        vencidas.add(fila.id_derivacion);
      }
    }

    return vencidas;
  }, [filas, ahora]);

  const paginaActual = Math.min(
    pagina,
    Math.ceil(filas.length / porPagina) || 1
  );

  const filasPagina = filas.slice(
    (paginaActual - 1) * porPagina,
    paginaActual * porPagina
  );

  function esVencida(fila: FilaReporte) {
    return idsVencidas.has(fila.id_derivacion);
  }

  async function construirPDF() {
    const { default: jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");

    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });

    doc.setFontSize(14);
    doc.text("EMAP - Reporte de Derivaciones", 14, 14);

    doc.setFontSize(9);
    doc.text(`Generado: ${new Date().toLocaleString("es-BO")}`, 14, 20);
    doc.text(
      `Total: ${filas.length} derivaciones — Vencidas (+${PLAZO_HORAS} h): ${idsVencidas.size}`,
      14,
      25
    );

    const body = filas.map((fila) => [
      fila.numero_ruta,
      fila.procedencia,
      formatearFecha(fila.fecha),
      fila.hora,
      fila.tarea,
      fila.cargos,
      fila.usuarios,
      fila.estado,
      esVencida(fila) ? `Vencida (+${PLAZO_HORAS} h)` : "En plazo"
    ]);

    autoTable(doc, {
      startY: 30,
      head: [[
        "N° Ruta",
        "Procedencia",
        "Fecha",
        "Hora",
        "Tarea",
        "Cargo(s)",
        "Usuario(s)",
        "Estado",
        "Situación"
      ]],
      body,
      styles: { fontSize: 8, cellPadding: 2, overflow: "linebreak" },
      headStyles: { fillColor: [37, 99, 235], textColor: 255 },
      columnStyles: {
        0: { cellWidth: 22 },
        2: { cellWidth: 20 },
        3: { cellWidth: 16 },
        7: { cellWidth: 20 },
        8: { cellWidth: 24 }
      },
      didParseCell: (data: any) => {
        if (data.section !== "body") return;

        const fila = filas[data.row.index];

        if (fila && esVencida(fila)) {
          data.cell.styles.textColor = [185, 28, 28];
          data.cell.styles.fillColor = [254, 226, 226];
        }
      }
    });

    return doc;
  }

  async function descargarPDF() {
    const doc = await construirPDF();
    doc.save("reporte-derivaciones.pdf");
  }

  async function imprimirPDF() {
    const doc = await construirPDF();
    doc.autoPrint();
    window.open(doc.output("bloburl"), "_blank");
  }

  return (
    <div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

        <div>
          <h1 className="text-2xl font-bold">
            Reporte de Derivaciones
          </h1>

          <p className="mt-1 text-sm text-gray-600">
            Total: {filas.length} — Vencidas (+{PLAZO_HORAS} h):{" "}
            <span className="font-semibold text-red-700">
              {idsVencidas.size}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap gap-3">

          <button
            onClick={descargarPDF}
            disabled={filas.length === 0}
            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
          >
            Descargar PDF
          </button>

          <button
            onClick={imprimirPDF}
            disabled={filas.length === 0}
            className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700 disabled:opacity-50"
          >
            Imprimir
          </button>

        </div>

      </div>

      {cargando ? (
        <p className="py-8 text-center text-gray-600">
          Cargando...
        </p>
      ) : filas.length === 0 ? (
        <p className="py-8 text-center text-gray-600">
          No hay derivaciones registradas
        </p>
      ) : (
        <>
          <div className="overflow-x-auto">

            <table className="w-full border text-sm">

              <thead>
                <tr className="border-b bg-gray-100">
                  <th className="p-3 text-left">N° Ruta</th>
                  <th className="p-3 text-left">Procedencia</th>
                  <th className="p-3 text-left">Fecha</th>
                  <th className="p-3 text-left">Hora</th>
                  <th className="p-3 text-left">Tarea</th>
                  <th className="p-3 text-left">Cargo(s)</th>
                  <th className="p-3 text-left">Usuario(s)</th>
                  <th className="p-3 text-left">Estado</th>
                  <th className="p-3 text-left">Situación</th>
                </tr>
              </thead>

              <tbody>

                {filasPagina.map((fila) => {
                  const vencida = esVencida(fila);

                  return (
                    <tr
                      key={fila.id_derivacion}
                      className={`border-b ${vencida ? "bg-red-100 text-red-700" : ""}`}
                    >

                      <td className="p-3">
                        {fila.numero_ruta}
                      </td>

                      <td className="p-3">
                        {fila.procedencia}
                      </td>

                      <td className="whitespace-nowrap p-3">
                        {formatearFecha(fila.fecha)}
                      </td>

                      <td className="whitespace-nowrap p-3">
                        {fila.hora}
                      </td>

                      <td className="p-3">
                        {fila.tarea}
                      </td>

                      <td className="p-3">
                        {fila.cargos}
                      </td>

                      <td className="p-3">
                        {fila.usuarios}
                      </td>

                      <td className="p-3">
                        {fila.estado}
                      </td>

                      <td className="p-3">
                        {vencida ? (
                          <span className="font-semibold">
                            Vencida (+{PLAZO_HORAS} h)
                          </span>
                        ) : (
                          "En plazo"
                        )}
                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>

          <Paginacion
            totalItems={filas.length}
            pagina={pagina}
            porPagina={porPagina}
            onChange={setPagina}
          />
        </>
      )}

    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import Paginacion from "@/components/Paginacion";
import { obtenerSesion, type SesionUsuario } from "@/lib/sesion";

const PLAZO_HORAS = 48;
const PLAZO_MS = PLAZO_HORAS * 60 * 60 * 1000;

const OPCIONES_TAREA = [
  "Agradecer",
  "Archivar",
  "Asistir",
  "Circularizar",
  "Comentario y sugerencia",
  "Coordinar",
  "Cumplir",
  "Dar Curso",
  "Efectué seguimiento",
  "Felicitar",
  "Informe",
  "Inspección",
  "Investigar",
  "No dar curso",
  "Para su conocimiento",
  "Prepare respuesta para mi firma",
  "Resolver",
  "Responder",
  "Reunión en mi despacho",
  "Solicitar",
  "Urgente",
  "Tome Acción necesaria",
  "Certificación Presupuestaria",
  "Corregir",
  "Subsane Observación",
  "Para su atención",
  "Comentario"
];

export default function DerivacionesHojaPage() {

  const params = useParams();
  const idHojaRuta = String(params.id);

  const [hoja, setHoja] = useState<any | null>(null);
  const [derivaciones, setDerivaciones] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  const [modalNueva, setModalNueva] = useState(false);
  const [tareas, setTareas] = useState<string[]>([]);
  const [buscarTarea, setBuscarTarea] = useState("");
  const [comentario, setComentario] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [buscarCargo, setBuscarCargo] = useState("");

  const [cargos, setCargos] = useState<any[]>([]);
  const [cargosSeleccionados, setCargosSeleccionados] = useState<string[]>([]);
  const [usuariosPorCargo, setUsuariosPorCargo] = useState<Record<string, any[]>>({});
  const [usuarios, setUsuarios] = useState<any[]>([]);

  const [modalTerminar, setModalTerminar] = useState(false);
  const [terminando, setTerminando] = useState(false);
  const [terminada, setTerminada] = useState(false);

  const [pagina, setPagina] = useState(1);
  const porPagina = 5;

  const [misCargos, setMisCargos] = useState<string[]>([]);
  const [sesion, setSesion] = useState<SesionUsuario | null>(null);
  const [respondiendoId, setRespondiendoId] = useState<string | null>(null);

  const [ahora, setAhora] = useState(() => Date.now());

  const derivacionesOrdenadas = [...derivaciones].sort((a, b) => {
    const fechaA = new Date(a.creado_en).getTime();
    const fechaB = new Date(b.creado_en).getTime();

    if (fechaA !== fechaB) {
      return fechaB - fechaA;
    }

    return b.id_derivacion.localeCompare(a.id_derivacion);
  });

  const paginaActualDerivaciones = Math.min(
    pagina,
    Math.ceil(derivacionesOrdenadas.length / porPagina) || 1
  );

  const derivacionesPagina = derivacionesOrdenadas.slice(
    (paginaActualDerivaciones - 1) * porPagina,
    paginaActualDerivaciones * porPagina
  );

  const cargoSeleccionadoId = cargosSeleccionados.length > 0
    ? cargosSeleccionados[0]
    : null;

  const cargoSeleccionado = cargos.find((c) => c.id_cargo === cargoSeleccionadoId) || null;

  const usuariosCargoSeleccionado = cargoSeleccionadoId
    ? usuariosPorCargo[cargoSeleccionadoId] || []
    : [];

  const tareasFiltradas = OPCIONES_TAREA.filter(
    (opcion) =>
      opcion.toLowerCase().includes(buscarTarea.trim().toLowerCase()) &&
      !tareas.some((t) => t.toLowerCase() === opcion.toLowerCase())
  );

  const cargosFiltrados = cargos.filter((cargo) =>
    String(cargo.titulo || "")
      .toLowerCase()
      .includes(buscarCargo.trim().toLowerCase())
  );

  function cargarDerivaciones() {
    if (!idHojaRuta) return;

    fetch(`/api/derivaciones?id_hoja_ruta=${idHojaRuta}`)
      .then((res) => res.json())
      .then((data) => setDerivaciones(Array.isArray(data) ? data : []));
  }

  function cargarHoja() {
    if (!idHojaRuta) return;

    fetch("/api/hojas-ruta")
      .then((res) => res.json())
      .then((data) => {
        const lista = Array.isArray(data) ? data : [];
        const encontrada = lista.find((h: any) => h.id_hoja_ruta === idHojaRuta) || null;

        setHoja(encontrada);
        setTerminada(
          encontrada && (encontrada.estado === "FINALIZADA" || encontrada.estado === "ANULADA")
            ? true
            : false
        );
      });
  }

  useEffect(() => {
    if (!idHojaRuta) return;

    fetch("/api/cargos")
      .then((res) => res.json())
      .then((data) => setCargos(Array.isArray(data) ? data : []));

    fetch("/api/usuarios")
      .then((res) => res.json())
      .then((data) => setUsuarios(Array.isArray(data) ? data : []));

    const sesionActual = obtenerSesion();

    if (sesionActual?.id_usuario) {
      fetch(`/api/usuarios/${sesionActual.id_usuario}/cargos`)
        .then((res) => res.json())
        .then((data) => {
          setMisCargos(Array.isArray(data) ? data : []);
          setSesion(sesionActual);
        })
        .catch(() => {
          setMisCargos([]);
          setSesion(sesionActual);
        });
    }

    Promise.all([
      fetch("/api/hojas-ruta").then((res) => res.json()),
      fetch(`/api/derivaciones?id_hoja_ruta=${idHojaRuta}`).then((res) => res.json())
    ])
      .then(([hojas, derivacionesData]) => {
        const lista = Array.isArray(hojas) ? hojas : [];
        const encontrada = lista.find((h: any) => h.id_hoja_ruta === idHojaRuta) || null;

        setHoja(encontrada);
        setTerminada(
          encontrada && (encontrada.estado === "FINALIZADA" || encontrada.estado === "ANULADA")
            ? true
            : false
        );
        setDerivaciones(Array.isArray(derivacionesData) ? derivacionesData : []);
      })
      .finally(() => setCargando(false));
  }, [idHojaRuta]);

  useEffect(() => {
    const intervalo = setInterval(() => setAhora(Date.now()), 60000);

    return () => clearInterval(intervalo);
  }, []);

  function esDerivacionVencida(derivacion: any) {
    if (!derivacion.creado_en) return false;

    const creado = new Date(derivacion.creado_en).getTime();

    const tienePosterior = derivaciones.some((otra) => {
      if (otra.id_derivacion === derivacion.id_derivacion) return false;

      const otraCreado = new Date(otra.creado_en).getTime();

      return (
        otraCreado > creado ||
        (otraCreado === creado &&
          otra.id_derivacion.localeCompare(derivacion.id_derivacion) > 0)
      );
    });

    if (tienePosterior) return false;

    return ahora - creado > PLAZO_MS;
  }

  function abrirNueva() {
    setTareas([]);
    setBuscarTarea("");
    setBuscarCargo("");
    setComentario("");
    setCargosSeleccionados([]);
    setModalNueva(true);
  }

  function agregarTarea(valor: string) {
    const texto = valor.trim();

    if (!texto) return;

    setTareas((actual) =>
      actual.some((t) => t.toLowerCase() === texto.toLowerCase())
        ? actual
        : [...actual, texto]
    );

    setBuscarTarea("");
  }

  function quitarTarea(valor: string) {
    setTareas((actual) => actual.filter((t) => t !== valor));
  }

  function alternarCargo(idCargo: string) {
    setCargosSeleccionados((actual) =>
      actual.includes(idCargo) ? [] : [idCargo]
    );

    fetch(`/api/cargos/${idCargo}/usuarios`)
      .then((res) => res.json())
      .then((data) => {
        setUsuariosPorCargo((prev) => ({
          ...prev,
          [idCargo]: Array.isArray(data) ? data : []
        }));
      });
  }

  function nombreUsuarioCargo(usuario: any) {
    return `${usuario.nombre} ${usuario.paterno || ""} ${usuario.materno || ""}`.trim();
  }

  function nombreCargos(derivacion: any) {
    const filas = derivacion.derivacion_cargo || [];

    const titulos = filas
      .map((fila: any) => fila.cargo?.titulo)
      .filter(Boolean);

    return titulos.length > 0 ? titulos.join(", ") : "Sin cargos";
  }

  function idsCargosDerivacion(derivacion: any): string[] {
    const filas = derivacion.derivacion_cargo || [];

    return filas
      .map((fila: any) => fila.cargo?.id_cargo)
      .filter(Boolean);
  }

  function puedeResponder(derivacion: any): boolean {
    if (derivacion.estado !== "PENDIENTE") return false;

    if (sesion?.rol === "ADMIN" || sesion?.rol === "SUPERADMIN") return true;
    if (sesion?.rol === "CLIENTE") return true;

    return idsCargosDerivacion(derivacion).some((idCargo) =>
      misCargos.includes(idCargo)
    );
  }

  async function responderDerivacion(
    idDerivacion: string,
    estado: "EN_PROCESO" | "OBSERVADA"
  ) {
    try {
      setRespondiendoId(idDerivacion);

      const response = await fetch(`/api/derivaciones/${idDerivacion}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "No se pudo actualizar la derivación");
      }

      setDerivaciones((actual) =>
        actual.map((d) =>
          d.id_derivacion === idDerivacion ? { ...d, estado } : d
        )
      );
    } catch (error: any) {
      alert(error.message);
    } finally {
      setRespondiendoId(null);
    }
  }

  function nombreUsuario(idUsuario: string) {
    const usuario = usuarios.find((u) => u.id_usuario === idUsuario);

    if (usuario) {
      return `${usuario.nombre} ${usuario.paterno || ""} ${usuario.materno || ""}`.trim();
    }

    return String(idUsuario);
  }

  async function guardarDerivacion() {
    const tareasFinales = [...tareas];
    const pendiente = buscarTarea.trim();

    if (
      pendiente &&
      !tareasFinales.some((t) => t.toLowerCase() === pendiente.toLowerCase())
    ) {
      tareasFinales.push(pendiente);
    }

    if (tareasFinales.length === 0) {
      alert("Debes agregar al menos una tarea");
      return;
    }

    if (cargosSeleccionados.length === 0) {
      alert("Debes elegir al menos un cargo");
      return;
    }

    try {
      setGuardando(true);

      const response = await fetch("/api/derivaciones", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tarea: tareasFinales.join(", "),
          comentario: comentario || null,
          id_hoja_ruta: idHojaRuta,
          estado: "PENDIENTE"
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "No se pudo guardar");
      }

      const derivacionCreada = await response.json();

      const responseCargos = await fetch(
        `/api/derivaciones/${derivacionCreada.id_derivacion}/cargos`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: cargosSeleccionados })
        }
      );

      if (!responseCargos.ok) {
        const data = await responseCargos.json();
        throw new Error(data.error || "No se pudieron guardar los cargos");
      }

      setModalNueva(false);
      cargarDerivaciones();
      setPagina(1);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setGuardando(false);
    }
  }

  async function terminarHoja() {
    try {
      setTerminando(true);

      const response = await fetch(`/api/hojas-ruta/${idHojaRuta}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: "FINALIZADA" })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "No se pudo finalizar");
      }

      if (hoja) {
        setHoja({ ...hoja, estado: "FINALIZADA" });
      }
      setTerminada(true);
      setModalTerminar(false);
      setPagina(1);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setTerminando(false);
    }
  }

  const hojaTerminada = terminada
    || Boolean(hoja && (hoja.estado === "FINALIZADA" || hoja.estado === "ANULADA"));

  return (
    <div>

      <div className="mb-6 flex items-center justify-between">

        <div>
          <h1 className="text-2xl font-bold">
            Derivaciones
          </h1>

          {hoja && (
            <p className="mt-1 text-gray-600">
              Hoja de ruta <span className="font-bold">{hoja.numero_ruta}</span>{" "}
              — {hoja.procedencia} — {hoja.fecha} — {hoja.estado}
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-3">

          {!hojaTerminada && (
            <button
              onClick={abrirNueva}
              className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
            >
              Nueva Derivación
            </button>
          )}

          {!hojaTerminada && (
            <button
              onClick={() => setModalTerminar(true)}
              className="rounded bg-green-600 px-4 py-2 text-white hover:bg-green-700"
            >
              Terminar
            </button>
          )}

          <Link
            href="/derivaciones"
            className="rounded border px-4 py-2 hover:bg-gray-100"
          >
            Volver
          </Link>

        </div>

      </div>

      {cargando ? (
        <p className="py-8 text-center text-gray-600">
          Cargando...
        </p>
      ) : derivaciones.length === 0 ? (
        <p className="py-8 text-center text-gray-600">
          Esta hoja de ruta no tiene derivaciones registradas
        </p>
      ) : (
        <table className="w-full border">

          <thead>
            <tr className="border-b bg-gray-100">

              <th className="p-3 text-left">
                Tarea
              </th>

              <th className="p-3 text-left">
                Cargo(s)
              </th>

              <th className="p-3 text-left">
                Comentario
              </th>

              <th className="p-3 text-left">
                Estado
              </th>

              <th className="p-3 text-left">
                Acciones
              </th>

            </tr>
          </thead>

          <tbody>

            {derivacionesPagina.map((derivacion) => {
              const vencida = esDerivacionVencida(derivacion);

              return (
              <tr
                key={derivacion.id_derivacion}
                className={`border-b ${vencida ? "bg-red-100" : ""}`}
              >

                <td className="p-3">
                  {derivacion.tarea}
                </td>

                <td className="p-3">
                  {nombreCargos(derivacion)}
                </td>

                <td className="p-3">
                  {derivacion.comentario}
                </td>

                <td className="p-3">
                  <div>{derivacion.estado}</div>

                  {vencida && (
                    <div className="mt-1 text-xs font-semibold text-red-700">
                      No derivó: plazo de {PLAZO_HORAS} h vencido
                    </div>
                  )}
                </td>

                <td className="p-3">
                  {puedeResponder(derivacion) ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          responderDerivacion(derivacion.id_derivacion, "EN_PROCESO")
                        }
                        disabled={respondiendoId === derivacion.id_derivacion}
                        className="rounded bg-green-600 px-3 py-1 text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        Aceptar
                      </button>

                      <button
                        onClick={() =>
                          responderDerivacion(derivacion.id_derivacion, "OBSERVADA")
                        }
                        disabled={respondiendoId === derivacion.id_derivacion}
                        className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Rechazar
                      </button>
                    </div>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </td>

              </tr>
              );
            })}

</tbody>

          </table>
        )}

        {!cargando && derivacionesOrdenadas.length > 0 && (
          <Paginacion
            totalItems={derivacionesOrdenadas.length}
            pagina={pagina}
            porPagina={porPagina}
            onChange={setPagina}
          />
        )}

      {modalTerminar && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">

          <div className="w-full max-w-sm rounded border bg-white p-6 text-gray-900">

            <p className="mb-6 text-center">
              ¿Estás seguro que quieres terminar esta hoja de ruta?
            </p>

            <div className="flex justify-center gap-3">

              <button
                onClick={() => setModalTerminar(false)}
                disabled={terminando}
                className="rounded border px-6 py-2 hover:bg-gray-100 disabled:opacity-50"
              >
                No
              </button>

              <button
                onClick={terminarHoja}
                disabled={terminando}
                className="rounded bg-green-600 px-6 py-2 text-white hover:bg-green-700 disabled:opacity-50"
              >
                {terminando ? "Procesando..." : "Sí"}
              </button>

            </div>

          </div>

        </div>
      )}

      {modalNueva && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">

          <div className="w-full max-w-md rounded border bg-white p-6 text-gray-900">

            <h2 className="mb-4 text-xl font-bold">
              Nueva Derivación
            </h2>

            <h2 className="mb-2 text-base font-semibold text-gray-700">
              {cargoSeleccionado
                ? `${cargoSeleccionado.titulo}${
                    usuariosCargoSeleccionado.length > 0
                      ? ` → ${usuariosCargoSeleccionado
                          .map(nombreUsuarioCargo)
                          .join(", ")}`
                      : ""
                  }`
                : "Selecciona un cargo destinatario"}
            </h2>

            <div className="flex flex-col gap-3">

              <div>
                <p className="mb-2 text-sm font-medium">
                  Tareas
                </p>

                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Escribe o selecciona una tarea..."
                    value={buscarTarea}
                    onChange={(e) => setBuscarTarea(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        agregarTarea(buscarTarea);
                      }
                    }}
                    className="flex-1 rounded border bg-white p-2 text-gray-900 placeholder:text-gray-500"
                  />

                  <button
                    type="button"
                    onClick={() => agregarTarea(buscarTarea)}
                    className="rounded border px-3 py-2 hover:bg-gray-100"
                  >
                    Agregar
                  </button>
                </div>

                {tareas.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {tareas.map((t) => (
                      <span
                        key={t}
                        className="flex items-center gap-2 rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-800"
                      >
                        {t}

                        <button
                          type="button"
                          onClick={() => quitarTarea(t)}
                          title="Quitar"
                          className="text-blue-600 hover:text-blue-900"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                {tareasFiltradas.length > 0 && (
                  <div className="mt-2 max-h-32 overflow-y-auto rounded border">
                    {tareasFiltradas.map((opcion) => (
                      <button
                        key={opcion}
                        type="button"
                        onClick={() => agregarTarea(opcion)}
                        className="block w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100"
                      >
                        {opcion}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <textarea
                rows={4}
                placeholder="Comentario (opcional)"
                value={comentario}
                onChange={(e) => setComentario(e.target.value)}
                className="rounded border bg-white p-2 text-gray-900 placeholder:text-gray-500"
              />

              <div>
                <p className="mb-2 text-sm font-medium">
                  Cargos destinatarios
                </p>

                <input
                  type="text"
                  placeholder="Buscar cargo destinatario..."
                  value={buscarCargo}
                  onChange={(e) => setBuscarCargo(e.target.value)}
                  className="mb-2 w-full rounded border bg-white p-2 text-gray-900 placeholder:text-gray-500"
                />

                {cargos.length === 0 ? (
                  <p className="text-sm text-gray-600">
                    No hay cargos registrados
                  </p>
                ) : cargosFiltrados.length === 0 ? (
                  <p className="text-sm text-gray-600">
                    No se encontraron cargos
                  </p>
                ) : (
                  <div className="flex max-h-40 flex-col gap-2 overflow-y-auto rounded border p-2">

                    {cargosFiltrados.map((cargo) => {

                      const seleccionado = cargosSeleccionados.includes(cargo.id_cargo);
                      const usuariosCargo = usuariosPorCargo[cargo.id_cargo] || [];

                      return (
                        <div key={cargo.id_cargo}>

                          <label className="flex cursor-pointer items-center gap-2">
                            <input
                              type="radio"
                              name="cargoDestinatario"
                              checked={seleccionado}
                              onChange={() => alternarCargo(cargo.id_cargo)}
                            />

                            <span>
                              {cargo.titulo}
                            </span>
                          </label>

                          {seleccionado && usuariosCargo.length > 0 && (
                                <p className="pl-6 text-xs text-gray-600">
                                  {`Usuarios: ${usuariosCargo
                                    .map(nombreUsuarioCargo)
                                    .join(", ")}`}
                                </p>
                              )}

                        </div>
                      );
                    })}

                  </div>
                )}
              </div>

            </div>

            <div className="mt-6 flex justify-end gap-3">

              <button
                onClick={() => setModalNueva(false)}
                disabled={guardando}
                className="rounded border px-4 py-2 hover:bg-gray-100 disabled:opacity-50"
              >
                Cancelar
              </button>

              <button
                onClick={guardarDerivacion}
                disabled={guardando}
                className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {guardando ? "Guardando..." : "Guardar"}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

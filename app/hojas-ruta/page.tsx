"use client";

import { useEffect, useState } from "react";
import Paginacion from "@/components/Paginacion";
import { obtenerSesion } from "@/lib/sesion";
import { soloTexto, soloTextoNumero } from "@/lib/validacion";

function fechaHoy() {
  const hoy = new Date();
  const year = hoy.getFullYear();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");

  return `${year}-${mes}-${dia}`;
}

const hojaInicial = {
  numero_ruta: "",
  fecha: fechaHoy(),
  procedencia: "",
  referencia: ""
};

export default function HojasRutaPage() {

  const [hojas, setHojas] = useState<any[]>([]);
  const [sesion, setSesion] = useState<any | null>(null);

  const [modalNueva, setModalNueva] = useState(false);
  const [editando, setEditando] = useState<any | null>(null);
  const [form, setForm] = useState(hojaInicial);
  const [guardando, setGuardando] = useState(false);

  const [hojaBorrar, setHojaBorrar] = useState<any | null>(null);
  const [borrando, setBorrando] = useState(false);

  const [buscarNumero, setBuscarNumero] = useState("");
  const [buscarFecha, setBuscarFecha] = useState("");
  const [buscarUsuario, setBuscarUsuario] = useState("");
  const [usuarios, setUsuarios] = useState<any[]>([]);

  const [filtros, setFiltros] = useState({
    numero: "",
    fecha: "",
    usuario: ""
  });

  const [pagina, setPagina] = useState(1);
  const porPagina = 5;

  function cargarHojas() {
    fetch("/api/hojas-ruta")
      .then((res) => res.json())
      .then((data) => setHojas(data));
  }

  useEffect(() => {
    setSesion(obtenerSesion());

    fetch("/api/usuarios")
      .then((res) => res.json())
      .then((data) => setUsuarios(data));
  }, []);

  function nombreUsuario(idUsuario: string) {
    const usuario = usuarios.find((u) => u.id_usuario === idUsuario);

    if (usuario) {
      return nombreCompleto(usuario);
    }

    return String(idUsuario);
  }

  function nombreCompleto(usuario: any) {
    return `${usuario.nombre || ""} ${usuario.paterno || ""} ${usuario.materno || ""}`
      .replace(/\s+/g, " ")
      .trim();
  }

  const clientes = usuarios.filter((usuario) => usuario.rol === "CLIENTE");

  const puedeGestionar =
    sesion?.rol === "ADMIN" || sesion?.rol === "SUPERADMIN";

  const hojasFiltradas = hojas.filter((hoja) => {
    const coincideNumero = hoja.numero_ruta
      .toLowerCase()
      .includes(filtros.numero.trim().toLowerCase());

    const coincideFecha = !filtros.fecha || hoja.fecha === filtros.fecha;

    const coincideUsuario = !filtros.usuario.trim()
      || nombreUsuario(hoja.id_usuario)
          .toLowerCase()
          .includes(filtros.usuario.trim().toLowerCase());

    return coincideNumero && coincideFecha && coincideUsuario;
  });

  const paginaActualHojas = Math.min(
    pagina,
    Math.ceil(hojasFiltradas.length / porPagina) || 1
  );

  const hojasPagina = hojasFiltradas.slice(
    (paginaActualHojas - 1) * porPagina,
    paginaActualHojas * porPagina
  );

  useEffect(() => {
    cargarHojas();
  }, []);

  function abrirNueva() {
    setEditando(null);
    setForm(hojaInicial);
    setModalNueva(true);
  }

  function abrirEditar(hoja: any) {
    setEditando(hoja);
    setForm({
      numero_ruta: hoja.numero_ruta || "",
      fecha: hoja.fecha || fechaHoy(),
      procedencia: hoja.procedencia || "",
      referencia: hoja.referencia || ""
    });
    setModalNueva(true);
  }

  function cerrarModal() {
    setModalNueva(false);
    setEditando(null);
    setForm(hojaInicial);
  }

  async function guardarHoja() {
    if (!form.numero_ruta.trim() || !form.fecha || !form.procedencia.trim()) {
      alert("Número, fecha y procedencia son obligatorios");
      return;
    }

    if (!editando && form.fecha < fechaHoy()) {
      alert("La fecha no puede ser anterior a hoy");
      return;
    }

    try {
      setGuardando(true);

      const body = editando
        ? {
            numero_ruta: form.numero_ruta,
            fecha: form.fecha,
            procedencia: form.procedencia,
            referencia: form.referencia || null
          }
        : {
            numero_ruta: form.numero_ruta,
            fecha: form.fecha,
            procedencia: form.procedencia,
            referencia: form.referencia || null,
            id_usuario: obtenerSesion()?.id_usuario,
            estado: "EN_PROCESO"
          };

      const response = await fetch(
        editando ? `/api/hojas-ruta/${editando.id_hoja_ruta}` : "/api/hojas-ruta",
        {
          method: editando ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "No se pudo guardar");
      }

      cerrarModal();
      cargarHojas();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarBorrado() {
    if (!hojaBorrar) return;

    try {
      setBorrando(true);

      const response = await fetch(`/api/hojas-ruta/${hojaBorrar.id_hoja_ruta}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "No se pudo eliminar");
      }

      setHojaBorrar(null);
      cargarHojas();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setBorrando(false);
    }
  }

  return (
    <div>

      <div className="mb-6 flex items-center justify-between">

        <h1 className="text-2xl font-bold">
          Hojas de Ruta
        </h1>

        <button
          onClick={abrirNueva}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Nueva Hoja de Ruta
        </button>

      </div>

      <div className="mb-4 flex flex-wrap items-end gap-3">

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">
            Número de ruta
          </label>

          <input
            type="text"
            placeholder="Buscar por número..."
            value={buscarNumero}
            onChange={(e) => setBuscarNumero(soloTextoNumero(e.target.value))}
            className="rounded border bg-white p-2 text-gray-900 placeholder:text-gray-500"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">
            Fecha
          </label>

          <input
            type="date"
            value={buscarFecha}
            onChange={(e) => setBuscarFecha(e.target.value)}
            className="rounded border bg-white p-2 text-gray-900 placeholder:text-gray-500"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">
            Usuario
          </label>

          <input
            type="text"
            placeholder="Buscar por usuario..."
            value={buscarUsuario}
            onChange={(e) => setBuscarUsuario(soloTexto(e.target.value))}
            className="rounded border bg-white p-2 text-gray-900 placeholder:text-gray-500"
          />
        </div>

        <button
          onClick={() => {
            setFiltros({
              numero: buscarNumero,
              fecha: buscarFecha,
              usuario: buscarUsuario
            });
            setPagina(1);
          }}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Buscar
        </button>

        {(buscarNumero || buscarFecha || buscarUsuario || filtros.numero || filtros.fecha || filtros.usuario) && (
          <button
            onClick={() => {
              setBuscarNumero("");
              setBuscarFecha("");
              setBuscarUsuario("");
              setFiltros({ numero: "", fecha: "", usuario: "" });
              setPagina(1);
            }}
            className="rounded border px-4 py-2 hover:bg-gray-100"
          >
            Limpiar
          </button>
        )}

      </div>

      <table className="w-full border">

        <thead>
          <tr className="border-b bg-gray-100">

            <th className="p-3 text-left">
              Número
            </th>

            <th className="p-3 text-left">
              Fecha
            </th>

            <th className="p-3 text-left">
              Procedencia
            </th>

            <th className="p-3 text-left">
              Usuario
            </th>

            <th className="p-3 text-left">
              Estado
            </th>

            {puedeGestionar && (
              <th className="p-3 text-left">
                Acciones
              </th>
            )}

          </tr>
        </thead>

        <tbody>

          {hojasFiltradas.length === 0 && (
            <tr className="border-b">
              <td colSpan={puedeGestionar ? 6 : 5} className="p-3 text-center text-gray-600">
                No se encontraron hojas de ruta
              </td>
            </tr>
          )}

          {hojasPagina.map((hoja) => (
            <tr
              key={hoja.id_hoja_ruta}
              className="border-b"
            >

              <td className="p-3">
                {hoja.numero_ruta}
              </td>

              <td className="p-3">
                {hoja.fecha}
              </td>

              <td className="p-3">
                {hoja.procedencia}
              </td>

              <td className="p-3">
                {nombreUsuario(hoja.id_usuario)}
              </td>

              <td className="p-3">
                {hoja.estado}
              </td>

              {puedeGestionar && (
                <td className="p-3">
                  <div className="flex gap-2">

                    <button
                      onClick={() => abrirEditar(hoja)}
                      className="rounded bg-yellow-500 px-3 py-1 text-white hover:bg-yellow-600"
                    >
                      Editar
                    </button>

                    <button
                      onClick={() => setHojaBorrar(hoja)}
                      className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
                    >
                      Eliminar
                    </button>

                  </div>
                </td>
              )}

            </tr>
          ))}

        </tbody>

      </table>

      <Paginacion
        totalItems={hojasFiltradas.length}
        pagina={pagina}
        porPagina={porPagina}
        onChange={setPagina}
      />

      {modalNueva && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">

          <div className="w-full max-w-md rounded border bg-white p-6 text-gray-900">

            <h2 className="mb-4 text-xl font-bold">
              {editando ? "Editar Hoja de Ruta" : "Nueva Hoja de Ruta"}
            </h2>

            <div className="flex flex-col gap-3">

              <input
                type="text"
                placeholder="Número de ruta"
                value={form.numero_ruta}
                onChange={(e) => setForm({ ...form, numero_ruta: soloTextoNumero(e.target.value) })}
                className="rounded border bg-white p-2 text-gray-900 placeholder:text-gray-500"
              />

              <input
                type="date"
                placeholder="Fecha"
                min={editando ? undefined : fechaHoy()}
                value={form.fecha}
                onChange={(e) => setForm({ ...form, fecha: e.target.value })}
                className="rounded border bg-white p-2 text-gray-900 placeholder:text-gray-500"
              />

              <select
                value={form.procedencia}
                onChange={(e) => setForm({ ...form, procedencia: e.target.value })}
                className="rounded border bg-white p-2 text-gray-900"
              >
                <option value="">
                  {clientes.length === 0
                    ? "No hay usuarios CLIENTE registrados"
                    : "Selecciona una procedencia"}
                </option>

                {clientes.map((cliente) => {
                  const nombre = nombreCompleto(cliente);

                  return (
                    <option key={cliente.id_usuario} value={nombre}>
                      {nombre}
                    </option>
                  );
                })}
              </select>

              <input
                type="text"
                placeholder="Referencia"
                value={form.referencia}
                onChange={(e) => setForm({ ...form, referencia: soloTexto(e.target.value) })}
                className="rounded border bg-white p-2 text-gray-900 placeholder:text-gray-500"
              />

            </div>

            <div className="mt-6 flex justify-end gap-3">

              <button
                onClick={cerrarModal}
                className="rounded border px-4 py-2 hover:bg-gray-100"
              >
                Cancelar
              </button>

              <button
                onClick={guardarHoja}
                disabled={guardando}
                className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {guardando ? "Guardando..." : "Guardar"}
              </button>

            </div>

          </div>

        </div>
      )}

      {hojaBorrar && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">

          <div className="w-full max-w-sm rounded border bg-white p-6 text-gray-900">

            <p className="mb-6 text-center">
              ¿Estás seguro que quieres eliminar la hoja de ruta{" "}
              <span className="font-bold">
                {hojaBorrar.numero_ruta}
              </span>
              ?
            </p>

            <div className="flex justify-center gap-3">

              <button
                onClick={() => setHojaBorrar(null)}
                disabled={borrando}
                className="rounded border px-6 py-2 hover:bg-gray-100 disabled:opacity-50"
              >
                No
              </button>

              <button
                onClick={confirmarBorrado}
                disabled={borrando}
                className="rounded bg-red-600 px-6 py-2 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {borrando ? "Procesando..." : "Sí"}
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}

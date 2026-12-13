"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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

export default function DerivacionesPage() {

  const [hojas, setHojas] = useState<any[]>([]);
  const [derivaciones, setDerivaciones] = useState<any[]>([]);

  const [modalNueva, setModalNueva] = useState(false);
  const [form, setForm] = useState(hojaInicial);
  const [guardando, setGuardando] = useState(false);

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

  useEffect(() => {
    fetch("/api/hojas-ruta")
      .then((res) => res.json())
      .then((data) => setHojas(data));

    fetch("/api/derivaciones")
      .then((res) => res.json())
      .then((data) => setDerivaciones(data));

    fetch("/api/usuarios")
      .then((res) => res.json())
      .then((data) => setUsuarios(data));
  }, []);

  function cargarHojas() {
    fetch("/api/hojas-ruta")
      .then((res) => res.json())
      .then((data) => setHojas(data));
  }

  async function guardarHoja() {
    if (!form.numero_ruta.trim() || !form.fecha || !form.procedencia.trim()) {
      alert("Número, fecha y procedencia son obligatorios");
      return;
    }

    if (form.fecha < fechaHoy()) {
      alert("La fecha no puede ser anterior a hoy");
      return;
    }

    try {
      setGuardando(true);

      const body = {
        numero_ruta: form.numero_ruta,
        fecha: form.fecha,
        procedencia: form.procedencia,
        referencia: form.referencia || null,
        id_usuario: obtenerSesion()?.id_usuario,
        estado: "EN_PROCESO"
      };

      const response = await fetch("/api/hojas-ruta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "No se pudo guardar");
      }

      setForm(hojaInicial);
      setModalNueva(false);
      cargarHojas();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setGuardando(false);
    }
  }

  function contarDerivaciones(idHojaRuta: string) {
    return derivaciones.filter((d) => d.id_hoja_ruta === idHojaRuta).length;
  }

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

  return (
    <div>

      <div className="mb-6 flex items-center justify-between">

        <h1 className="text-2xl font-bold">
          Derivaciones
        </h1>

        <button
          onClick={() => {
            setForm(hojaInicial);
            setModalNueva(true);
          }}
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

            <th className="p-3 text-left">
              Derivaciones
            </th>

            <th className="p-3 text-left">
              Acciones
            </th>

          </tr>
        </thead>

        <tbody>

          {hojasFiltradas.length === 0 && (
            <tr className="border-b">
              <td colSpan={7} className="p-3 text-center text-gray-600">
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

              <td className="p-3">
                {contarDerivaciones(hoja.id_hoja_ruta)}
              </td>

              <td className="p-3">
                <Link
                  href={`/derivaciones/${hoja.id_hoja_ruta}`}
                  className="inline-block rounded bg-blue-600 px-3 py-1 text-white hover:bg-blue-700"
                >
                  Ver derivaciones
                </Link>
              </td>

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
              Nueva Hoja de Ruta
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
                min={fechaHoy()}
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
                placeholder="Referencia (opcional)"
                value={form.referencia}
                onChange={(e) => setForm({ ...form, referencia: soloTexto(e.target.value) })}
                className="rounded border bg-white p-2 text-gray-900 placeholder:text-gray-500"
              />

            </div>

            <div className="mt-6 flex justify-end gap-3">

              <button
                onClick={() => setModalNueva(false)}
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

    </div>
  );
}

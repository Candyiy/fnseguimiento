"use client";

import { useEffect, useState } from "react";
import Paginacion from "@/components/Paginacion";
import { soloTexto } from "@/lib/validacion";

const cargoInicial = {
  titulo: "",
  estado: "ACTIVO"
};

export default function CargosPage() {

  const [cargos, setCargos] = useState<any[]>([]);

  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState<any | null>(null);
  const [form, setForm] = useState(cargoInicial);
  const [guardando, setGuardando] = useState(false);

  const [cargoBorrar, setCargoBorrar] = useState<any | null>(null);
  const [borrando, setBorrando] = useState(false);

  const [buscar, setBuscar] = useState("");
  const [buscarAplicado, setBuscarAplicado] = useState("");

  const [pagina, setPagina] = useState(1);
  const porPagina = 5;

  function cargarCargos() {
    fetch("/api/cargos")
      .then((res) => res.json())
      .then((data) => setCargos(data));
  }

  useEffect(() => {
    cargarCargos();
  }, []);

  function abrirNuevo() {
    setEditando(null);
    setForm(cargoInicial);
    setModal(true);
  }

  function abrirEditar(cargo: any) {
    setEditando(cargo);
    setForm({
      titulo: cargo.titulo || "",
      estado: cargo.estado || "ACTIVO"
    });
    setModal(true);
  }

  async function guardarCargo() {
    if (!form.titulo.trim()) {
      alert("El título es obligatorio");
      return;
    }

    try {
      setGuardando(true);

      const body = {
        titulo: form.titulo,
        estado: "ACTIVO"
      };

      const response = await fetch(
        editando
          ? `/api/cargos/${editando.id_cargo}`
          : "/api/cargos",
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

      setModal(false);
      setEditando(null);
      setForm(cargoInicial);
      cargarCargos();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarBorrado() {
    if (!cargoBorrar) return;

    try {
      setBorrando(true);

      const response = await fetch(`/api/cargos/${cargoBorrar.id_cargo}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "No se pudo eliminar");
      }

      setCargoBorrar(null);
      cargarCargos();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setBorrando(false);
    }
  }

  const cargosFiltrados = cargos.filter((cargo) =>
    cargo.titulo.toLowerCase().includes(buscarAplicado.trim().toLowerCase())
  );

  const paginaActualCargos = Math.min(
    pagina,
    Math.ceil(cargosFiltrados.length / porPagina) || 1
  );

  const cargosPagina = cargosFiltrados.slice(
    (paginaActualCargos - 1) * porPagina,
    paginaActualCargos * porPagina
  );

  return (
    <div>

      <div className="mb-6 flex items-center justify-between">

        <h1 className="text-2xl font-bold">
          Cargos 
        </h1>

        <button
          onClick={abrirNuevo}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Nuevo Cargo
        </button>

      </div>

      <div className="mb-4 flex flex-wrap items-end gap-3">

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">
            Título
          </label>

          <input
            type="text"
            placeholder="Buscar por título..."
            value={buscar}
            onChange={(e) => setBuscar(soloTexto(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setBuscarAplicado(buscar);
                setPagina(1);
              }
            }}
            className="rounded border bg-white p-2 text-gray-900 placeholder:text-gray-500"
          />
        </div>

        <button
          onClick={() => {
            setBuscarAplicado(buscar);
            setPagina(1);
          }}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          Buscar
        </button>

        {(buscar || buscarAplicado) && (
          <button
            onClick={() => {
              setBuscar("");
              setBuscarAplicado("");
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
              Título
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

          {cargosFiltrados.length === 0 && (
            <tr className="border-b">
              <td colSpan={3} className="p-3 text-center text-gray-600">
                No se encontraron cargos
              </td>
            </tr>
          )}

          {cargosPagina.map((cargo) => (
            <tr
              key={cargo.id_cargo}
              className="border-b"
            >
              <td className="p-3">
                {cargo.titulo}
              </td>

              <td className="p-3">
                {cargo.estado}
              </td>

              <td className="p-3">
                <div className="flex gap-2">

                  <button
                    onClick={() => abrirEditar(cargo)}
                    className="rounded bg-yellow-500 px-3 py-1 text-white hover:bg-yellow-600"
                  >
                    Editar
                  </button>

                  <button
                    onClick={() => setCargoBorrar(cargo)}
                    className="rounded bg-red-600 px-3 py-1 text-white hover:bg-red-700"
                  >
                    Borrar
                  </button>

                </div>
              </td>
            </tr>
          ))}

        </tbody>

      </table>

      <Paginacion
        totalItems={cargosFiltrados.length}
        pagina={pagina}
        porPagina={porPagina}
        onChange={setPagina}
      />

      {modal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">

          <div className="w-full max-w-md rounded border bg-white p-6 text-gray-900">

            <h2 className="mb-4 text-xl font-bold">
              {editando ? "Editar Cargo" : "Nuevo Cargo"}
            </h2>

            <div className="flex flex-col gap-3">

              <input
                type="text"
                placeholder="Título"
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: soloTexto(e.target.value) })}
                className="rounded border bg-white p-2 text-gray-900 placeholder:text-gray-500"
              />

            </div>

            <div className="mt-6 flex justify-end gap-3">

              <button
                onClick={() => {
                  setModal(false);
                  setEditando(null);
                  setForm(cargoInicial);
                }}
                className="rounded border px-4 py-2 hover:bg-gray-100"
              >
                Cancelar
              </button>

              <button
                onClick={guardarCargo}
                disabled={guardando}
                className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {guardando ? "Guardando..." : "Guardar"}
              </button>

            </div>

          </div>

        </div>
      )}

      {cargoBorrar && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/50">

          <div className="w-full max-w-sm rounded border bg-white p-6 text-gray-900">

            <p className="mb-6 text-center">
              ¿Estás seguro que quieres borrar el cargo{" "}
              <span className="font-bold">
                {cargoBorrar.titulo}
              </span>
              ?
            </p>

            <div className="flex justify-center gap-3">

              <button
                onClick={() => setCargoBorrar(null)}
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

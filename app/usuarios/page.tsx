"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Paginacion from "@/components/Paginacion";
import { obtenerSesion, type SesionUsuario } from "@/lib/sesion";
import { soloTexto } from "@/lib/validacion";

const usuarioInicial = {
  nombre: "",
  paterno: "",
  materno: "",
  email: "",
  password: "",
  rol: "CLIENTE",
  estado: "ACTIVO"
};

export default function UsuariosPage() {
  const router = useRouter();

  const [sesion, setSesion] = useState<SesionUsuario | null>(null);

  const [usuarios, setUsuarios] = useState<any[]>([]);

  const [modal, setModal] = useState(false);
  const [editando, setEditando] = useState<any | null>(null);
  const [form, setForm] = useState(usuarioInicial);
  const [guardando, setGuardando] = useState(false);

  const [usuarioBaja, setUsuarioBaja] = useState<any | null>(null);
  const [bajando, setBajando] = useState(false);

  const [usuarioReactivar, setUsuarioReactivar] = useState<any | null>(null);
  const [reactivando, setReactivando] = useState(false);

  const [usuarioBloquear, setUsuarioBloquear] = useState<any | null>(null);
  const [bloqueando, setBloqueando] = useState(false);

  const [usuarioBorrar, setUsuarioBorrar] = useState<any | null>(null);
  const [borrando, setBorrando] = useState(false);

  const [cargos, setCargos] = useState<any[]>([]);
  const [cargosSeleccionados, setCargosSeleccionados] = useState<string[]>([]);
  const [cargosPorUsuario, setCargosPorUsuario] = useState<Record<string, string[]>>({});

  const [buscarTexto, setBuscarTexto] = useState("");
  const [buscarAplicado, setBuscarAplicado] = useState("");

  const [pagina, setPagina] = useState(1);
  const porPagina = 5;

  const usuariosFiltrados = usuarios.filter((usuario) => {
    if (sesion?.rol === "ADMIN" && usuario.rol === "SUPERADMIN") return false;

    const texto = buscarAplicado.trim().toLowerCase();

    if (!texto) return true;

    const nombre = `${usuario.nombre} ${usuario.paterno || ""} ${usuario.materno || ""}`
      .toLowerCase();

    return (
      nombre.includes(texto)
      || usuario.email.toLowerCase().includes(texto)
      || usuario.estado.toLowerCase().includes(texto)
    );
  });

  const paginaActualUsuarios = Math.min(
    pagina,
    Math.ceil(usuariosFiltrados.length / porPagina) || 1
  );

  const usuariosPagina = usuariosFiltrados.slice(
    (paginaActualUsuarios - 1) * porPagina,
    paginaActualUsuarios * porPagina
  );

  async function cargarUsuarios() {
    const response = await fetch("/api/usuarios");
    const data = await response.json();

    setUsuarios(data);
  }

  async function cargarCargosPorUsuario() {
    try {
      const response = await fetch("/api/usuario-cargos");
      const data = await response.json();

      if (!Array.isArray(data)) return;

      const mapa: Record<string, string[]> = {};

      data.forEach((fila: any) => {
        const titulo = fila?.cargo?.titulo;

        if (!fila?.id_usuario || !titulo) return;

        mapa[fila.id_usuario] = [
          ...(mapa[fila.id_usuario] || []),
          titulo
        ];
      });

      setCargosPorUsuario(mapa);
    } catch {
      setCargosPorUsuario({});
    }
  }

  useEffect(() => {
    setSesion(obtenerSesion());
    cargarUsuarios();

    fetch("/api/cargos")
      .then((res) => res.json())
      .then((data) => setCargos(Array.isArray(data) ? data : []));

    cargarCargosPorUsuario();
  }, []);

  useEffect(() => {
    if (sesion && sesion.rol === "CLIENTE") {
      router.replace("/derivaciones");
    }
  }, [sesion, router]);

  if (sesion && sesion.rol === "CLIENTE") {
    return (
      <p className="text-red-600">
        No tienes permisos para ver esta sección.
      </p>
    );
  }

  function abrirNuevo() {
    setEditando(null);
    setForm(usuarioInicial);
    setCargosSeleccionados([]);
    setModal(true);
  }

  async function abrirEditar(usuario: any) {
    setEditando(usuario);
    setForm({
      nombre: usuario.nombre || "",
      paterno: usuario.paterno || "",
      materno: usuario.materno || "",
      email: usuario.email || "",
      password: "",
      rol: usuario.rol || "CLIENTE",
      estado: usuario.estado || "ACTIVO"
    });

    setCargosSeleccionados([]);

    try {
      const response = await fetch(`/api/usuarios/${usuario.id_usuario}/cargos`);
      const data = await response.json();

      if (Array.isArray(data)) {
        setCargosSeleccionados(data);
      }
    } catch {
      setCargosSeleccionados([]);
    }

    setModal(true);
  }

  function alternarCargo(idCargo: string) {
    setCargosSeleccionados((actual) =>
      actual.includes(idCargo)
        ? actual.filter((id) => id !== idCargo)
        : [...actual, idCargo]
    );
  }

  function cerrarModal() {
    setModal(false);
    setEditando(null);
    setForm(usuarioInicial);
    setCargosSeleccionados([]);
  }

  async function guardarUsuario() {
    if (!form.nombre.trim() || !form.email.trim()) {
      alert("Nombre y email son obligatorios");
      return;
    }

    if (!editando && !form.password.trim()) {
      alert("La contraseña es obligatoria");
      return;
    }

    try {
      setGuardando(true);

      const body: any = { ...form };

      if (editando) {
        delete body.estado;
      } else {
        body.estado = "ACTIVO";
      }

      if (editando && !form.password.trim()) {
        delete body.password;
      }

      const response = await fetch(
        editando
          ? `/api/usuarios/${editando.id_usuario}`
          : "/api/usuarios",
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

      const usuarioCreado = editando ? null : await response.json();
      const idUsuario = editando ? editando.id_usuario : usuarioCreado.id_usuario;

      const responseCargos = await fetch(`/api/usuarios/${idUsuario}/cargos`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: cargosSeleccionados })
      });

      if (!responseCargos.ok) {
        const data = await responseCargos.json();
        throw new Error(data.error || "No se pudieron guardar los cargos");
      }

      cerrarModal();
      await Promise.all([cargarUsuarios(), cargarCargosPorUsuario()]);
    } catch (error: any) {
      alert(error.message);
    } finally {
      setGuardando(false);
    }
  }

  async function confirmarBaja() {
    if (!usuarioBaja) return;

    try {
      setBajando(true);

      const response = await fetch(`/api/usuarios/${usuarioBaja.id_usuario}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: "INACTIVO" })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "No se pudo dar de baja");
      }

      setUsuarioBaja(null);
      await cargarUsuarios();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setBajando(false);
    }
  }

  async function confirmarReactivar() {
    if (!usuarioReactivar) return;

    if (sesion?.rol !== "SUPERADMIN") {
      alert("Solo el superadmin puede reactivar usuarios");
      return;
    }

    try {
      setReactivando(true);

      const response = await fetch(`/api/usuarios/${usuarioReactivar.id_usuario}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: "ACTIVO", activo: true })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "No se pudo reactivar");
      }

      setUsuarioReactivar(null);
      await cargarUsuarios();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setReactivando(false);
    }
  }

  async function confirmarBloquear() {
    if (!usuarioBloquear) return;

    if (sesion?.rol !== "ADMIN" && sesion?.rol !== "SUPERADMIN") {
      alert("Solo el admin o superadmin puede bloquear usuarios");
      return;
    }

    try {
      setBloqueando(true);

      const response = await fetch(`/api/usuarios/${usuarioBloquear.id_usuario}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: "BLOQUEADO", activo: false })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "No se pudo bloquear");
      }

      setUsuarioBloquear(null);
      await cargarUsuarios();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setBloqueando(false);
    }
  }

  async function confirmarBorrado() {
    if (!usuarioBorrar) return;

    try {
      setBorrando(true);

      const response = await fetch(`/api/usuarios/${usuarioBorrar.id_usuario}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "No se pudo eliminar");
      }

      setUsuarioBorrar(null);
      await cargarUsuarios();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setBorrando(false);
    }
  }

  return (
    <div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Usuarios
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Administra los usuarios, roles y cargos del sistema.
          </p>
        </div>

        <button
          onClick={abrirNuevo}
          className="app-btn-primary"
        >
          Nuevo Usuario
        </button>

      </div>

      <div className="app-card mb-4 flex flex-wrap items-end gap-3 p-4">

        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium">
            Buscar
          </label>

          <input
            type="text"
            placeholder="Nombre, email o estado..."
            value={buscarTexto}
            onChange={(e) => setBuscarTexto(soloTexto(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                setBuscarAplicado(buscarTexto);
                setPagina(1);
              }
            }}
            className="app-input"
          />
        </div>

        <button
          onClick={() => {
            setBuscarAplicado(buscarTexto);
            setPagina(1);
          }}
          className="app-btn-primary"
        >
          Buscar
        </button>

        {(buscarTexto || buscarAplicado) && (
          <button
            onClick={() => {
              setBuscarTexto("");
              setBuscarAplicado("");
              setPagina(1);
            }}
            className="app-btn-secondary"
          >
            Limpiar
          </button>
        )}

      </div>

      <table className="w-full border">

        <thead>
          <tr className="border-b bg-gray-100">
            <th className="p-3 text-left">Nombre</th>
            <th className="p-3 text-left">Email</th>
            <th className="p-3 text-left">Rol</th>
            <th className="p-3 text-left">Cargo(s)</th>
            <th className="p-3 text-left">Estado</th>
            <th className="p-3 text-left">Acciones</th>
          </tr>
        </thead>

        <tbody>

          {usuariosFiltrados.length === 0 && (
            <tr className="border-b">
              <td colSpan={6} className="p-3 text-center text-gray-600">
                No se encontraron usuarios
              </td>
            </tr>
          )}

          {usuariosPagina.map((usuario) => (
            <tr
              key={usuario.id_usuario}
              className="border-b"
            >
              <td className="p-3">
                {usuario.nombre} {usuario.paterno}
              </td>

              <td className="p-3">
                {usuario.email}
              </td>

              <td className="p-3">
                {usuario.rol}
              </td>

              <td className="p-3">
                {cargosPorUsuario[usuario.id_usuario]?.length
                  ? cargosPorUsuario[usuario.id_usuario].join(", ")
                  : "Sin cargo"}
              </td>

              <td className="p-3">
                {usuario.estado}
              </td>

              <td className="p-3">
                <div className="flex flex-wrap gap-2">

                  <button
                    onClick={() => abrirEditar(usuario)}
                    className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-600"
                  >
                    Editar
                  </button>

                  {sesion?.id_usuario !== usuario.id_usuario && (
                    <>
                      {usuario.estado === "ACTIVO" && (
                        <button
                          onClick={() => setUsuarioBaja(usuario)}
                          className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                        >
                          Dar de baja
                        </button>
                      )}

                      {usuario.estado !== "BLOQUEADO"
                        && usuario.estado !== "ELIMINADO"
                        && (sesion?.rol === "ADMIN" || sesion?.rol === "SUPERADMIN") && (
                        <button
                          onClick={() => setUsuarioBloquear(usuario)}
                          className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                        >
                          Bloquear
                        </button>
                      )}

                      {usuario.estado !== "ACTIVO"
                        && usuario.estado !== "ELIMINADO"
                        && sesion?.rol === "SUPERADMIN" && (
                        <button
                          onClick={() => setUsuarioReactivar(usuario)}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          Reactivar
                        </button>
                      )}

                      <button
                        onClick={() => setUsuarioBorrar(usuario)}
                        className="rounded-lg bg-red-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-900"
                      >
                        Eliminar
                      </button>
                    </>
                  )}

                </div>
              </td>
            </tr>
          ))}

        </tbody>

      </table>

      <Paginacion
        totalItems={usuariosFiltrados.length}
        pagina={pagina}
        porPagina={porPagina}
        onChange={setPagina}
      />

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto app-card p-6 text-slate-900">

            <h2 className="mb-4 text-xl font-bold">
              {editando ? "Editar Usuario" : "Nuevo Usuario"}
            </h2>

            <div className="flex flex-col gap-3">

              <input
                type="text"
                placeholder="Nombre"
                value={form.nombre}
                onChange={(e) => setForm({ ...form, nombre: soloTexto(e.target.value) })}
                className="app-input"
              />

              <input
                type="text"
                placeholder="Apellido paterno"
                value={form.paterno}
                onChange={(e) => setForm({ ...form, paterno: soloTexto(e.target.value) })}
                className="app-input"
              />

              <input
                type="text"
                placeholder="Apellido materno"
                value={form.materno}
                onChange={(e) => setForm({ ...form, materno: soloTexto(e.target.value) })}
                className="app-input"
              />

              <input
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="app-input"
              />

              <input
                type="password"
                placeholder={editando ? "Nueva contraseña (opcional)" : "Contraseña"}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="app-input"
              />

              {!editando && (
                <select
                  value={form.rol}
                  onChange={(e) => setForm({ ...form, rol: e.target.value })}
                  className="app-input"
                >
                  <option value="CLIENTE">Cliente</option>
                  <option value="ADMIN">Admin</option>
                </select>
              )}

              <div>
                <p className="mb-2 text-sm font-medium">
                  Cargos (opcional) 
                </p>

                {cargos.length === 0 ? (
                  <p className="text-sm text-gray-600">
                    No hay cargos registrados
                  </p>
                ) : (
                  <div className="flex max-h-40 flex-col gap-2 overflow-y-auto rounded border p-2">

                    {cargos.map((cargo) => (
                      <label
                        key={cargo.id_cargo}
                        className="flex cursor-pointer items-center gap-2"
                      >
                        <input
                          type="checkbox"
                          checked={cargosSeleccionados.includes(cargo.id_cargo)}
                          onChange={() => alternarCargo(cargo.id_cargo)}
                        />

                        <span>
                          {cargo.titulo}
                        </span>
                      </label>
                    ))}

                  </div>
                )}
              </div>

            </div>

            <div className="mt-6 flex justify-end gap-3">

              <button
                onClick={cerrarModal}
                className="app-btn-secondary"
              >
                Cancelar
              </button>

              <button
                onClick={guardarUsuario}
                disabled={guardando}
                className="app-btn-primary disabled:opacity-50"
              >
                {guardando ? "Guardando..." : "Guardar"}
              </button>

            </div>

          </div>

        </div>
      )}

      {usuarioBaja && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-sm rounded border bg-white p-6 text-gray-900">

            <p className="mb-6 text-center">
              ¿Estás seguro que quieres dar de baja a{" "}
              <span className="font-bold">
                {usuarioBaja.nombre} {usuarioBaja.paterno}
              </span>
              ?
            </p>

            <div className="flex justify-center gap-3">

              <button
                onClick={() => setUsuarioBaja(null)}
                disabled={bajando}
                className="app-btn-secondary disabled:opacity-50"
              >
                No
              </button>

              <button
                onClick={confirmarBaja}
                disabled={bajando}
                className="app-btn-danger disabled:opacity-50"
              >
                {bajando ? "Procesando..." : "Sí"}
              </button>

            </div>

          </div>

        </div>
      )}

      {usuarioReactivar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-sm rounded border bg-white p-6 text-gray-900">

            <p className="mb-6 text-center">
              ¿Estás seguro que quieres reactivar al usuario{" "}
              <span className="font-bold">
                {usuarioReactivar.nombre} {usuarioReactivar.paterno}
              </span>
              ?
            </p>

            <div className="flex justify-center gap-3">

              <button
                onClick={() => setUsuarioReactivar(null)}
                disabled={reactivando}
                className="app-btn-secondary disabled:opacity-50"
              >
                No
              </button>

              <button
                onClick={confirmarReactivar}
                disabled={reactivando}
                className="rounded-xl bg-emerald-600 px-6 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {reactivando ? "Procesando..." : "Sí"}
              </button>

            </div>

          </div>

        </div>
      )}

      {usuarioBloquear && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-sm rounded border bg-white p-6 text-gray-900">

            <p className="mb-6 text-center">
              ¿Estás seguro que quieres bloquear al usuario{" "}
              <span className="font-bold">
                {usuarioBloquear.nombre} {usuarioBloquear.paterno}
              </span>
              ?
            </p>

            <div className="flex justify-center gap-3">

              <button
                onClick={() => setUsuarioBloquear(null)}
                disabled={bloqueando}
                className="app-btn-secondary disabled:opacity-50"
              >
                No
              </button>

              <button
                onClick={confirmarBloquear}
                disabled={bloqueando}
                className="rounded-xl bg-slate-700 px-6 py-2 font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
              >
                {bloqueando ? "Procesando..." : "Sí"}
              </button>

            </div>

          </div>

        </div>
      )}

      {usuarioBorrar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">

          <div className="w-full max-w-sm rounded border bg-white p-6 text-gray-900">

            <p className="mb-6 text-center">
              ¿Estás seguro que quieres eliminar al usuario{" "}
              <span className="font-bold">
                {usuarioBorrar.nombre} {usuarioBorrar.paterno}
              </span>
              ?
            </p>

            <div className="flex justify-center gap-3">

              <button
                onClick={() => setUsuarioBorrar(null)}
                disabled={borrando}
                className="app-btn-secondary disabled:opacity-50"
              >
                No
              </button>

              <button
                onClick={confirmarBorrado}
                disabled={borrando}
                className="app-btn-danger disabled:opacity-50"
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

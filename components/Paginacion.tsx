"use client";

interface PaginacionProps {
  totalItems: number;
  pagina: number;
  porPagina: number;
  onChange: (pagina: number) => void;
}

export default function Paginacion({
  totalItems,
  pagina,
  porPagina,
  onChange
}: PaginacionProps) {
  if (totalItems === 0) return null;

  const totalPaginas = Math.ceil(totalItems / porPagina) || 1;
  const actual = Math.min(pagina, totalPaginas);
  const inicio = (actual - 1) * porPagina + 1;
  const fin = Math.min(actual * porPagina, totalItems);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">

      <p className="text-sm text-slate-500">
        Mostrando {inicio}-{fin} de {totalItems}
      </p>

      <div className="flex items-center gap-2">

        <button
          onClick={() => onChange(actual - 1)}
          disabled={actual <= 1}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40"
        >
          Anterior
        </button>

        <span className="text-sm text-slate-600">
          Página {actual} de {totalPaginas}
        </span>

        <button
          onClick={() => onChange(actual + 1)}
          disabled={actual >= totalPaginas}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40"
        >
          Siguiente
        </button>

      </div>

    </div>
  );
}
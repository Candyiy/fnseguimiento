import { NextRequest, NextResponse } from "next/server";

import {
  listarDerivaciones,
  registrarDerivacion
} from "@/controllers/derivacion.controller";

export async function GET(request: NextRequest) {
  try {
    const idHojaRuta = request.nextUrl.searchParams.get("id_hoja_ruta");

    const derivaciones = await listarDerivaciones(
      idHojaRuta || undefined
    );

    return NextResponse.json(derivaciones);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const derivacion = await registrarDerivacion(body);

    return NextResponse.json(derivacion, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
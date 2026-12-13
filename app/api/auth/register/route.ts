import { NextRequest, NextResponse } from "next/server";

import { registrarCuenta } from "@/controllers/usuario.controller";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.nombre || !body.email || !body.password) {
      return NextResponse.json(
        { error: "Nombre, email y contraseña son obligatorios" },
        { status: 400 }
      );
    }

    const usuario = await registrarCuenta(body);

    return NextResponse.json(usuario, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

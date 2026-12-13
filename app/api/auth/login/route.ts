import { NextRequest, NextResponse } from "next/server";

import { iniciarSesion } from "@/controllers/usuario.controller";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email y contraseña son obligatorios" },
        { status: 400 }
      );
    }

    const usuario = await iniciarSesion(email, password);

    return NextResponse.json(usuario);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 401 }
    );
  }
}

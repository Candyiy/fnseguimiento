import { NextRequest, NextResponse } from "next/server";

import {
  listarHojasRuta,
  registrarHojaRuta
} from "@/controllers/hojaRuta.controller";

export async function GET() {
  try {
    const hojas = await listarHojasRuta();

    return NextResponse.json(hojas);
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

    const hoja = await registrarHojaRuta(body);

    return NextResponse.json(hoja, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
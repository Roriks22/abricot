import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function GET(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;

  if (!token) {
    return NextResponse.json(
      { success: false, message: "Vous devez être connecté." },
      { status: 401 },
    );
  }

  if (!API_URL) {
    return NextResponse.json(
      { success: false, message: "L’URL du serveur API est manquante." },
      { status: 500 },
    );
  }

  const query = request.nextUrl.searchParams.get("query")?.trim() ?? "";

  try {
    const response = await fetch(
      `${API_URL}/users/search?query=${encodeURIComponent(query)}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      },
    );
    return NextResponse.json(await response.json(), {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Impossible de rechercher des utilisateurs." },
      { status: 500 },
    );
  }
}

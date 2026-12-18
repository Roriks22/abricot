import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function POST(
  request: NextRequest,
  {
    params,
  }: { params: Promise<{ projectId: string; taskId: string }> },
) {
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

  const { projectId, taskId } = await params;

  try {
    const body = await request.json();
    const response = await fetch(
      `${API_URL}/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    );

    return NextResponse.json(await response.json(), {
      status: response.status,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Impossible d’envoyer le commentaire." },
      { status: 500 },
    );
  }
}

import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getToken(request: NextRequest) {
  return request.cookies.get("auth_token")?.value;
}

export async function PUT(
  request: NextRequest,
  {
    params,
  }: { params: Promise<{ projectId: string; taskId: string; commentId: string }> },
) {
  const token = getToken(request);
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

  const { projectId, taskId, commentId } = await params;
  try {
    const body = await request.json();
    const response = await fetch(
      `${API_URL}/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments/${encodeURIComponent(commentId)}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      },
    );
    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Impossible de modifier le commentaire." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  {
    params,
  }: { params: Promise<{ projectId: string; taskId: string; commentId: string }> },
) {
  const token = getToken(request);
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

  const { projectId, taskId, commentId } = await params;
  try {
    const response = await fetch(
      `${API_URL}/projects/${encodeURIComponent(projectId)}/tasks/${encodeURIComponent(taskId)}/comments/${encodeURIComponent(commentId)}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      },
    );
    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json(
      { success: false, message: "Impossible de supprimer le commentaire." },
      { status: 500 },
    );
  }
}

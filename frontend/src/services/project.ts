import type {
  ProjectDetailsResponse,
  ProjectListResponse,
} from "@/types/project";

type ProjectInput = {
  name: string;
  description: string;
};

export async function getProjects(): Promise<ProjectListResponse> {
  const response = await fetch("/api/projects", {
    method: "GET",
  });

  const data: ProjectListResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Erreur lors de la récupération des projets.",
    );
  }

  return data;
}

export async function getProject(
  projectId: string,
): Promise<ProjectDetailsResponse> {
  const response = await fetch(
    `/api/projects/${encodeURIComponent(projectId)}`,
    { method: "GET" },
  );

  const data: ProjectDetailsResponse = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Erreur lors de la récupération du projet.",
    );
  }

  return data;
}

export async function createProject(
  project: ProjectInput,
): Promise<ProjectDetailsResponse> {
  const response = await fetch("/api/projects", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(project),
  });
  const data: ProjectDetailsResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de la création du projet.");
  }

  return data;
}

export async function updateProject(
  projectId: string,
  project: ProjectInput,
): Promise<ProjectDetailsResponse> {
  const response = await fetch(
    `/api/projects/${encodeURIComponent(projectId)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(project),
    },
  );
  const data: ProjectDetailsResponse = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Erreur lors de la modification du projet.");
  }

  return data;
}

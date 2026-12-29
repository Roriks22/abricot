"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createProject, getProjects } from "@/services/project";
import type { Project, ProjectUser } from "@/types/project";
import DashboardNavigation from "@/components/Dashboard/DashboardNavigation";
import ProjectFormModal from "@/components/Projects/ProjectFormModal";
import style from "./Projects.module.scss";

function getInitials(name: string | null) {
  const initials = name
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("");

  return initials?.toUpperCase() || "?";
}

function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  async function handleCreateProject(
    name: string,
    description: string,
    collaborators: ProjectUser[],
  ) {
    const result = await createProject({
      name,
      description,
      contributors: collaborators.map((collaborator) => collaborator.email),
    });
    setProjects((currentProjects) => [result.data.project, ...currentProjects]);
    setIsCreateModalOpen(false);
  }

  useEffect(() => {
    async function loadProjects() {
      try {
        const result = await getProjects();
        setProjects(result.data.projects);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Une erreur est survenue.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadProjects();
  }, []);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) =>
      [project.name, project.description]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("fr"),
    );
  }, [projects]);

  return (
    <main className={style.page}>
      <DashboardNavigation activePage="projects" />

      <div className={style.content}>
        <header className={style.header}>
          <div className={style.welcome}>
            <h1>Mes projets</h1>
            <p>Gérez vos projets</p>
          </div>

          <button
            type="button"
            className={style.createProject}
            onClick={() => setIsCreateModalOpen(true)}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path d="M8 3v10M3 8h10" />
            </svg>
            Créer un projet
          </button>
        </header>
        {loading && (
          <p className={style.message} role="status">
            Chargement des projets...
          </p>
        )}

        {!loading && error && (
          <p className={`${style.message} ${style.error}`} role="alert">
            {error}
          </p>
        )}

        {!loading && !error && projects.length === 0 && (
          <p className={style.message}>Vous n’avez pas encore de projet.</p>
        )}

        {!loading &&
          !error &&
          projects.length > 0 &&
          filteredProjects.length === 0 && (
            <p className={style.message}>
              Aucun projet ne correspond à votre recherche.
            </p>
          )}
        {!loading && !error && filteredProjects.length > 0 && (
          <section className={style.grid} aria-label="Liste des projets">
            {filteredProjects.map((project) => {
              const total = project._count.tasks;
              const completed = project.completedTaskCount ?? 0;
              const progress =
                total > 0 ? Math.round((completed / total) * 100) : 0;

              return (
                <Link
                  href={`/projects/${encodeURIComponent(project.id)}`}
                  className={style.cardLink}
                  aria-label={`Ouvrir le projet ${project.name}`}
                  key={project.id}
                >
                  <article className={style.card}>
                    <h2 className={style.cardTitle}>{project.name}</h2>
                    <p className={style.cardDescription}>
                      {project.description ?? "Aucune description renseignée."}
                    </p>

                    <div className={style.progressInfo}>
                      <span>Progression</span>
                      <span>{progress}%</span>
                    </div>
                    <div
                      className={style.progressTrack}
                      role="progressbar"
                      aria-label={`Progression de ${project.name}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={progress}
                    >
                      <span
                        className={style.progressFill}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className={style.taskSummary}>
                      {completed} / {total} tâches terminées
                    </p>

                    <div className={style.cardFooter}>
                      <span className={style.teamLabel}>
                        Équipe ({project.members.length + 1})
                      </span>
                      <div className={style.badges}>
                        <span
                          className={style.ownerInitials}
                          role="img"
                          aria-label={`Propriétaire : ${project.owner.name ?? project.owner.email}`}
                        >
                          {getInitials(
                            project.owner.name ?? project.owner.email,
                          )}
                        </span>

                        <span className={style.roleBadge}>
                          {project.userRole === "ADMIN"
                            ? "Propriétaire"
                            : "Contributeur"}
                        </span>

                        {project.members.map((member) => (
                          <span
                            className={style.memberBadge}
                            key={member.id}
                            title={member.user.name ?? member.user.email}
                          >
                            {getInitials(member.user.name ?? member.user.email)}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                </Link>
              );
            })}
          </section>
        )}
      </div>
      <footer className={style.footer}>
        <span className={style.footerBrand}>ABRICOT</span>
        <span>Abricot 2025</span>
      </footer>
      {isCreateModalOpen && (
        <ProjectFormModal
          title="Créer un projet"
          submitLabel="Ajouter un projet"
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateProject}
        />
      )}
    </main>
  );
}

export default ProjectsPage;

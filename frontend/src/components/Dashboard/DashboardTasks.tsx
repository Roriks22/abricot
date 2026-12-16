"use client";

import { useState } from "react";
import styles from "./styles/DashboardTasks.module.scss";

type ViewMode = "list" | "kanban";

function DashboardTasks() {
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  return (
    <section className={styles.tasks}>
      <div className={styles.header}>
        <h2>Mes tâches</h2>
        <div className={styles.viewSwitcher}>
          <button
            type="button"
            className={viewMode === "list" ? styles.active : ""}
            onClick={() => setViewMode("list")}
          >
            Liste
          </button>
          <button
            type="button"
            className={viewMode === "kanban" ? styles.active : ""}
            onClick={() => setViewMode("kanban")}
          >
            Kanban
          </button>
        </div>
      </div>
      {viewMode === "list" ? (
        <p>Affichage en liste</p>
      ) : (
        <p>Affichage en Kanban</p>
      )}
    </section>
  );
}

export default DashboardTasks;

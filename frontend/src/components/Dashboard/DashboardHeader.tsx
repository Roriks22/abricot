"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCurrentUser, getUserDisplayName } from "@/services/user";
import type { User } from "@/types/auth";
import style from "./styles/DashboardHeader.module.scss";

function DashboardHeader() {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch((loadError: unknown) => {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Impossible de charger votre profil.",
        );
      });
  }, []);

  return (
    <header className={style.header}>
      <div className={style.welcome}>
        <h1>Tableau de bord</h1>
        <p>
          {error
            ? error
            : user
              ? `Bonjour ${getUserDisplayName(user)}, voici un aperçu de vos projets et tâches.`
              : "Chargement de votre profil..."}
        </p>
      </div>
      <Link href="/projects" className={style.createProject}>
        <svg aria-hidden="true" viewBox="0 0 16 16">
          <path d="M8 3v10M3 8h10" />
        </svg>
        Créer un projet
      </Link>
    </header>
  );
}

export default DashboardHeader;

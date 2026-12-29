"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/images/logo-abricot.png";
import {
  getCurrentUser,
  getUserDisplayName,
  getUserInitials,
} from "@/services/user";
import type { User } from "@/types/auth";
import style from "./styles/DashboardNavigation.module.scss";

type DashboardNavigationProps = {
  activePage?: "dashboard" | "projects" | "profile";
};

function DashboardNavigation({
  activePage = "dashboard",
}: DashboardNavigationProps) {
  const [user, setUser] = useState<User | null>(null);
  const [profileError, setProfileError] = useState("");

  useEffect(() => {
    getCurrentUser()
      .then(setUser)
      .catch((loadError: unknown) => {
        setProfileError(
          loadError instanceof Error
            ? loadError.message
            : "Impossible de charger votre profil.",
        );
      });
  }, []);

  return (
    <nav className={style.navigation} aria-label="Navigation principale">
      <div className={style.inner}>
        <Link href="/dashboard" className={style.brand}>
          <Image src={logo} alt="Abricot" width={142} height={20} preload />
        </Link>

        <div className={style.links}>
          <Link
            href="/dashboard"
            className={`${style.link} ${activePage === "dashboard" ? style.active : ""}`}
            aria-current={activePage === "dashboard" ? "page" : undefined}
            aria-label="Tableau de bord"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path d="M1 1h6v6H1zm8 0h6v6H9zM1 9h6v6H1zm8 0h6v6H9z" />
            </svg>
            <span className={style.linkLabel}>Tableau de bord</span>
          </Link>
          <Link
            href="/projects"
            className={`${style.link} ${activePage === "projects" ? style.active : ""}`}
            aria-current={activePage === "projects" ? "page" : undefined}
            aria-label="Projets"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path d="M1 3.5h5l1.5 1.5H15v8H1z" />
              <path d="M1 3.5V2h5l1.5 1.5" />
            </svg>
            <span className={style.linkLabel}>Projets</span>
          </Link>
        </div>

        <div className={style.profile}>
          {profileError && (
            <span className={style.profileError} role="alert">
              {profileError}
            </span>
          )}
          <Link
            href="/profile"
            className={`${style.avatar} ${activePage === "profile" ? style.avatarActive : ""}`}
            aria-label={
              user
                ? `Profil de ${getUserDisplayName(user)}`
                : "Profil utilisateur"
            }
            aria-current={activePage === "profile" ? "page" : undefined}
          >
            {user ? getUserInitials(user) : "?"}
          </Link>
        </div>
      </div>
    </nav>
  );
}

export default DashboardNavigation;

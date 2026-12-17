import Link from "next/link";
import style from "./styles/DashboardHeader.module.scss";

function DashboardHeader() {
  return (
    <header className={style.header}>
      <div className={style.welcome}>
        <h1>Tableau de bord</h1>
        <p>Bonjour Alice Dupont, voici un aperçu de vos projets et tâches.</p>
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

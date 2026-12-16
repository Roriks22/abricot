import Link from "next/link";
import style from "./styles/DashboardNavigation.module.scss";

function DashboardNavigation() {
  return (
    <nav className={style.navigation}>
      <Link href="/dashboard" className={style.link}>
        Tableau de bord
      </Link>

      <Link href="/projects" className={style.link}>
        Projets
      </Link>
    </nav>
  );
}

export default DashboardNavigation;

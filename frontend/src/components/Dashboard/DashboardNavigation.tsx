import Image from "next/image";
import Link from "next/link";
import logo from "@/assets/images/logo-abricot.png";
import style from "./styles/DashboardNavigation.module.scss";

function DashboardNavigation() {
  return (
    <nav className={style.navigation} aria-label="Navigation principale">
      <div className={style.inner}>
        <Link href="/dashboard" className={style.brand}>
          <Image src={logo} alt="Abricot" width={142} height={20} priority />
        </Link>

        <div className={style.links}>
          <Link
            href="/dashboard"
            className={`${style.link} ${style.active}`}
            aria-current="page"
            aria-label="Tableau de bord"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path d="M1 1h6v6H1zm8 0h6v6H9zM1 9h6v6H1zm8 0h6v6H9z" />
            </svg>
            <span className={style.linkLabel}>Tableau de bord</span>
          </Link>
          <Link
            href="/projects"
            className={style.link}
            aria-label="Projets"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path d="M1 3.5h5l1.5 1.5H15v8H1z" />
              <path d="M1 3.5V2h5l1.5 1.5" />
            </svg>
            <span className={style.linkLabel}>Projets</span>
          </Link>
        </div>

        <div className={style.avatar} aria-label="Profil de Alice Dupont">
          AD
        </div>
      </div>
    </nav>
  );
}

export default DashboardNavigation;

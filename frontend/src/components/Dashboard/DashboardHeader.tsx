import style from "./styles/DashboardHeader.module.scss";

function DashboardHeader() {
  return (
    <header className={style.header}>
      <div className={style.welcome}>
        <h1>Bonjour Alice Dupont</h1>
        <p>Ravi de vous retrouver sur votre espace de travail.</p>
      </div>
      <div className={style.avatar} aria-label="Profil de Alice Dupont">
        AD
      </div>
    </header>
  );
}

export default DashboardHeader;

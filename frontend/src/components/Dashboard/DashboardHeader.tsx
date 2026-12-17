import style from "./styles/DashboardHeader.module.scss";

function DashboardHeader() {
  return (
    <header className={style.header}>
      <div className={style.welcome}>
        <h1>Tableau de bord</h1>
        <p>Bonjour Alice Dupont, voici un aperçu de vos projets et tâches.</p>
      </div>
    </header>
  );
}

export default DashboardHeader;

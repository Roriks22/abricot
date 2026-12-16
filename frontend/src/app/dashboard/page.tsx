import style from "./Dashboard.module.scss";
import DashboardHeader from "@/components/Dashboard/DashboardHeader";
import DashboardNavigation from "@/components/Dashboard/DashboardNavigation";
import DashboardTasks from "@/components/Dashboard/DashboardTasks";

function DashboardPage() {
  return (
    <main className={style.dashboard}>
      <DashboardNavigation />

      <div className={style.content}>
        <DashboardHeader />
        <DashboardTasks />
      </div>
    </main>
  );
}

export default DashboardPage;

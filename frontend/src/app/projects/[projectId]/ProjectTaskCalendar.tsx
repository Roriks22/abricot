"use client";

import { useMemo, useState } from "react";
import type { Task, TaskStatus } from "@/types/task";
import style from "./ProjectTaskCalendar.module.scss";

const weekdays = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];

const statusLabels: Record<TaskStatus, string> = {
  TODO: "À faire",
  IN_PROGRESS: "En cours",
  DONE: "Terminée",
  CANCELLED: "Annulée",
};

const statusStyles: Record<TaskStatus, string> = {
  TODO: style.taskTodo,
  IN_PROGRESS: style.taskInProgress,
  DONE: style.taskDone,
  CANCELLED: style.taskCancelled,
};

function getLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function ProjectTaskCalendar({ tasks }: { tasks: Task[] }) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const monthLabel = new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(visibleMonth);
  const formattedMonthLabel =
    monthLabel.charAt(0).toLocaleUpperCase("fr") + monthLabel.slice(1);

  const { weeks, undatedTasks } = useMemo(() => {
    const year = visibleMonth.getFullYear();
    const month = visibleMonth.getMonth();
    const firstWeekdayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cellCount =
      Math.ceil((firstWeekdayOffset + daysInMonth) / 7) * 7;
    const tasksByDate = new Map<string, Task[]>();
    const withoutDueDate: Task[] = [];

    for (const task of tasks) {
      if (!task.dueDate) {
        withoutDueDate.push(task);
        continue;
      }

      const dueDate = new Date(task.dueDate);

      if (Number.isNaN(dueDate.getTime())) {
        withoutDueDate.push(task);
        continue;
      }

      const dateKey = getLocalDateKey(dueDate);
      const tasksForDate = tasksByDate.get(dateKey) ?? [];
      tasksForDate.push(task);
      tasksByDate.set(dateKey, tasksForDate);
    }

    const days = Array.from({ length: cellCount }, (_, index) => {
      const date = new Date(year, month, index - firstWeekdayOffset + 1);

      return {
        date,
        isCurrentMonth: date.getMonth() === month,
        tasks: tasksByDate.get(getLocalDateKey(date)) ?? [],
      };
    });

    return {
      weeks: Array.from({ length: cellCount / 7 }, (_, index) =>
        days.slice(index * 7, index * 7 + 7),
      ),
      undatedTasks: withoutDueDate,
    };
  }, [tasks, visibleMonth]);

  return (
    <div className={style.calendar}>
      <header className={style.calendarToolbar}>
        <h3 id="calendar-month">{formattedMonthLabel}</h3>
        <div className={style.monthNavigation} role="group" aria-label="Mois">
          <button
            type="button"
            aria-label="Mois précédent"
            onClick={() =>
              setVisibleMonth(
                (month) =>
                  new Date(month.getFullYear(), month.getMonth() - 1, 1),
              )
            }
          >
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path d="m10 3-5 5 5 5" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Mois suivant"
            onClick={() =>
              setVisibleMonth(
                (month) =>
                  new Date(month.getFullYear(), month.getMonth() + 1, 1),
              )
            }
          >
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>
        </div>
      </header>

      <div
        className={style.calendarScroller}
        role="region"
        aria-label={`Calendrier des tâches, ${formattedMonthLabel}`}
        tabIndex={0}
      >
        <table className={style.calendarTable}>
          <caption className={style.visuallyHidden}>
            Tâches prévues en {formattedMonthLabel}
          </caption>
          <thead>
            <tr>
              {weekdays.map((weekday) => (
                <th scope="col" key={weekday}>
                  {weekday}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={getLocalDateKey(week[0].date)}>
                {week.map((day) => {
                  const dateLabel = day.date.toLocaleDateString("fr-FR", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  });

                  return (
                    <td
                      className={
                        day.isCurrentMonth ? undefined : style.outsideMonth
                      }
                      key={getLocalDateKey(day.date)}
                    >
                      <time
                        className={style.dayNumber}
                        dateTime={getLocalDateKey(day.date)}
                        aria-label={dateLabel}
                      >
                        {day.date.getDate()}
                      </time>

                      <ul className={style.dayTasks}>
                        {day.tasks.slice(0, 3).map((task) => (
                          <li key={task.id}>
                            <span
                              className={`${style.calendarTask} ${statusStyles[task.status]}`}
                              aria-label={`${task.title} : ${statusLabels[task.status]}`}
                              title={`${task.title} : ${statusLabels[task.status]}`}
                            >
                              {task.title}
                            </span>
                          </li>
                        ))}
                        {day.tasks.length > 3 && (
                          <li className={style.moreTasks}>
                            +{day.tasks.length - 3} autres
                          </li>
                        )}
                      </ul>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {undatedTasks.length > 0 && (
        <section className={style.undatedSection}>
          <h4>Sans échéance</h4>
          <ul className={style.undatedTasks}>
            {undatedTasks.map((task) => (
              <li key={task.id}>
                <span
                  className={`${style.calendarTask} ${statusStyles[task.status]}`}
                >
                  {task.title}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default ProjectTaskCalendar;

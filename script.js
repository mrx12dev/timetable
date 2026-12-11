const MIN_WEEK = 16;
const MAX_WEEKS = 19;
let currentWeek = 16;

const courses = {
  DS: {
    name: "Data Structure",
    instructor: "Ms. Fang Yuan",
    room: "201",
    color: "bg-DataStructure",
    modalGrad: "from-blue-600 to-indigo-600",
  },
  DM: {
    name: "Discrete Mathematics",
    instructor: "Ms. Shao Huiyan",
    room: "101",
    color: "bg-DiscreteMath",
    modalGrad: "from-sky-600 to-blue-600",
  },
  LA: {
    name: "Linear Algebra",
    instructor: "Ms. Liu Yan",
    room: "101",
    color: "bg-LinearAlgebra",
    modalGrad: "from-indigo-600 to-violet-600",
  },
  CC: {
    name: "Comprehensive Chinese III",
    instructor: "Ms. Yang Yanqing",
    room: "Online",
    color: "bg-Chinese",
    modalGrad: "from-rose-600 to-pink-600",
  },
  EC: {
    name: "English Composition",
    instructor: "Ms. Wu Jie",
    room: "101",
    color: "bg-English",
    modalGrad: "from-teal-600 to-emerald-600",
  },
  CET: {
    name: "Circuit & Electronic Tech",
    instructor: "Ms. Chu Ran",
    room: "506",
    color: "bg-Circuit",
    modalGrad: "from-amber-600 to-orange-600",
  },
  OC: {
    name: "Overview of China",
    instructor: "Ms. Yu Yan",
    room: "101",
    color: "bg-China",
    modalGrad: "from-pink-600 to-rose-600",
  },
};

const timeSlots = [
  { id: "T1", start: "08:00", end: "09:40", raw: "08:00 - 09:40" },
  { id: "T2", start: "10:05", end: "11:45", raw: "10:05 - 11:45" },
  { id: "T3", start: "13:20", end: "14:55", raw: "13:20 - 14:55" },
  { id: "T4", start: "15:15", end: "16:50", raw: "15:15 - 16:50" },
];

const schedule = [
  // Monday (0)
  {
    T1: [],
    T2: [
      {
        id: "CET",
        weeks: "16",
        room: "506",
        title: "Circuit Exp 4 (Ex 4) (Canceled)",
      },
    ],
    T3: [
      { id: "DS", weeks: "16", room: "201" },
      {
        id: "DS",
        weeks: "17",
        room: "201",
        title: "Data Structure Project Week",
      },
    ],
    T4: [
      { id: "DS", weeks: "16", room: "201" },
      {
        id: "DS",
        weeks: "17",
        room: "201",
        title: "Data Structure Project Week",
      },
    ],
  },
  // Tuesday (1)
  {
    T1: [{ id: "CC", weeks: "16-18", room: "Online" }],
    T2: [],
    T3: [],
    T4: [],
  },
  // Wednesday (2)
  {
    T1: [],
    T2: [],
    T3: [{ id: "OC", weeks: "16-18", room: "101" }],
    T4: [{ id: "OC", weeks: "16-18", room: "101" }],
  },
  // Thursday (3)
  {
    T1: [],
    T2: [
      {
        id: "CC",
        weeks: "18",
        room: "201",
        time: "10:00 - 11:30",
        title: "Comprehensive Chinese III Exam",
      },
    ],
    T3: [],
    T4: [],
  },
  // Friday (4)
  {
    T1: [],
    T2: [{ id: "CC", weeks: "16-17", room: "Online" }],
    T3: [
      {
        id: "DM",
        weeks: "16",
        room: "101",
        title: "Discrete Mathematics Exam",
      },
    ],
    T4: [],
  },
];

function isWeekActive(ruleStr, targetWeek) {
  if (!ruleStr) return false;
  return ruleStr.split(",").some((part) => {
    if (part.includes("-")) {
      const [start, end] = part.split("-").map(Number);
      return targetWeek >= start && targetWeek <= end;
    }
    return targetWeek === Number(part);
  });
}

function formatLocationBadge(room) {
  return room.toLowerCase() === "online" ? "Online" : `Rm ${room}`;
}

function formatLocationModal(room) {
  return room.toLowerCase() === "online" ? "Online" : `Room ${room}`;
}

function init() {
  const selector = document.getElementById("weekSelector");
  for (let i = MIN_WEEK; i <= MAX_WEEKS; i++) {
    const opt = document.createElement("option");
    opt.value = i;
    opt.text = `Week ${i}`;
    selector.appendChild(opt);
  }

  if (
    localStorage.theme === "dark" ||
    (!("theme" in localStorage) &&
      window.matchMedia("(prefers-color-scheme: dark)").matches)
  ) {
    document.documentElement.classList.add("dark");
  }

  document.getElementById("timetableBody").addEventListener("click", (e) => {
    const card = e.target.closest(".course-card");
    if (!card) return;
    openModal(
      card.dataset.courseId,
      card.dataset.weeks,
      card.dataset.room,
      card.dataset.time,
      card.dataset.title,
    );
  });

  renderWeek(currentWeek);
}

function toggleTheme() {
  const html = document.documentElement;
  html.classList.toggle("dark");
  localStorage.theme = html.classList.contains("dark") ? "dark" : "light";
}

function changeWeek(delta) {
  const newWeek = currentWeek + delta;
  if (newWeek >= MIN_WEEK && newWeek <= MAX_WEEKS) {
    renderWeek(newWeek);
  }
}

function jumpToWeek(weekVal) {
  renderWeek(parseInt(weekVal, 10));
}

function renderWeek(week) {
  currentWeek = week;
  document.getElementById("weekSelector").value = week;
  document.getElementById("prevWeekBtn").disabled = week <= MIN_WEEK;
  document.getElementById("nextWeekBtn").disabled = week >= MAX_WEEKS;

  const body = document.getElementById("timetableBody");
  body.innerHTML = "";

  timeSlots.forEach((slot) => {
    const timeCell = document.createElement("div");
    timeCell.className =
      "tt-time text-[9px] md:text-xs text-slate-600 dark:text-slate-400 tracking-wide leading-tight";
    timeCell.innerHTML = `<div>${slot.start}<br><span class="hidden md:inline text-slate-400 text-[9px]">to<br></span><span class="md:hidden text-slate-400">–<br></span>${slot.end}</div>`;
    body.appendChild(timeCell);

    for (let day = 0; day < 5; day++) {
      const cell = document.createElement("div");
      cell.className = "tt-cell animate-fade";

      const activeClass = schedule[day][slot.id].find((c) =>
        isWeekActive(c.weeks, week),
      );

      if (activeClass) {
        const courseInfo = courses[activeClass.id];
        const roomInfo = activeClass.room || courseInfo.room || "—";
        const title = activeClass.title || courseInfo.name;
        const displayTime = activeClass.time || slot.raw;

        const card = document.createElement("div");
        card.className = `course-card rounded-lg md:rounded-xl p-1 md:p-2 cursor-pointer flex flex-col justify-between overflow-hidden border ${courseInfo.color} border-black/5 dark:border-white/5`;
        card.dataset.courseId = activeClass.id;
        card.dataset.weeks = activeClass.weeks;
        card.dataset.room = roomInfo;
        card.dataset.time = displayTime;
        card.dataset.title = title;

        const subText = activeClass.time
          ? activeClass.time
          : courseInfo.instructor;

        card.innerHTML = `
          <div class="font-bold text-[9px] md:text-[13px] leading-tight md:leading-snug line-clamp-5 md:line-clamp-3">${title}</div>
          <div class="mt-0.5 md:mt-1 flex justify-between items-end text-[8px] md:text-[11px] opacity-90 font-medium">
            <span class="hidden md:block truncate pr-1">${subText}</span>
            <span class="bg-black/5 dark:bg-white/10 px-1 py-0.5 rounded whitespace-nowrap">${formatLocationBadge(roomInfo)}</span>
          </div>
        `;
        cell.appendChild(card);
      }

      body.appendChild(cell);
    }
  });
}

function openModal(courseId, weeks, room, time, title) {
  const course = courses[courseId];
  document.getElementById("modalTitle").textContent = title || course.name;
  document.getElementById("modalInstructor").textContent = course.instructor;
  document.getElementById("modalRoom").textContent = formatLocationModal(room);
  document.getElementById("modalTime").textContent = time;
  document.getElementById("modalWeeks").textContent = `Week${weeks.includes("-") || weeks.includes(",") ? "s" : ""} ${weeks}`;
  document.getElementById("modalHeader").className =
    `p-5 text-white bg-gradient-to-r ${course.modalGrad}`;

  const modal = document.getElementById("courseModal");
  const content = document.getElementById("modalContent");
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  requestAnimationFrame(() => {
    content.classList.remove("scale-95");
    content.classList.add("scale-100");
  });
}

function closeModal(e) {
  if (e && e.target !== e.currentTarget) return;
  const modal = document.getElementById("courseModal");
  const content = document.getElementById("modalContent");
  content.classList.remove("scale-100");
  content.classList.add("scale-95");
  setTimeout(() => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }, 150);
}

document.addEventListener("keydown", (e) => {
  if (document.getElementById("courseModal").classList.contains("hidden")) {
    if (e.key === "ArrowLeft") changeWeek(-1);
    if (e.key === "ArrowRight") changeWeek(1);
  } else if (e.key === "Escape") {
    closeModal();
  }
});

window.onload = init;
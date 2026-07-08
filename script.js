const grades = ["5", "6", "7", "8", "9"];
const groups = ["A", "B", "C", "D"];
const classes = grades.flatMap((grade) => groups.map((group) => `${grade}${group}`));

const labels = {
  worksheet: "Arbeitsblatt",
  task: "Lernaufgabe",
  link: "Link",
};

const starterMaterials = {
  "5A": [
    { title: "Wochenplan Mathematik", type: "worksheet", note: "PDF fuer Montag bis Freitag" },
    { title: "Leseauftrag: Fabeln", type: "task", note: "Aufgabe mit Abgabe bis Freitag" },
    { title: "Anton: Wiederholung", type: "link", note: "Online-Uebung zur Wiederholung" },
  ],
  "6B": [
    { title: "Vokabeltraining Unit 3", type: "task", note: "Partnerarbeit fuer die Stunde" },
    { title: "Grammatikblatt: Zeiten", type: "worksheet", note: "Zum Ausdrucken oder digital bearbeiten" },
  ],
  "8D": [
    { title: "Projektauftrag Energie", type: "task", note: "Materialsammlung und Leitfragen" },
  ],
};

const classList = document.querySelector("#classList");
const classCount = document.querySelector("#classCount");
const activeClassTitle = document.querySelector("#activeClassTitle");
const materialGrid = document.querySelector("#materialGrid");
const fileInput = document.querySelector("#fileInput");
const taskForm = document.querySelector("#taskForm");
const taskTitle = document.querySelector("#taskTitle");
const taskType = document.querySelector("#taskType");
const filterButtons = document.querySelectorAll("[data-filter]");
const newTaskButton = document.querySelector("#newTaskButton");

let activeClass = "5A";
let activeFilter = "all";
let materials = loadMaterials();

function loadMaterials() {
  const saved = localStorage.getItem("classroom-materials");
  if (!saved) {
    return structuredClone(starterMaterials);
  }

  try {
    return JSON.parse(saved);
  } catch {
    return structuredClone(starterMaterials);
  }
}

function saveMaterials() {
  localStorage.setItem("classroom-materials", JSON.stringify(materials));
}

function renderClasses() {
  classCount.textContent = classes.length;
  classList.innerHTML = "";

  classes.forEach((schoolClass) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `class-button${schoolClass === activeClass ? " active" : ""}`;
    button.textContent = schoolClass;
    button.addEventListener("click", () => {
      activeClass = schoolClass;
      renderClasses();
      renderMaterials();
    });
    classList.append(button);
  });
}

function renderMaterials() {
  activeClassTitle.textContent = activeClass;
  materialGrid.innerHTML = "";

  const classMaterials = materials[activeClass] || [];
  const visibleMaterials = activeFilter === "all"
    ? classMaterials
    : classMaterials.filter((material) => material.type === activeFilter);

  if (visibleMaterials.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Noch keine Materialien fuer diese Auswahl.";
    materialGrid.append(empty);
    return;
  }

  visibleMaterials.forEach((material) => {
    const card = document.createElement("article");
    card.className = "material-card";
    card.innerHTML = `
      <span class="badge ${material.type}">${labels[material.type] || "Material"}</span>
      <h3>${escapeHtml(material.title)}</h3>
      <p>${escapeHtml(material.note)}</p>
    `;
    materialGrid.append(card);
  });
}

function addMaterial(item) {
  materials[activeClass] = materials[activeClass] || [];
  materials[activeClass].unshift(item);
  saveMaterials();
  renderMaterials();
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

fileInput.addEventListener("change", () => {
  Array.from(fileInput.files).forEach((file) => {
    addMaterial({
      title: file.name,
      type: "worksheet",
      note: `${Math.max(1, Math.round(file.size / 1024))} KB lokal vorgemerkt`,
    });
  });
  fileInput.value = "";
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addMaterial({
    title: taskTitle.value.trim(),
    type: taskType.value,
    note: "Gerade hinzugefuegt",
  });
  taskForm.reset();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    renderMaterials();
  });
});

newTaskButton.addEventListener("click", () => {
  taskTitle.focus();
});

renderClasses();
renderMaterials();

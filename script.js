let allTerms = [];
let filteredTerms = [];
let currentFilter = "all";

// Cargar datos cuando la página esté lista
document.addEventListener("DOMContentLoaded", async () => {
  await loadData();
  setupEventListeners();
  displayTerms(allTerms);
  updateStats();
});

// Cargar datos del archivo JSON
async function loadData() {
  try {
    const response = await fetch("data.json");
    allTerms = await response.json();
    filteredTerms = allTerms;
    document.getElementById("totalTerms").textContent = allTerms.length;
  } catch (error) {
    console.error("Error al cargar los datos:", error);
    showNoResults("Error al cargar los datos. Por favor, recarga la página.");
  }
}

// Configurar event listeners
function setupEventListeners() {
  const searchInput = document.getElementById("searchInput");
  const clearBtn = document.getElementById("clearBtn");
  const filterButtons = document.querySelectorAll(".filter-btn");

  // Búsqueda en tiempo real
  searchInput.addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase().trim();

    // Mostrar/ocultar botón de limpiar
    clearBtn.style.display = searchTerm ? "block" : "none";

    filterAndDisplay(searchTerm);
  });

  // Botón limpiar búsqueda
  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    clearBtn.style.display = "none";
    filterAndDisplay("");
    searchInput.focus();
  });

  // Filtros por categoría
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Actualizar botones activos
      filterButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      currentFilter = btn.dataset.filter;
      const searchTerm = searchInput.value.toLowerCase().trim();
      filterAndDisplay(searchTerm);
    });
  });

  // Permitir búsqueda con Enter
  searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
    }
  });
}

// Filtrar y mostrar resultados
function filterAndDisplay(searchTerm) {
  let results = allTerms;

  // Filtrar por categoría
  if (currentFilter !== "all") {
    results = results.filter((term) => term.type === currentFilter);
  }

  // Filtrar por búsqueda
  if (searchTerm) {
    results = results.filter(
      (term) =>
        term.name.toLowerCase().includes(searchTerm) ||
        term.description.toLowerCase().includes(searchTerm),
    );
  }

  filteredTerms = results;
  displayTerms(results);
  updateStats();
}

// Mostrar términos en la página
function displayTerms(terms) {
  const resultsContainer = document.getElementById("results");

  if (terms.length === 0) {
    showNoResults("No se encontraron resultados para tu búsqueda.");
    return;
  }

  const html = terms.map((term) => createTermCard(term)).join("");
  resultsContainer.innerHTML = html;
}

// Crear tarjeta de término
function createTermCard(term) {
  const badgeClass = term.type === "http" ? "badge-http" : "badge-tech";
  const badgeText = term.type === "http" ? "HTTP" : "Término";

  return `
        <div class="term-card">
            <div class="term-header">
                <h3 class="term-name">${escapeHtml(term.name)}</h3>
                <span class="term-badge ${badgeClass}">${badgeText}</span>
            </div>
            <p class="term-description">${escapeHtml(term.description)}</p>
        </div>
    `;
}

// Mostrar mensaje cuando no hay resultados
function showNoResults(message) {
  const resultsContainer = document.getElementById("results");
  resultsContainer.innerHTML = `
        <div class="no-results">
            <div class="no-results-icon">🔍</div>
            <p>${message}</p>
        </div>
    `;
}

// Actualizar estadísticas
function updateStats() {
  const resultCount = document.getElementById("resultCount");
  const count = filteredTerms.length;
  const termText = count === 1 ? "término encontrado" : "términos encontrados";
  resultCount.textContent = `${count} ${termText}`;
}

// Escapar HTML para prevenir XSS
function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

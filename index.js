const API_URL = "https://ghibliapi.vercel.app/films";

// --- DOM ELEMENTS ---
const rowsContainer = document.getElementById("rowsContainer");
const hero = document.getElementById("hero");
const heroTitle = document.getElementById("heroTitle");
const heroDescription = document.getElementById("heroDescription");
const navbar = document.getElementById("navbar");

// Modal Elements
const movieModal = document.getElementById("movieModal");
const modalBanner = document.getElementById("modalBanner");
const modalTitle = document.getElementById("modalTitle");
const modalYear = document.getElementById("modalYear");
const modalScore = document.getElementById("modalScore");
const modalDescription = document.getElementById("modalDescription");
const modalDirector = document.getElementById("modalDirector");
const modalClose = document.querySelector(".modal-close");
const modalBackdrop = document.querySelector(".modal-backdrop");

let films = [];

// --- HELPERS ---
function truncate(str, n) {
  return str?.length > n ? str.substr(0, n - 1) + "..." : str;
}

// --- RENDER FUNCTIONS ---

function renderHero(film) {
  if (!film) return;
  hero.style.backgroundImage = `url(${film.movie_banner})`;
  heroTitle.textContent = film.title;
  heroDescription.textContent = truncate(film.description, 150);
  
  document.getElementById("heroMoreInfo").onclick = () => openModal(film);
}

function renderRow(title, filmList) {
  const rowDiv = document.createElement("div");
  rowDiv.className = "row";
  
  const h2 = document.createElement("h2");
  h2.className = "row-title";
  h2.textContent = title;
  
  const postersDiv = document.createElement("div");
  postersDiv.className = "row-posters";
  
  filmList.forEach(film => {
    const card = document.createElement("div");
    card.className = "card";
    card.onclick = () => openModal(film);
    
    const img = document.createElement("img");
    img.src = film.image;
    img.alt = film.title;
    img.className = "card-img";
    
    card.appendChild(img);
    postersDiv.appendChild(card);
  });
  
  rowDiv.appendChild(h2);
  rowDiv.appendChild(postersDiv);
  rowsContainer.appendChild(rowDiv);
}

// --- MODAL LOGIC ---

function openModal(film) {
  modalBanner.src = film.movie_banner;
  modalTitle.textContent = film.title;
  modalYear.textContent = film.release_date;
  modalScore.textContent = `${film.rt_score}% Match`;
  modalDescription.textContent = film.description;
  modalDirector.textContent = film.director;
  
  movieModal.classList.remove("hidden");
  document.body.style.overflow = "hidden"; // Prevent background scroll
}

function closeModal() {
  movieModal.classList.add("hidden");
  document.body.style.overflow = "auto";
}

// --- EVENT LISTENERS ---

modalClose.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", closeModal);

window.addEventListener("scroll", () => {
  if (window.scrollY > 100) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }
});

// --- LOAD DATA ---

async function loadFilms() {
  try {
    const res = await fetch(API_URL);
    films = await res.json();
    
    // 1. Render Hero (Force 'Spirited Away' if found, else random)
    const spiritedAway = films.find(f => f.title === "Spirited Away");
    const featured = spiritedAway || films[Math.floor(Math.random() * films.length)];
    renderHero(featured);
    
    // 2. Render Categories
    // Trending Now (High RT Score)
    const trending = [...films].sort((a, b) => b.rt_score - a.rt_score).slice(0, 10);
    renderRow("Trending Now", trending);
    
    // Critics Choice (Score > 90)
    const criticsChoice = films.filter(f => parseInt(f.rt_score) > 95);
    renderRow("Critics Choice", criticsChoice);
    
    // Classic Ghibli (Early Years)
    const classics = [...films].sort((a, b) => a.release_date - b.release_date).slice(0, 10);
    renderRow("Ghibli Classics", classics);

    // All Films
    renderRow("Library", films);

  } catch (err) {
    console.error("Error loading films:", err);
    rowsContainer.innerHTML = `<p style="padding: 100px; text-align: center;">Error loading movie library. Please try again later.</p>`;
  }
}

// Initialize
loadFilms();
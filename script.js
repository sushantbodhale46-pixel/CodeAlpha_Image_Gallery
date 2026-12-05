const gallery = document.querySelector("#gallery-grid");
const cards = [...document.querySelectorAll(".gallery-card")];
const filterButtons = [...document.querySelectorAll(".filter-btn")];
const searchInput = document.querySelector("#gallery-search");
const visibleCount = document.querySelector("#visible-count");
const emptyState = document.querySelector("#empty-state");

const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxTitle = document.querySelector("#lightbox-title");
const lightboxLocation = document.querySelector("#lightbox-location");
const lightboxCounter = document.querySelector("#lightbox-counter");
const closeButton = document.querySelector("#lightbox-close");
const previousButton = document.querySelector("#lightbox-prev");
const nextButton = document.querySelector("#lightbox-next");

let activeFilter = "all";
let activeImageIndex = 0;
let visibleCards = [];
let lastFocusedElement = null;

function updateGallery() {
  const query = searchInput.value.trim().toLowerCase();

  visibleCards = cards.filter((card) => {
    const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
    const searchableText = `${card.dataset.title} ${card.dataset.location} ${card.dataset.category}`.toLowerCase();
    const matchesSearch = searchableText.includes(query);
    const isVisible = matchesCategory && matchesSearch;
    card.hidden = !isVisible;
    return isVisible;
  });

  visibleCount.textContent = visibleCards.length;
  emptyState.hidden = visibleCards.length !== 0;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    updateGallery();
  });
});

searchInput.addEventListener("input", updateGallery);

function openLightbox(card) {
  visibleCards = cards.filter((item) => !item.hidden);
  activeImageIndex = visibleCards.indexOf(card);
  if (activeImageIndex < 0) return;

  lastFocusedElement = document.activeElement;
  renderLightboxImage();
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  closeButton.focus();
}

function renderLightboxImage() {
  const card = visibleCards[activeImageIndex];
  const image = card.querySelector("img");
  lightboxImage.src = image.src;
  lightboxImage.alt = image.alt;
  lightboxTitle.textContent = card.dataset.title;
  lightboxLocation.textContent = card.dataset.location;
  lightboxCounter.textContent = `${String(activeImageIndex + 1).padStart(2, "0")} / ${String(visibleCards.length).padStart(2, "0")}`;
}

function showNextImage(direction) {
  if (!visibleCards.length) return;
  activeImageIndex = (activeImageIndex + direction + visibleCards.length) % visibleCards.length;
  renderLightboxImage();
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  lightboxImage.src = "";
  if (lastFocusedElement) lastFocusedElement.focus();
}

cards.forEach((card) => {
  card.querySelector(".image-button").addEventListener("click", () => openLightbox(card));
});

closeButton.addEventListener("click", closeLightbox);
previousButton.addEventListener("click", () => showNextImage(-1));
nextButton.addEventListener("click", () => showNextImage(1));

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    searchInput.focus();
  }

  if (!lightbox.classList.contains("open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowRight") showNextImage(1);
  if (event.key === "ArrowLeft") showNextImage(-1);
});

updateGallery();

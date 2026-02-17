console.log("forecast cards");

const apiKey = "7a1647cab6734ab280632647261702";

// Controls
const locationSelect = document.querySelector("#locationSelect");
const cityInput = document.querySelector("#cityInput");
const searchBtn = document.querySelector("#searchBtn");
const searchError = document.querySelector("#searchError");

// Cards
const interactiveCard = document.querySelector("#interactiveCard");

function generateForecastUrl(query, apiKey) {
  return `https://api.weatherapi.com/v1/forecast.json?q=${encodeURIComponent(
    query
  )}&days=1&key=${apiKey}`;
}

function formatLocalTime(localtime) {
  // WeatherAPI localtime looks like: "YYYY-MM-DD HH:MM"
  const parts = localtime.split(" ");
  if (parts.length < 2) return localtime;
  return parts[1];
}

async function fetchForecast(city) {
  const url = generateForecastUrl(city, apiKey);
  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    const msg = data?.error?.message || `Request failed (${response.status})`;
    throw new Error(msg);
  }

  return data;
}

function updateCard(card, data) {
  const topEl = card.querySelector(".top");
  const cityEl = card.querySelector(".city");
  const iconEl = card.querySelector(".icon");
  const tempEl = card.querySelector(".temp");
  const descEl = card.querySelector(".desc");
  const bottomEl = card.querySelector(".bottom");

  const { name, country, localtime } = data.location;
  const { temp_c, condition } = data.current;

  cityEl.textContent = name;
  topEl.textContent = `${formatLocalTime(localtime)} • ${country}`;

  iconEl.src = `https:${condition.icon}`;
  iconEl.alt = condition.text;

  tempEl.textContent = `${Math.round(temp_c)}°C`;
  descEl.textContent = condition.text;

  bottomEl.textContent = `Updated: ${data.current.last_updated}`;
}

function showCardLoading(card, label) {
  const topEl = card.querySelector(".top");
  const cityEl = card.querySelector(".city");
  const iconEl = card.querySelector(".icon");
  const tempEl = card.querySelector(".temp");
  const descEl = card.querySelector(".desc");
  const bottomEl = card.querySelector(".bottom");

  topEl.textContent = "Loading...";
  cityEl.textContent = label;
  iconEl.removeAttribute("src");
  iconEl.alt = "";
  tempEl.textContent = "--°C";
  descEl.textContent = "Fetching weather...";
  bottomEl.textContent = "Updated: —";
}

function showCardError(card, city, message) {
  const topEl = card.querySelector(".top");
  const cityEl = card.querySelector(".city");
  const iconEl = card.querySelector(".icon");
  const tempEl = card.querySelector(".temp");
  const descEl = card.querySelector(".desc");
  const bottomEl = card.querySelector(".bottom");

  cityEl.textContent = city;
  topEl.textContent = "Error";
  iconEl.removeAttribute("src");
  iconEl.alt = "";

  tempEl.textContent = "--°C";
  descEl.textContent = message;
  bottomEl.textContent = "Updated: —";
}

async function loadAllFixedCards() {
  const cards = document.querySelectorAll(".weather-card[data-city]");

  for (const card of cards) {
    const city = card.dataset.city;

    try {
      const data = await fetchForecast(city);
      updateCard(card, data);
    } catch (error) {
      showCardError(card, city, error.message);
    }
  }
}

// --- Interactive behavior ---
function clearSearchError() {
  searchError.textContent = "";
}

function showCityNotFound(city) {
  searchError.textContent = `City "${city}" not found.`;
}

async function loadInteractiveCard(city) {
  clearSearchError();
  showCardLoading(interactiveCard, city);

  try {
    const data = await fetchForecast(city);
    updateCard(interactiveCard, data);
  } catch (error) {
    // WeatherAPI not found errors usually contain "No matching location found."
    const msg = error.message || "City not found.";
    showCardError(interactiveCard, city, "City not found.");
    showCityNotFound(city);
    console.error(error);
  }
}

// Dropdown updates the NEW card
locationSelect.addEventListener("change", (event) => {
  loadInteractiveCard(event.target.value);
});

// Search updates the NEW card
searchBtn.addEventListener("click", () => {
  const query = cityInput.value.trim();
  if (!query) {
    searchError.textContent = "Please type a city name.";
    return;
  }
  loadInteractiveCard(query);
});

// Enter key triggers search
cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    searchBtn.click();
  }
});

// Initial load
loadAllFixedCards();
loadInteractiveCard(locationSelect.value);

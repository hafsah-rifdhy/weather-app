// ==========================================
// WEATHER DASHBOARD
// ==========================================

// ---------- API ----------

const API_KEY = "YOUR_OPENWEATHER_API_KEY";

const CURRENT_URL =
    "https://api.openweathermap.org/data/2.5/weather";

const FORECAST_URL =
    "https://api.openweathermap.org/data/2.5/forecast";


// ==========================================
// ELEMENTS
// ==========================================

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const themeBtn = document.getElementById("themeBtn");
const favoriteBtn = document.getElementById("favoriteBtn");
const unitToggle = document.getElementById("unitToggle");

const weatherSection = document.getElementById("weatherSection");
const forecastSection = document.getElementById("forecastSection");
const sunSection = document.getElementById("sunSection");

const loading = document.getElementById("loading");
const error = document.getElementById("error");

const cityName = document.getElementById("cityName");
const dateTime = document.getElementById("dateTime");

const temperature = document.getElementById("temperature");
const description = document.getElementById("description");

const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const visibility = document.getElementById("visibility");
const feelsLike = document.getElementById("feelsLike");

const weatherIcon = document.getElementById("weatherIcon");

const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const forecastCards = document.getElementById("forecastCards");

const favoritesDiv = document.getElementById("favorites");
const recentDiv = document.getElementById("recent");

const clearFavorites =
    document.getElementById("clearFavorites");

const clearRecent =
    document.getElementById("clearRecent");


// ==========================================
// GLOBALS
// ==========================================

let currentWeather = null;

let currentUnit = "metric";

let favorites =
    JSON.parse(localStorage.getItem("favorites")) || [];

let recentSearches =
    JSON.parse(localStorage.getItem("recent")) || [];


// ==========================================
// LOADING
// ==========================================

function showLoading() {

    loading.classList.remove("hidden");

}

function hideLoading() {

    loading.classList.add("hidden");

}


// ==========================================
// ERROR
// ==========================================

function showError(message) {

    error.textContent = message;

    error.classList.remove("hidden");

    weatherSection.classList.add("hidden");

    forecastSection.classList.add("hidden");

    sunSection.classList.add("hidden");

}

function hideError() {

    error.classList.add("hidden");

}


// ==========================================
// LOCAL STORAGE
// ==========================================

function saveFavorites() {

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

}

function saveRecent() {

    localStorage.setItem(
        "recent",
        JSON.stringify(recentSearches)
    );

}


// ==========================================
// DATE
// ==========================================

function formatDate(offsetSeconds) {

    const utc = new Date().getTime();

    const cityDate =
        new Date(utc + offsetSeconds * 1000);

    return cityDate.toLocaleString([], {

        weekday: "long",

        hour: "numeric",

        minute: "2-digit"

    });

}


// ==========================================
// TIME
// ==========================================

function unixTime(unix, offset) {

    return new Date(
        (unix + offset) * 1000
    ).toLocaleTimeString([], {

        hour: "2-digit",

        minute: "2-digit"

    });

}


// ==========================================
// ICON
// ==========================================

function weatherImage(icon) {

    return `https://openweathermap.org/img/wn/${icon}@4x.png`;

}


// ==========================================
// BACKGROUND
// ==========================================

function setBackground(weather) {

    document.body.classList.remove(

        "clear",
        "clouds",
        "rain",
        "drizzle",
        "snow",
        "mist",
        "thunderstorm"

    );

    switch (weather.toLowerCase()) {

        case "clear":

            document.body.classList.add("clear");

            break;

        case "clouds":

            document.body.classList.add("clouds");

            break;

        case "rain":

            document.body.classList.add("rain");

            break;

        case "drizzle":

            document.body.classList.add("drizzle");

            break;

        case "snow":

            document.body.classList.add("snow");

            break;

        case "mist":

        case "fog":

        case "haze":

            document.body.classList.add("mist");

            break;

        case "thunderstorm":

            document.body.classList.add("thunderstorm");

            break;
    }

}

// ==========================================
// FETCH CURRENT WEATHER
// ==========================================

async function fetchWeather(city) {

    showLoading();
    hideError();

    try {

        const response = await fetch(
            `${CURRENT_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${currentUnit}`
        );

        if (!response.ok) {

            if (response.status === 404) {
                throw new Error("City not found.");
            }

            if (response.status === 401) {
                throw new Error("Invalid API Key.");
            }

            throw new Error("Unable to fetch weather.");

        }

        const data = await response.json();

        currentWeather = data;

        displayWeather(data);

        fetchForecast(city);

    }

    catch (err) {

        hideLoading();

        showError(err.message);

    }

}


// ==========================================
// FETCH FORECAST
// ==========================================

async function fetchForecast(city) {

    try {

        const response = await fetch(
            `${FORECAST_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=${currentUnit}`
        );

        if (!response.ok) {

            throw new Error("Forecast unavailable.");

        }

        const data = await response.json();

        displayForecast(data);

        hideLoading();

        weatherSection.classList.remove("hidden");
        forecastSection.classList.remove("hidden");
        sunSection.classList.remove("hidden");

        addRecent(city);

    }

    catch (err) {

        hideLoading();

        showError(err.message);

    }

}


// ==========================================
// DISPLAY WEATHER
// ==========================================

function displayWeather(data) {

    cityName.textContent =
        `${data.name}, ${data.sys.country}`;

    dateTime.textContent =
        formatDate(data.timezone);

    temperature.textContent =
        `${Math.round(data.main.temp)}°${currentUnit === "metric" ? "C" : "F"}`;

    description.textContent =
        data.weather[0].description;

    humidity.textContent =
        `${data.main.humidity}%`;

    const windSpeed =
currentUnit === "metric"
? Math.round(data.wind.speed * 3.6)
: Math.round(data.wind.speed);

wind.textContent =
`${windSpeed} ${currentUnit==="metric"?"km/h":"mph"}`;
    visibility.textContent =
        `${(data.visibility / 1000).toFixed(1)} km`;

    feelsLike.textContent =
        `${Math.round(data.main.feels_like)}°${currentUnit === "metric" ? "C" : "F"}`;

    sunrise.textContent =
        unixTime(data.sys.sunrise, data.timezone);

    sunset.textContent =
        unixTime(data.sys.sunset, data.timezone);

    weatherIcon.src =
        weatherImage(data.weather[0].icon);

    weatherIcon.alt =
        data.weather[0].description;

    setBackground(data.weather[0].main);

}


// ==========================================
// DISPLAY FORECAST
// ==========================================

function displayForecast(data) {

    forecastCards.innerHTML = "";

    const daily = [];

    data.list.forEach(item => {

        if (item.dt_txt.includes("12:00:00")) {

            daily.push(item);

        }

    });

    daily.slice(0, 5).forEach(day => {

        const card = document.createElement("div");

        card.className = "forecastItem";

        const date = new Date(day.dt * 1000);

        card.innerHTML = `

            <h3>${date.toLocaleDateString([],{
                weekday:"short"
            })}</h3>

            <img src="${weatherImage(day.weather[0].icon)}">

            <p>${Math.round(day.main.temp)}°${currentUnit==="metric"?"C":"F"}</p>

            <p>${day.weather[0].main}</p>

        `;

        forecastCards.appendChild(card);

    });

}

// ==========================================
// GEOLOCATION
// ==========================================

function getCurrentLocation() {

    if (!navigator.geolocation) {

        showError("Geolocation is not supported.");

        return;

    }

    showLoading();

    navigator.geolocation.getCurrentPosition(

        async (position) => {

            const lat = position.coords.latitude;
            const lon = position.coords.longitude;

            try {

                const response = await fetch(

                    `${CURRENT_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`

                );

                if (!response.ok) {

                    throw new Error("Unable to fetch your location.");

                }

                const data = await response.json();

                currentWeather = data;

                displayWeather(data);

                fetchForecast(data.name);

            }

            catch (err) {

                hideLoading();

                showError(err.message);

            }

        },

        () => {

            hideLoading();

            showError("Location permission denied.");

        }

    );

}


// ==========================================
// FAVORITES
// ==========================================

function addFavorite(city) {

    if (!favorites.includes(city)) {

        favorites.push(city);

        saveFavorites();

        renderFavorites();

    }

}

function renderFavorites() {

    favoritesDiv.innerHTML = "";

    favorites.forEach(city => {

        const btn = document.createElement("div");

        btn.className = "favoriteCity";

        btn.textContent = city;

        btn.onclick = () => {

            cityInput.value = city;

            fetchWeather(city);

        };

        favoritesDiv.appendChild(btn);

    });

}


// ==========================================
// RECENT SEARCHES
// ==========================================

function addRecent(city) {

    city = city.trim();

    recentSearches =
        recentSearches.filter(c => c !== city);

    recentSearches.unshift(city);

    if (recentSearches.length > 6) {

        recentSearches.pop();

    }

    saveRecent();

    renderRecent();

}

function renderRecent() {

    recentDiv.innerHTML = "";

    recentSearches.forEach(city => {

        const btn = document.createElement("div");

        btn.className = "recentCity";

        btn.textContent = city;

        btn.onclick = () => {

            cityInput.value = city;

            fetchWeather(city);

        };

        recentDiv.appendChild(btn);

    });

}


// ==========================================
// DARK MODE
// ==========================================

function loadTheme() {

    const theme =
        localStorage.getItem("theme");

    if (theme === "dark") {

        document.body.classList.add("dark");

        themeBtn.innerHTML =
            '<i class="fa-solid fa-sun"></i>';

    }

}

function toggleTheme() {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        localStorage.setItem("theme", "dark");

        themeBtn.innerHTML =
            '<i class="fa-solid fa-sun"></i>';

    }

    else {

        localStorage.setItem("theme", "light");

        themeBtn.innerHTML =
            '<i class="fa-solid fa-moon"></i>';

    }

}


// ==========================================
// TEMPERATURE UNIT
// ==========================================

function toggleUnit() {

    if (!currentWeather) return;

    currentUnit =
        currentUnit === "metric"
        ? "imperial"
        : "metric";

    unitToggle.textContent =
        currentUnit === "metric"
        ? "Switch to °F"
        : "Switch to °C";

    fetchWeather(currentWeather.name);

}


// ==========================================
// CLEAR BUTTONS
// ==========================================

clearFavorites.onclick = () => {

    favorites = [];

    saveFavorites();

    renderFavorites();

};

clearRecent.onclick = () => {

    recentSearches = [];

    saveRecent();

    renderRecent();

};


// ==========================================
// EVENTS
// ==========================================

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (city !== "") {

        fetchWeather(city);

    }

});

cityInput.addEventListener("keydown", e => {

    if (e.key === "Enter") {

        searchBtn.click();

    }

});

locationBtn.addEventListener(

    "click",

    getCurrentLocation

);

themeBtn.addEventListener(

    "click",

    toggleTheme

);

unitToggle.addEventListener(

    "click",

    toggleUnit

);

favoriteBtn.addEventListener("click", () => {

    if (currentWeather) {

        addFavorite(currentWeather.name);

    }

});


// ==========================================
// START APP
// ==========================================

loadTheme();

renderFavorites();

renderRecent();

fetchWeather("Colombo");


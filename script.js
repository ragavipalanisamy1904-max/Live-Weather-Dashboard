
const form = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherResult = document.getElementById("weatherResult");

const weatherTypes = {
  0: ["Clear Sky", "☀️"],
  1: ["Mainly Clear", "🌤️"],
  2: ["Partly Cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Foggy", "🌫️"],
  48: ["Foggy", "🌫️"],
  51: ["Light Drizzle", "🌦️"],
  53: ["Drizzle", "🌦️"],
  55: ["Heavy Drizzle", "🌧️"],
  61: ["Light Rain", "🌧️"],
  63: ["Moderate Rain", "🌧️"],
  65: ["Heavy Rain", "🌧️"],
  71: ["Light Snow", "🌨️"],
  73: ["Snow", "❄️"],
  75: ["Heavy Snow", "❄️"],
  80: ["Rain Showers", "🌦️"],
  81: ["Rain Showers", "🌧️"],
  82: ["Heavy Showers", "⛈️"],
  95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm", "⛈️"],
  99: ["Thunderstorm", "⛈️"]
};

function getWeather(code) {
  return weatherTypes[code] || ["Weather", "🌡️"];
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (!city || !/[a-zA-Z]/.test(city)) {
    message.textContent = "Please enter a valid city name.";
    weatherResult.classList.add("hidden");
    return;
  }

  message.textContent = "Loading weather data...";
  weatherResult.classList.add("hidden");
  searchBtn.disabled = true;
  searchBtn.textContent = "Loading...";

  try {
    // Get city coordinates
    const geoUrl =
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const geoResponse = await fetch(geoUrl);

    if (!geoResponse.ok) {
      throw new Error("Unable to search for this city.");
    }

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found. Please check the spelling.");
    }

    const place = geoData.results[0];
    const { latitude, longitude, name, country } = place;

    // Get current weather and 5-day forecast
    const weatherUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

    const weatherResponse = await fetch(weatherUrl);

    if (!weatherResponse.ok) {
      throw new Error("Unable to fetch weather information.");
    }

    const data = await weatherResponse.json();

    displayWeather(name, country, data);

    message.textContent = "";

  } catch (error) {
    message.textContent = error.message;
    weatherResult.classList.add("hidden");

  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
  }
});

function displayWeather(city, country, data) {
  const current = data.current;
  const weather = getWeather(current.weather_code);

  document.getElementById("cityName").textContent =
    `${city}, ${country}`;

  document.getElementById("weatherIcon").textContent =
    current.is_day ? weather[1] : "🌙";

  document.getElementById("temperature").textContent =
    `${Math.round(current.temperature_2m)}°C`;

  document.getElementById("description").textContent =
    weather[0];

  document.getElementById("humidity").textContent =
    `${current.relative_humidity_2m}%`;

  document.getElementById("wind").textContent =
    `${current.wind_speed_10m} km/h`;

  displayForecast(data.daily);

  weatherResult.classList.remove("hidden");
}

function displayForecast(daily) {
  const forecast = document.getElementById("forecast");
  forecast.innerHTML = "";

  daily.time.forEach((date, index) => {
    const weather = getWeather(daily.weather_code[index]);

    const day = new Date(date + "T12:00:00");
    const dayName = day.toLocaleDateString("en-US", {
      weekday: "short"
    });

    const card = document.createElement("div");
    card.className = "forecast-card";

    const dayText = document.createElement("p");
    dayText.textContent = dayName;

    const icon = document.createElement("div");
    icon.className = "icon";
    icon.textContent = weather[1];

    const description = document.createElement("p");
    description.textContent = weather[0];

    const temperature = document.createElement("strong");
    temperature.textContent =
      `${Math.round(daily.temperature_2m_max[index])}° / ${Math.round(daily.temperature_2m_min[index])}°`;

    card.append(dayText, icon, description, temperature);
    forecast.appendChild(card);
  });
}

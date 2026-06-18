// ===== BACKGROUND SLIDESHOW =====
const backgroundsList = [
  "day1.jpg","day2.jpg","day3.jpg","day4.jpg","day5.jpg",
  "cloudy1.jpg","cloudy2.jpg","cloudy3.jpg","cloudy4.jpg","cloudy5.jpg",
  "rainy1.jpg","rainy2.jpg","rainy3.jpg","rainy4.jpg","rainy5.jpg",
  "night1.jpg","night2.jpg","night3.jpg","night4.jpg","night5.jpg"
];

let currentIndex = 0;

// Background div for smooth fading
const bgDiv = document.getElementById("background-slideshow");

function changeBackground() {
  bgDiv.style.opacity = "0"; // fade out

  setTimeout(() => {
    bgDiv.style.background = `linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url('media/${backgroundsList[currentIndex]}')`;
    bgDiv.style.backgroundSize = "cover";
    bgDiv.style.backgroundPosition = "center";
    bgDiv.style.opacity = "1"; // fade in

    currentIndex = (currentIndex + 1) % backgroundsList.length;
  }, 500); // half transition duration
}

// Start slideshow
changeBackground();
setInterval(changeBackground, 5000);


// ===== WEATHER SEARCH =====
const desktopInput = document.getElementById("searchCity");
desktopInput.addEventListener("keyup", function(event) {
  if (event.key === "Enter") {
    const city = desktopInput.value.trim();
    if (city) searchWeather(city);
    else document.getElementById("locationName").textContent = "Enter a city name...";
  }
});

async function searchWeather(cityInputValue) {
  const apiKey = "951d12240544bf2e35257ab3c4260349";
  const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${cityInputValue}&appid=${apiKey}&units=metric`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${cityInputValue}&appid=${apiKey}&units=metric`;

  // Show loader
  document.getElementById("locationName").innerHTML = `<img src="icons/loader.gif" id="loader1">`;
  document.getElementById("temperatureValue").innerHTML = `<img src="icons/loader.gif" id="loader2">`;
  document.getElementById("weatherType").innerHTML = `<img src="icons/loader.gif" id="loader3">`;

  try {
    const response = await fetch(weatherUrl);
    const data = await response.json();

    if (data.cod !== 200) {
      document.getElementById("locationName").textContent = "City Not Found";
      document.getElementById("temperatureValue").textContent = "";
      document.getElementById("weatherType").textContent = "";
      return;
    }

    // Update main weather info
    document.getElementById("locationName").textContent = data.name;
    document.getElementById("temperatureValue").innerHTML = data.main.temp + "<sup>°C</sup>";
    document.getElementById("weatherType").textContent = data.weather[0].description;
    document.getElementById("realFeelAdditionalValue").innerHTML = data.main.feels_like + "<sup>°C</sup>";
    document.getElementById("windSpeedAdditionalValue").textContent = data.wind.speed + " km/h";
    document.getElementById("windDirectionAdditionalValue").textContent = data.wind.deg;
    document.getElementById("visibilityAdditionalValue").textContent = (data.visibility/1000) + " km";
    document.getElementById("pressureAdditionalValue").textContent = data.main.pressure;
    document.getElementById("maxTemperatureAdditionalValue").innerHTML = data.main.temp_max + "<sup>°C</sup>";
    document.getElementById("minTemperatureAdditionalValue").innerHTML = data.main.temp_min + "<sup>°C</sup>";
    document.getElementById("humidityAdditionalValue").textContent = data.main.humidity;
    document.getElementById("sunriseAdditionalValue").textContent = new Date(data.sys.sunrise*1000).toLocaleTimeString();
    document.getElementById("sunsetAdditionalValue").textContent = new Date(data.sys.sunset*1000).toLocaleTimeString();

    // Fetch forecast
    const forecastResp = await fetch(forecastUrl);
    const forecastData = await forecastResp.json();
    const forecastContainer = document.getElementById("forecast-container");
    forecastContainer.innerHTML = '';

    const dailyForecasts = {};
    forecastData.list.forEach(entry => {
      const dateTime = new Date(entry.dt * 1000);
      const date = dateTime.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });

      if (!dailyForecasts[date]) {
        dailyForecasts[date] = {
          date: date,
          icon: `https://openweathermap.org/img/w/${entry.weather[0].icon}.png`,
          maxTemp: -Infinity,
          minTemp: Infinity,
          weatherType: entry.weather[0].main
        };
      }

      dailyForecasts[date].maxTemp = Math.max(dailyForecasts[date].maxTemp, entry.main.temp_max);
      dailyForecasts[date].minTemp = Math.min(dailyForecasts[date].minTemp, entry.main.temp_min);
    });

    Object.values(dailyForecasts).forEach(day => {
      const card = document.createElement('div');
      card.classList.add('daily-forecast-card');
      card.innerHTML = `
        <p class="daily-forecast-date">${day.date}</p>
        <div class="daily-forecast-logo"><img class="imgs-as-icons" src="${day.icon}"></div>
        <div class="max-min-temperature-daily-forecast">
          <span class="max-daily-forecast">${Math.round(day.maxTemp)}<sup>°C</sup></span>
          <span class="min-daily-forecast">${Math.round(day.minTemp)}<sup>°C</sup></span>
        </div>
        <p class="weather-type-daily-forecast">${day.weatherType}</p>
      `;
      forecastContainer.appendChild(card);
    });

  } catch (err) {
    console.error(err);
    document.getElementById("locationName").textContent = "Error fetching weather";
  }
}


document.addEventListener("DOMContentLoaded", () => {
  const apiKey = "f83913ce0d70c0c0ff0456cf14d09155";

  // === Grab HTML elements ===
  const searchInput = document.getElementById("searchInput");
  const cityName= document.getElementById("cityName");
  const chanceOfRain = document.getElementById("chanceOfRain");
  const temperature = document.getElementById("temperature");
  const weatherIcon = document.getElementById("weatherIcon");
  const todayForecastContainer = document.querySelector("#todayForecast .forecast-time").children;
  const realFeel = document.getElementById("realFeel");
  const wind = document.getElementById("wind");
  const humidity = document.getElementById("humidity");
  const forecast7Days = document.getElementById("sevenDayForecast");
  const searchBtn = document.querySelector(".search-btn");
    const loader = document.getElementById("loader");
  // === Search on Enter ===
  window.addEventListener("load", () => {
  document.getElementById("loadingSpinner").style.display = "flex";
  performSearch(); // or you can just hide after delay
});
   searchBtn.addEventListener("click", () => {
    const city = searchInput.value.trim();
     document.getElementById("loadingSpinner").style.display = "flex";
       performSearch();
    if (city) getWeatherData(city);
    
  });
  function performSearch() {
  setTimeout(function() {
    document.getElementById("loadingSpinner").style.display = "none"; 
  }, 2000); 
}


  // === Fetch weather data ===
  async function getWeatherData(city) {
    try {
      // --- Current weather API ---
      const resCurrent = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`);
      if (!resCurrent.ok) throw new Error("City not found");
      const dataCurrent = await resCurrent.json();

      // Update current weather UI
      cityName.textContent = dataCurrent.name;
      chanceOfRain.textContent = `Chance of rain: ${dataCurrent.clouds.all}%`;
      temperature.textContent = `${Math.round(dataCurrent.main.temp)}℃`;
      weatherIcon.src = getOpenWeatherIconUrl(dataCurrent.weather[0].icon);
      realFeel.textContent = `${Math.round(dataCurrent.main.feels_like)}℃`;
      wind.textContent = `${dataCurrent.wind.speed} km/h`;
      humidity.textContent = `${dataCurrent.clouds.all}%`;

      // --- Forecast API (5 day / 3 hour) ---
      const resForecast = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`);
      if (!resForecast.ok) throw new Error("Forecast not found");
      const dataForecast = await resForecast.json();

      updateTodayForecast(dataForecast);
      update7DayForecast(dataForecast);

    } catch (err) {
      console.error(err);
      alert("City not found. Please check the name.");
    }
  }

  // === Update today's hourly forecast ===
  function updateTodayForecast(data) {
    for (let i = 0; i < todayForecastContainer.length; i++) {
      const forecast = data.list[i];
      const dt = new Date(forecast.dt_txt);
      const hour = dt.getHours();
      const ampm = hour >= 12 ? "PM" : "AM";
      const hour12 = hour % 12 === 0 ? 12 : hour % 12;

      const block = todayForecastContainer[i];
      block.querySelector("h6").textContent = `${hour12}:00 ${ampm}`;
      block.querySelector("img").src = getOpenWeatherIconUrl(forecast.weather[0].icon);
      block.querySelector("h6.py-2").textContent = `${Math.round(forecast.main.temp)}℃`;
    }
  }

  // === Update 7-day forecast ===
  function update7DayForecast(data) {
    const daysMap = {};
    data.list.forEach(item => {
      const date = item.dt_txt.split(" ")[0];
      if (!daysMap[date]) daysMap[date] = item;
    });

    const dayKeys = Object.keys(daysMap).slice(0, 7);
    const forecastHtml = dayKeys.map((dateStr, idx) => {
      const item = daysMap[dateStr];
      const dayName = new Date(dateStr).toLocaleDateString("en-US", { weekday: "short" });

      return `
        <div class="d-flex justify-content-between  mx-5 horizontal-line">
          <h6 class="text pt-4">${idx === 0 ? "Today" : dayName}</h6>
          <p><img src="${getOpenWeatherIconUrl(item.weather[0].icon)}" </p>
          <div class="d-flex pt-4">
            <h6>${Math.round(item.main.temp_max)}</h6>
            <h6 class="text">/${Math.round(item.main.temp_min)}</h6>
          </div>
        </div>
      `;
    }).join("");

    forecast7Days.innerHTML = `<p class="py-4 px-4">7 DAY FORECAST</p>${forecastHtml}`;
  }

  // === Helper to get OpenWeather icon URL ===
  function getOpenWeatherIconUrl(icon) {
    return `https://openweathermap.org/img/wn/${icon}@2x.png`;
  }

  // === Dropdown toggle on mobile ===
  const toggleBtn = document.querySelector('.toggle-btn');
  const dropdownMenu = document.getElementById('dropdownMenu');

  if (toggleBtn && dropdownMenu) {
    toggleBtn.addEventListener('click', () => {
      dropdownMenu.classList.toggle('show');
    });
  }

  // === Load default city ===
  getWeatherData("Nagpur");
});

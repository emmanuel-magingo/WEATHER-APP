const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const geoBtn = document.getElementById('geoBtn');
const themeToggle = document.getElementById('themeToggle');
const hourlyForecast = document.getElementById('hourlyForecast');
const dailyForecast = document.getElementById('dailyForecast');
const particlesLayer = document.getElementById('weatherParticles');

const elements = {
  temperature: document.getElementById('temperature'),
  cityName: document.getElementById('cityName'),
  condition: document.getElementById('condition'),
  wind: document.getElementById('wind'),
  humidity: document.getElementById('humidity'),
  feelsLike: document.getElementById('feelsLike'),
  visibility: document.getElementById('visibility'),
  sunrise: document.getElementById('sunrise'),
  sunset: document.getElementById('sunset'),
  uvIndex: document.getElementById('uvIndex'),
  airQuality: document.getElementById('airQuality'),
  pressure: document.getElementById('pressure'),
  lastUpdated: document.getElementById('lastUpdated'),
  illustration: document.getElementById('weatherIllustration')
};

const fallbackWeather = {
  city: 'San Francisco',
  country: 'US',
  temperature: 24,
  feelsLike: 23,
  condition: 'Clear sky',
  weatherCode: 0,
  wind: 7,
  humidity: 54,
  visibility: 14,
  uv: 4,
  pressure: 1013,
  sunrise: '06:12',
  sunset: '20:08',
  hourly: Array.from({ length: 8 }, (_, index) => ({
    time: `${(index + 7) % 24}`.padStart(2, '0') + ':00',
    temp: 20 + (index % 3) * 2,
    code: index % 2 === 0 ? 1 : 0
  })),
  daily: Array.from({ length: 7 }, (_, index) => ({
    label: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index],
    min: 18 + index,
    max: 24 + index,
    code: index % 3 === 0 ? 2 : index % 3 === 1 ? 61 : 0
  }))
};

function initParticles() {
  particlesLayer.innerHTML = '';
  for (let i = 0; i < 18; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'particle';
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.top = `${Math.random() * 100}%`;
    particle.style.animationDelay = `${Math.random() * 8}s`;
    particle.style.animationDuration = `${10 + Math.random() * 6}s`;
    particlesLayer.appendChild(particle);
  }
}

let manualThemeSelection = false;

function setTheme(mode, isAuto = false) {
  if (!isAuto) manualThemeSelection = true;
  document.documentElement.setAttribute('data-theme', mode);
  document.body.setAttribute('data-theme', mode);
  document.body.classList.toggle('night', mode === 'dark');
  document.body.classList.toggle('day', mode === 'light');
  themeToggle.textContent = mode === 'dark' ? '☀' : '☾';
}

function getWeatherMeta(code, isDay = true) {
  const items = {
    0: { label: 'Clear sky', className: 'clear', icon: '☀' },
    1: { label: 'Mostly clear', className: 'clear', icon: '☀' },
    2: { label: 'Partly cloudy', className: 'clouds', icon: '☁' },
    3: { label: 'Overcast', className: 'clouds', icon: '☁' },
    45: { label: 'Fog', className: 'fog', icon: '◌' },
    48: { label: 'Rime fog', className: 'fog', icon: '◌' },
    51: { label: 'Light drizzle', className: 'rain', icon: '🌦' },
    53: { label: 'Drizzle', className: 'rain', icon: '🌦' },
    55: { label: 'Heavy drizzle', className: 'rain', icon: '🌦' },
    61: { label: 'Light rain', className: 'rain', icon: '🌧' },
    63: { label: 'Rain', className: 'rain', icon: '🌧' },
    65: { label: 'Heavy rain', className: 'rain', icon: '🌧' },
    71: { label: 'Light snow', className: 'snow', icon: '❄' },
    73: { label: 'Snow', className: 'snow', icon: '❄' },
    75: { label: 'Heavy snow', className: 'snow', icon: '❄' },
    95: { label: 'Thunderstorm', className: 'storm', icon: '⛈' },
    96: { label: 'Thunderstorm', className: 'storm', icon: '⛈' },
    99: { label: 'Thunderstorm', className: 'storm', icon: '⛈' }
  };

  const fallback = items[code] || items[0];
  if (!isDay && fallback.className === 'clear') {
    return { ...fallback, label: 'Clear night', className: 'night', icon: '☾' };
  }
  return fallback;
}

function getAirQualityLabel(code) {
  if (code >= 80) return 'Excellent';
  if (code >= 50) return 'Good';
  return 'Moderate';
}

function formatTime(value) {
  const date = new Date(value);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

function formatDay(value) {
  return new Date(value).toLocaleDateString([], { weekday: 'short' });
}

function updateWeatherUI(data, cityName, country) {
  const meta = getWeatherMeta(data.weatherCode, data.isDay);
  const airQuality = getAirQualityLabel(data.airQuality || 60);

  elements.temperature.textContent = `${Math.round(data.temperature)}°`;
  elements.cityName.textContent = `${cityName}${country ? `, ${country}` : ''}`;
  elements.condition.textContent = meta.label;
  elements.wind.textContent = `${Math.round(data.wind)} km/h`;
  elements.humidity.textContent = `${Math.round(data.humidity)}%`;
  elements.feelsLike.textContent = `${Math.round(data.feelsLike)}°`;
  elements.visibility.textContent = `${Math.round(data.visibility)} km`;
  elements.sunrise.textContent = data.sunrise;
  elements.sunset.textContent = data.sunset;
  elements.uvIndex.textContent = data.uv.toFixed(1);
  elements.airQuality.textContent = airQuality;
  elements.pressure.textContent = `${Math.round(data.pressure)} hPa`;
  elements.lastUpdated.textContent = `Updated ${new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
  if (!manualThemeSelection) setTheme(data.isDay ? 'light' : 'dark', true);
  const dayNightClass = data.isDay ? 'day' : 'night';
  elements.illustration.className = `weather-visual ${meta.className} ${dayNightClass}`;
  elements.illustration.innerHTML = `
    <div class="sun"></div>
    <div class="moon"></div>
    <div class="cloud cloud-a"></div>
    <div class="cloud cloud-b"></div>
    <div class="cloud cloud-c"></div>
    <div class="rain-stream"></div>
    <div class="snow-flakes"></div>
    <div class="mist"></div>
    <div class="storm-flash"></div>
  `;

  renderHourly(data.hourly);
  renderDaily(data.daily);
}

function renderHourly(hours) {
  hourlyForecast.innerHTML = '';
  hours.slice(0, 8).forEach((hour) => {
    const meta = getWeatherMeta(hour.code, true);
    const item = document.createElement('div');
    item.className = 'hour-card';
    item.innerHTML = `
      <div class="time">${hour.time}</div>
      <div class="hour-icon">${meta.icon}</div>
      <div class="temp">${Math.round(hour.temp)}°</div>
    `;
    hourlyForecast.appendChild(item);
  });
}

function renderDaily(days) {
  dailyForecast.innerHTML = '';
  days.slice(0, 7).forEach((day) => {
    const meta = getWeatherMeta(day.code, true);
    const item = document.createElement('div');
    item.className = 'day-card';
    item.innerHTML = `
      <div class="day-main">
        <div class="day-name">${day.label}</div>
        <div class="hour-icon">${meta.icon}</div>
      </div>
      <div class="day-temp">${Math.round(day.min)}° / ${Math.round(day.max)}°</div>
    `;
    dailyForecast.appendChild(item);
  });
}

function renderFallback() {
  const data = {
    temperature: fallbackWeather.temperature,
    feelsLike: fallbackWeather.feelsLike,
    weatherCode: fallbackWeather.weatherCode,
    isDay: true,
    wind: fallbackWeather.wind,
    humidity: fallbackWeather.humidity,
    visibility: fallbackWeather.visibility,
    uv: fallbackWeather.uv,
    pressure: fallbackWeather.pressure,
    sunrise: fallbackWeather.sunrise,
    sunset: fallbackWeather.sunset,
    hourly: fallbackWeather.hourly,
    daily: fallbackWeather.daily,
    airQuality: 60
  };
  updateWeatherUI(data, fallbackWeather.city, fallbackWeather.country);
}

async function searchWeather(query) {
  const normalized = query.trim();
  if (!normalized) return;

  try {
    const geocodeRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(normalized)}&count=1&language=en&format=json`);
    const geocode = await geocodeRes.json();
    const result = geocode.results?.[0];
    if (!result) throw new Error('Location not found');

    const forecastRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${result.latitude}&longitude=${result.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,visibility,uv_index,is_day,surface_pressure&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`
    );
    const forecast = await forecastRes.json();

    const mapped = {
      temperature: forecast.current.temperature_2m,
      feelsLike: forecast.current.apparent_temperature,
      weatherCode: forecast.current.weather_code,
      isDay: forecast.current.is_day,
      wind: forecast.current.wind_speed_10m,
      humidity: forecast.current.relative_humidity_2m,
      visibility: forecast.current.visibility / 1000,
      uv: forecast.current.uv_index,
      pressure: forecast.current.surface_pressure,
      sunrise: new Date(forecast.daily.sunrise[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      sunset: new Date(forecast.daily.sunset[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      hourly: forecast.hourly.time.slice(0, 8).map((time, index) => ({
        time: new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
        temp: forecast.hourly.temperature_2m[index],
        code: forecast.hourly.weather_code[index]
      })),
      daily: forecast.daily.time.slice(0, 7).map((day, index) => ({
        label: formatDay(day),
        min: forecast.daily.temperature_2m_min[index],
        max: forecast.daily.temperature_2m_max[index],
        code: forecast.daily.weather_code[index]
      })),
      airQuality: 60
    };

    updateWeatherUI(mapped, result.name, result.country_code);
  } catch (error) {
    console.error(error);
    renderFallback();
  }
}

function useCurrentLocation() {
  if (!navigator.geolocation) {
    renderFallback();
    return;
  }

  navigator.geolocation.getCurrentPosition(async (position) => {
    try {
      const forecastRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${position.coords.latitude}&longitude=${position.coords.longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,visibility,uv_index,is_day,surface_pressure&hourly=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto`
      );
      const forecast = await forecastRes.json();
      const mapped = {
        temperature: forecast.current.temperature_2m,
        feelsLike: forecast.current.apparent_temperature,
        weatherCode: forecast.current.weather_code,
        isDay: forecast.current.is_day,
        wind: forecast.current.wind_speed_10m,
        humidity: forecast.current.relative_humidity_2m,
        visibility: forecast.current.visibility / 1000,
        uv: forecast.current.uv_index,
        pressure: forecast.current.surface_pressure,
        sunrise: new Date(forecast.daily.sunrise[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
        sunset: new Date(forecast.daily.sunset[0]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
        hourly: forecast.hourly.time.slice(0, 8).map((time, index) => ({
          time: new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
          temp: forecast.hourly.temperature_2m[index],
          code: forecast.hourly.weather_code[index]
        })),
        daily: forecast.daily.time.slice(0, 7).map((day, index) => ({
          label: formatDay(day),
          min: forecast.daily.temperature_2m_min[index],
          max: forecast.daily.temperature_2m_max[index],
          code: forecast.daily.weather_code[index]
        })),
        airQuality: 60
      };
      updateWeatherUI(mapped, 'Current location', '');
    } catch (error) {
      console.error(error);
      renderFallback();
    }
  }, () => renderFallback());
}

searchBtn.addEventListener('click', () => searchWeather(cityInput.value));
cityInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') searchWeather(cityInput.value);
});
geoBtn.addEventListener('click', useCurrentLocation);
themeToggle.addEventListener('click', () => {
  const currentTheme = document.body.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
  setTheme(currentTheme);
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.error('SW registration failed', err));
  });
}

initParticles();
setTheme('dark');
renderFallback();
searchWeather('San Francisco');
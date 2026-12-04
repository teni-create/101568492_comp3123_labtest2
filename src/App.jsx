import { useCallback, useEffect, useState } from "react";
import "./App.css";

function weatherInfo(code, isDay = 1) {
  if (code === 0) {
    return isDay
      ? { label: "Clear sky", icon: "☀️", theme: "sunny" }
      : { label: "Clear night", icon: "🌙", theme: "night" };
  }
  if ([1, 2].includes(code)) {
    return { label: "Partly cloudy", icon: "🌤️", theme: "cloudy" };
  }
  if (code === 3) {
    return { label: "Overcast", icon: "☁️", theme: "cloudy" };
  }
  if ([45, 48].includes(code)) {
    return { label: "Foggy", icon: "🌫️", theme: "cloudy" };
  }
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { label: "Rainy", icon: "🌧️", theme: "rainy" };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { label: "Snowy", icon: "❄️", theme: "snowy" };
  }
  if ([95, 96, 99].includes(code)) {
    return { label: "Thunderstorm", icon: "⛈️", theme: "stormy" };
  }
  return { label: "Mixed conditions", icon: "🌥️", theme: "cloudy" };
}

function timeLabel(value) {
  return value?.split("T")[1]?.slice(0, 5) ?? "--:--";
}

function HourlyForecast({ hours }) {
  if (!hours?.length) return null;

  const temperatures = hours.map((hour) => hour.temperature);
  const minTemp = Math.min(...temperatures);
  const maxTemp = Math.max(...temperatures);
  const range = maxTemp - minTemp || 1;

  const points = temperatures
    .map((temp, index) => {
      const x = 12 + (index / Math.max(hours.length - 1, 1)) * 576;
      const y = 120 - ((temp - minTemp) / range) * 86;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <section className="panel hourly-panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">THE NEXT 24 HOURS</p>
          <h2>Hourly forecast</h2>
        </div>
        <span className="chart-legend"><i /> Temperature</span>
      </div>

      <div className="chart">
        <div className="chart-labels">
          <span>{Math.round(maxTemp)}°</span>
          <span>{Math.round(minTemp)}°</span>
        </div>

        <svg viewBox="0 0 600 145" role="img" aria-label="Hourly temperature graph">
          <line x1="12" y1="128" x2="588" y2="128" className="chart-axis" />
          <polyline points={points} className="temperature-line" />
          {hours.map((hour, index) => {
            const x = 12 + (index / Math.max(hours.length - 1, 1)) * 576;
            const y = 120 - ((hour.temperature - minTemp) / range) * 86;
            return (
              <circle
                key={hour.time}
                cx={x}
                cy={y}
                r="3"
                className="chart-dot"
              />
            );
          })}
        </svg>
      </div>

      <div className="hour-strip">
        {hours.map((hour) => {
          const info = weatherInfo(hour.code, hour.isDay);
          return (
            <div className="hour-item" key={hour.time}>
              <span className="hour-time">{timeLabel(hour.time)}</span>
              <span className="hour-icon" aria-hidden="true">{info.icon}</span>
              <strong>{Math.round(hour.temperature)}°</strong>
              <span className="hour-rain">☂ {hour.rainChance}%</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function WeatherDetails({ daily }) {
  const stats = [
    {
      icon: "↑",
      label: "High",
      value: `${Math.round(daily.temperature_2m_max[0])}°`,
    },
    {
      icon: "↓",
      label: "Low",
      value: `${Math.round(daily.temperature_2m_min[0])}°`,
    },
    {
      icon: "☂",
      label: "Rain chance",
      value: `${daily.precipitation_probability_max?.[0] ?? 0}%`,
    },
    {
      icon: "🌅",
      label: "Sunrise",
      value: timeLabel(daily.sunrise?.[0]),
    },
    {
      icon: "🌇",
      label: "Sunset",
      value: timeLabel(daily.sunset?.[0]),
    },
  ];

  return (
    <section className="panel details-panel">
      <p className="eyebrow">TODAY AT A GLANCE</p>
      <div className="stats-grid">
        {stats.map((stat) => (
          <div className="stat" key={stat.label}>
            <span className="stat-icon" aria-hidden="true">{stat.icon}</span>
            <span className="stat-label">{stat.label}</span>
            <strong>{stat.value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

function CurrentWeather({ place, current }) {
  const info = weatherInfo(current.weather_code, current.is_day);

  return (
    <section className="current-card">
      <div>
        <p className="location">
          {place.name}{place.country ? `, ${place.country}` : ""}
        </p>
        <div className="current-temperature">
          <span>{Math.round(current.temperature_2m)}°</span>
          <span className="current-icon" aria-hidden="true">{info.icon}</span>
        </div>
        <h2>{info.label}</h2>
        <p className="feels-like">
          Feels like {Math.round(current.apparent_temperature)}°
        </p>
      </div>

      <div className="current-extra">
        <span>Humidity <strong>{current.relative_humidity_2m}%</strong></span>
        <span>Wind <strong>{Math.round(current.wind_speed_10m)} km/h</strong></span>
      </div>
    </section>
  );
}

export default function App() {
  const [city, setCity] = useState("Toronto");
  const [place, setPlace] = useState(null);
  const [weather, setWeather] = useState(null);
  const [recentCities, setRecentCities] = useState([]);
  const [showRecent, setShowRecent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadWeather = useCallback(async (cityName) => {
    setLoading(true);
    setError("");

    try {
      const geoResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`
      );
      if (!geoResponse.ok) throw new Error("City search failed.");

      const geoData = await geoResponse.json();
      if (!geoData.results?.length) {
        throw new Error("City not found. Check the spelling and try again.");
      }

      const foundPlace = geoData.results[0];
      const params = new URLSearchParams({
        latitude: foundPlace.latitude,
        longitude: foundPlace.longitude,
        current:
          "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",
        hourly: "temperature_2m,precipitation_probability,weather_code,is_day",
        daily:
          "temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset",
        forecast_days: "1",
        timezone: "auto",
      });

      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?${params}`
      );
      if (!weatherResponse.ok) {
        throw new Error("Weather data could not be loaded.");
      }

      const data = await weatherResponse.json();
      const today = data.current.time.slice(0, 10);

      const hours = data.hourly.time
        .map((time, index) => ({
          time,
          temperature: data.hourly.temperature_2m[index],
          rainChance: data.hourly.precipitation_probability[index] ?? 0,
          code: data.hourly.weather_code[index],
          isDay: data.hourly.is_day[index],
        }))
        .filter((hour) => hour.time.startsWith(today));

      setPlace(foundPlace);
      setWeather({ ...data, hours });
      setCity(foundPlace.name);
      setRecentCities((previous) => [
        foundPlace.name,
        ...previous.filter(
          (name) => name.toLowerCase() !== foundPlace.name.toLowerCase()
        ),
      ].slice(0, 5));
      setShowRecent(false);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeather("Toronto");
  }, [loadWeather]);

  function handleSubmit(event) {
    event.preventDefault();
    if (city.trim()) loadWeather(city.trim());
  }

  const theme = weather
    ? weatherInfo(weather.current.weather_code, weather.current.is_day).theme
    : "cloudy";

  return (
    <main className={`app weather-${theme}`}>
      <div className="weather-background" aria-hidden="true" />

      <div className="app-content">
        <header className="header">
          <p className="eyebrow">YOUR LOCAL FORECAST</p>
          <h1>Weather <span>Today</span></h1>
          <p>Current conditions and the hours ahead.</p>
        </header>

        <div className="location-picker">
          <button
            className="location-pill"
            type="button"
            aria-expanded={showRecent}
            onClick={() => setShowRecent((open) => !open)}
          >
            {place?.name ?? city}
            <span className="chevron" aria-hidden="true">⌄</span>
          </button>

          {showRecent && (
            <div className="location-menu">
              <form className="dropdown-search" onSubmit={handleSubmit}>
                <button
                  className="search-icon"
                  type="submit"
                  aria-label="Search city"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="10.8" cy="10.8" r="6.8" />
                    <path d="m16 16 5 5" />
                  </svg>
                </button>
                <input
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="Search a city"
                  aria-label="City name"
                  autoComplete="off"
                />
                <button
                  className="search-button"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? "…" : "Go"}
                </button>
              </form>

              {recentCities.length > 0 && (
                <div className="recent-city-list">
                  <p>Recent searches</p>
                  {recentCities.map((name) => (
                    <button
                      type="button"
                      key={name}
                      onClick={() => loadWeather(name)}
                    >
                      ◷ &nbsp; {name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {error && <p className="error" role="alert">{error}</p>}

        {weather && place && (
          <>
            <CurrentWeather place={place} current={weather.current} />
            <WeatherDetails daily={weather.daily} />
            <HourlyForecast hours={weather.hours} />
          </>
        )}

        <footer className="footer">Weather data by Open-Meteo</footer>
      </div>
    </main>
  );
}
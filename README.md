# COMP3123 Lab Test 2 — Weather Forecast

Weather Forecast is a React application that displays current weather and an hourly forecast for a searched city. Weather data is provided by Open-Meteo.

## Features

- Search for a city and view recent searches.
- Display current temperature, conditions, feels-like temperature, humidity, and wind speed.
- Show the day's high and low temperatures, precipitation chance, sunrise, and sunset.
- View the next 24 hours in a temperature graph and hourly forecast cards.
- Change the page background to reflect the current weather conditions.

## Built with

- React
- Vite
- JavaScript
- CSS
- Open-Meteo Geocoding API and Forecast API

## Run locally

You need Node.js and npm installed.

1. Clone this repository:

   ```bash
   git clone https://github.com/YOUR-USERNAME/101568492_comp3123_labtest2.git
   cd 101568492_comp3123_labtest2
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open the local URL printed in the terminal.

To create a production build, run:

```bash
npm run build
```

## Weather data APIs

- **City search:** `https://geocoding-api.open-meteo.com/v1/search`
- **Weather forecast:** `https://api.open-meteo.com/v1/forecast`

The forecast request uses the selected city's coordinates and requests current, hourly, and daily weather data. No API key is required for these Open-Meteo endpoints.

## Deployment

Production URL: **Add the deployed application URL here after deployment.**

The app can be deployed by importing this GitHub repository into Vercel. Vercel should detect Vite automatically. Use `npm run build` as the build command and `dist` as the output directory if those values are requested.

## Screenshots

Add screenshots of the application and API responses to the submission evidence document required for the lab test.

## Credits

Weather data: [Open-Meteo](https://open-meteo.com/)

const cityInput = document.getElementById("cityInput");
const weatherCard = document.getElementById("weatherCard");
const loading = document.getElementById("loading");
const error = document.getElementById("error");


// Search weather by city name
async function searchWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        showError("Please enter a city name.");
        return;
    }

    try {

        showLoading();

        // Convert city name into latitude and longitude
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
        );

        const geoData = await geoResponse.json();

        if (!geoData.results) {
            throw new Error("City not found.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        await getWeather(
            latitude,
            longitude,
            location.name,
            location.country
        );

    } catch (err) {

        showError(err.message);

    } finally {

        hideLoading();
    }
}


// Get weather using latitude and longitude
async function getWeather(latitude, longitude, city, country) {

    const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&timezone=auto`
    );

    if (!weatherResponse.ok) {
        throw new Error("Unable to get weather data.");
    }

    const weatherData = await weatherResponse.json();

    const current = weatherData.current;

    document.getElementById("cityName").textContent = city;
    document.getElementById("countryName").textContent = country;

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m);

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("feelsLike").textContent =
        Math.round(current.apparent_temperature) + "°C";

    document.getElementById("windSpeed").textContent =
        current.wind_speed_10m + " km/h";

    const weatherInfo = getWeatherDescription(current.weather_code);

    document.getElementById("weatherIcon").textContent =
        weatherInfo.icon;

    document.getElementById("weatherDescription").textContent =
        weatherInfo.description;

    weatherCard.style.display = "block";
}


// Get weather using user's current location
function getLocationWeather() {

    if (!navigator.geolocation) {
        showError("Geolocation is not supported by your browser.");
        return;
    }

    showLoading();

    navigator.geolocation.getCurrentPosition(

        async function(position) {

            try {

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                await getWeather(
                    latitude,
                    longitude,
                    "Your Location",
                    ""
                );

            } catch (err) {

                showError("Unable to get weather data.");

            } finally {

                hideLoading();
            }
        },

        function() {

            hideLoading();
            showError(
                "Location permission denied. Please enter a city manually."
            );

        }
    );
}


// Convert weather code into description and icon
function getWeatherDescription(code) {

    if (code === 0) {
        return {
            description: "Clear sky",
            icon: "☀️"
        };
    }

    if (code === 1 || code === 2) {
        return {
            description: "Partly cloudy",
            icon: "🌤️"
        };
    }

    if (code === 3) {
        return {
            description: "Overcast",
            icon: "☁️"
        };
    }

    if (code >= 45 && code <= 48) {
        return {
            description: "Foggy",
            icon: "🌫️"
        };
    }

    if (code >= 51 && code <= 67) {
        return {
            description: "Rain",
            icon: "🌧️"
        };
    }

    if (code >= 71 && code <= 77) {
        return {
            description: "Snow",
            icon: "❄️"
        };
    }

    if (code >= 80 && code <= 82) {
        return {
            description: "Rain showers",
            icon: "🌦️"
        };
    }

    if (code >= 95) {
        return {
            description: "Thunderstorm",
            icon: "⛈️"
        };
    }

    return {
        description: "Unknown weather",
        icon: "🌡️"
    };
}


// Show loading message
function showLoading() {

    loading.style.display = "block";
    error.textContent = "";
}


// Hide loading message
function hideLoading() {

    loading.style.display = "none";
}


// Show error message
function showError(message) {

    error.textContent = message;
    weatherCard.style.display = "none";
}
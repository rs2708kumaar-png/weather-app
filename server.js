
// OpenWeatherMap API Key
const API_KEY = "YOUR_API_KEY";


// Select HTML Elements
const searchForm = document.getElementById("searchForm");

const cityInput = document.getElementById("cityInput");

const searchBtn = document.getElementById("searchBtn");

const errorMessage = document.getElementById("errorMessage");

const loadingMessage = document.getElementById("loadingMessage");

const weatherDashboard = document.getElementById("weatherDashboard");

const initialMessage = document.getElementById("initialMessage");

const forecastContainer = document.getElementById("forecastContainer");


// Search Form Event
searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    // Input Validation
    if (!city) {
        showError("Please enter a city name.");
        return;
    }

    if (city.length > 60 || !/^[\p{L}\s,.'-]+$/u.test(city)) {
        showError("Please enter a valid city name.");
        return;
    }

    if (API_KEY === "YOUR_API_KEY" || !API_KEY.trim()) {
        showError("Please add your OpenWeatherMap API key in script.js.");
        return;
    }

    getWeather(city);

});


// Fetch Weather Data
async function getWeather(city) {

    try {

        // Show Loading
        loadingMessage.style.display = "block";

        searchBtn.disabled = true;
        searchBtn.textContent = "Loading...";

        errorMessage.textContent = "";

        weatherDashboard.hidden = true;
        initialMessage.style.display = "none";


        // API URLs
        const currentURL =
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const forecastURL =
            `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;


        // Fetch Both APIs
        const [currentResponse, forecastResponse] =
            await Promise.all([
                fetch(currentURL),
                fetch(forecastURL)
            ]);


        // Handle API Errors
        if (!currentResponse.ok) {

            if (currentResponse.status === 404) {
                throw new Error("City not found. Please check the spelling.");
            }

            if (currentResponse.status === 401) {
                throw new Error("Invalid API key. Please check your API key.");
            }

            throw new Error("Unable to fetch current weather.");
        }

        if (!forecastResponse.ok) {

            if (forecastResponse.status === 401) {
                throw new Error("Invalid API key.");
            }

            throw new Error("Unable to fetch the weather forecast.");
        }


        // Convert Response to JSON
        const currentData = await currentResponse.json();

        const forecastData = await forecastResponse.json();


        // Display Data
        displayCurrentWeather(currentData);

        displayForecast(forecastData);


        // Show Dashboard
        weatherDashboard.hidden = false;

    }

    catch (error) {

        showError(error.message);

    }

    finally {

        // Hide Loading
        loadingMessage.style.display = "none";

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }

}


// Display Current Weather
function displayCurrentWeather(data) {

    // City Name
    document.getElementById("cityName").textContent =
        `${data.name}, ${data.sys.country}`;


    // Current Date
    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric"
        });


    // Temperature
    document.getElementById("temperature").textContent =
        Math.round(data.main.temp);


    // Feels Like
    document.getElementById("feelsLike").textContent =
        Math.round(data.main.feels_like);


    // Weather Description
    document.getElementById("weatherDescription").textContent =
        data.weather[0].description;


    // Weather Icon
    const iconCode = data.weather[0].icon;

    const weatherIcon = document.getElementById("weatherIcon");

    weatherIcon.src =
        `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

    weatherIcon.alt = data.weather[0].description;


    // Humidity
    document.getElementById("humidity").textContent =
        data.main.humidity + "%";


    // Wind Speed (m/s to km/h)
    document.getElementById("windSpeed").textContent =
        (data.wind.speed * 3.6).toFixed(1) + " km/h";


    // Pressure
    document.getElementById("pressure").textContent =
        data.main.pressure + " hPa";


    // Visibility
    document.getElementById("visibility").textContent =
        (data.visibility / 1000).toFixed(1) + " km";

}


// Display 5-Day Forecast
function displayForecast(data) {

    forecastContainer.replaceChildren();

    // Group forecast entries by local calendar date
    const dailyForecast = {};

    data.list.forEach(item => {

        const date = item.dt_txt.split(" ")[0];

        if (!dailyForecast[date]) {
            dailyForecast[date] = [];
        }

        dailyForecast[date].push(item);

    });


    // Select the entry closest to 12:00 for each day
    const days = Object.values(dailyForecast)
        .map(entries => {

            return entries.reduce((best, item) => {

                const hour = Number(item.dt_txt.slice(11, 13));

                const bestHour =
                    Number(best.dt_txt.slice(11, 13));

                return Math.abs(hour - 12) <
                       Math.abs(bestHour - 12)
                    ? item
                    : best;

            });

        })
        .slice(0, 5);


    // Create Forecast Cards
    days.forEach(day => {

        const card = document.createElement("article");

        card.className = "forecast-card";


        // Day Name in the City's Time Zone
        const localDate = new Date(
            (day.dt + data.city.timezone) * 1000
        );

        const dayName = localDate.toLocaleDateString(
            "en-US",
            {
                weekday: "short",
                timeZone: "UTC"
            }
        );


        // Weather Icon
        const icon = document.createElement("img");

        icon.src =
            `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;

        icon.alt = day.weather[0].description;


        // Day
        const dayText = document.createElement("p");

        dayText.textContent = dayName;


        // Temperature
        const temperature = document.createElement("h3");

        temperature.textContent =
            Math.round(day.main.temp) + "°C";


        // Weather Description
        const description = document.createElement("small");

        description.textContent =
            day.weather[0].description;


        // Add Elements to Card
        card.append(
            dayText,
            icon,
            temperature,
            description
        );


        // Add Card to Dashboard
        forecastContainer.appendChild(card);

    });

}


// Display Error Message
function showError(message) {

    errorMessage.textContent = message;

    weatherDashboard.hidden = true;

    initialMessage.style.display = "none";

}

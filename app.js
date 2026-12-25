const cityInput = document.getElementById("cityInput");

const message = document.getElementById("message");

const weather = document.getElementById("weather");

// عرض وصف حالة الطقس
function getWeatherDescription(code) {

    const descriptions = {
        0: "سماء صافية",
        1: "غائم جزئياً",
        2: "غائم جزئياً",
        3: "غائم",
        45: "ضباب",
        48: "ضباب",
        51: "رذاذ خفيف",
        61: "مطر خفيف",
        63: "مطر متوسط",
        65: "مطر غزير",
        71: "ثلوج خفيفة",
        73: "ثلوج متوسطة",
        75: "ثلوج كثيفة",
        95: "عاصفة رعدية"
    };

    return descriptions[code] || "حالة جوية غير محددة";
}


// جلب عمليات البحث السابقة
function getHistory() {

    return JSON.parse(
        localStorage.getItem("recentCities")
    ) || [];

}


// حفظ المدينة في التخزين المحلي
function saveCity(city) {

    let cities = getHistory();

    cities = cities.filter(
        item => item.toLowerCase() !== city.toLowerCase()
    );

    cities.unshift(city);

    cities = cities.slice(0, 5);

    localStorage.setItem(
        "recentCities",
        JSON.stringify(cities)
    );

    showHistory();

}


// عرض عمليات البحث السابقة
function showHistory() {

    const history = document.getElementById("history");

    history.innerHTML = "";

    getHistory().forEach(city => {

        const button = document.createElement("button");

        button.textContent = city;

        button.onclick = function() {

            cityInput.value = city;

            searchWeather();

        };

        history.appendChild(button);

    });

}


// البحث عن حالة الطقس
async function searchWeather() {

    const city = cityInput.value.trim();

    if (city === "") {

        message.textContent = "يرجى كتابة اسم المدينة";

        weather.classList.add("hidden");

        return;

    }

    message.textContent = "جاري البحث...";

    weather.classList.add("hidden");

    try {

        // البحث عن المدينة
        const geoUrl =
        https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar&format=json;

        const geoResponse = await fetch(geoUrl);

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {

            throw new Error("لم يتم العثور على المدينة");

        }

        const place = geoData.results[0];

        // جلب بيانات الطقس
        const weatherUrl =
        https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto;

        const response = await fetch(weatherUrl);

        const data = await response.json();

        const current = data.current;

        // عرض البيانات
        document.getElementById("cityName").textContent =
        place.name + " - " + place.country;

        document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + "°C";

        document.getElementById("description").textContent =
        getWeatherDescription(current.weather_code);

        document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
        current.wind_speed_10m + " كم/س";

        document.getElementById("feelsLike").textContent =
        Math.round(current.apparent_temperature) + "°C";

        weather.classList.remove("hidden");

        message.textContent = "";

        // حفظ المدينة
        saveCity(place.name);

    }

    catch (error) {

        message.textContent = error.message;

    }

}


// عرض سجل البحث عند فتح الصفحة
showHistory();
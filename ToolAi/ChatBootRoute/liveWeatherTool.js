
export default async function getWeather(latitude, longitude) {
    const url = new URL(
        "https://api.open-meteo.com/v1/forecast"
    );

    url.searchParams.set("latitude", latitude);
    url.searchParams.set("longitude", longitude);

    url.searchParams.set(
        "current",
        "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m"
    );

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Weather API failed");
    }

    const data = await response.json();
    const currentTemp = data.current.temperature_2m;

    return currentTemp;
}



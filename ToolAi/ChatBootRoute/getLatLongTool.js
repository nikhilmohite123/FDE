
export default async function getCoordinates(city) {
    const url = new URL(
        "https://geocoding-api.open-meteo.com/v1/search"
    );

    url.searchParams.set("name", city);
    url.searchParams.set("count", "5");
    url.searchParams.set("language", "en");

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Geocoding API failed");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        return null;
    }

    return data.results.map(place => ({
        name: place.name,
        latitude: place.latitude,
        longitude: place.longitude,
        country: place.country,
        state: place.admin1,
        timezone: place.timezone
    }));
}

// Test


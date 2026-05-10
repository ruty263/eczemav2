export async function getEnvironmentalData(lat: number, lon: number) {
  try {
    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=relative_humidity_2m,uv_index`
    );
    const weatherData = await weatherRes.json();

    const aqiRes = await fetch(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=european_aqi`
    );
    const aqiData = await aqiRes.json();

    return {
      humidity: weatherData?.current?.relative_humidity_2m ?? null,
      uvIndex: weatherData?.current?.uv_index ?? null,
      airQuality: aqiData?.current?.european_aqi ?? null,
    };
  } catch (error) {
    console.error("Failed to fetch environmental data:", error);
    return { humidity: null, uvIndex: null, airQuality: null };
  }
}

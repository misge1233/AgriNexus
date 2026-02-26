import React, { useState, useEffect, useRef } from 'react';
import { Card, Form, Button, Row, Col, Spinner, Alert } from 'react-bootstrap';
import './WeatherForecast.css';

function WeatherForecast() {
    const [weatherData, setWeatherData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [location, setLocation] = useState('Addis Ababa');
    const [coordinates, setCoordinates] = useState({ lat: 9.145, lon: 40.4897 }); // Default Addis Ababa
    const [days, setDays] = useState(7);
    const [geocoding, setGeocoding] = useState(false);

    const [currentWeather, setCurrentWeather] = useState(null);
    const [isLocationFocused, setIsLocationFocused] = useState(false);
    const locationInputRef = useRef(null);

    // Popular Ethiopian cities for quick access
    const popularCities = [
        { name: 'Addis Ababa', coords: { lat: 9.145, lon: 40.4897 } },
        { name: 'Dire Dawa', coords: { lat: 9.6, lon: 41.8667 } },
        { name: 'Mekelle', coords: { lat: 13.4969, lon: 39.4769 } },
        { name: 'Gondar', coords: { lat: 12.6, lon: 37.4667 } },
        { name: 'Bahir Dar', coords: { lat: 11.6, lon: 37.3833 } },
        { name: 'Jimma', coords: { lat: 7.6667, lon: 36.8333 } }
    ];

    // Auto-focus location input on mount
    useEffect(() => {
        locationInputRef.current?.focus();
    }, []);







    const handleGetForecast = async () => {
        setLoading(true);
        setError(null);
        setWeatherData(null);
        setGeocoding(true);
        
        try {
            // 1. Geocode location name if coordinates not already set
            let finalCoords = coordinates;
            if (!coordinates.lat || !coordinates.lon) {
                const geoRes = await fetch(`/api/geocode?q=${encodeURIComponent(location)}`);
                const geoResult = await geoRes.json();
                if (
                    geoResult.error ||
                    !geoResult.data ||
                    !geoResult.data.features ||
                    !Array.isArray(geoResult.data.features) ||
                    geoResult.data.features.length === 0
                ) {
                    setError('Could not find coordinates for the specified location.');
                    setGeocoding(false);
                    setLoading(false);
                    return;
                }
                const coords = geoResult.data.features[0].geometry.coordinates;
                finalCoords = { lat: coords[1], lon: coords[0] };
                setCoordinates(finalCoords);
            }
            
            setGeocoding(false);
            
            // 2. Fetch weather data
            const response = await fetch(`/api/weather?lat=${finalCoords.lat}&lon=${finalCoords.lon}`);
            const weatherResult = await response.json();
            
            if (weatherResult.error) {
                setError(`Weather API Error: ${weatherResult.error}`);
                setLoading(false);
                return;
            }
            
            setWeatherData(weatherResult.data);
            
            // Extract current weather from the first timeseries entry
            if (weatherResult.data?.properties?.timeseries?.[0]) {
                const current = weatherResult.data.properties.timeseries[0].data.instant.details;
                setCurrentWeather({
                    temperature: current.air_temperature,
                    humidity: current.relative_humidity,
                    pressure: current.air_pressure_at_sea_level,
                    windSpeed: current.wind_speed,
                    windDirection: current.wind_from_direction
                });
            }
            
        } catch (error) {
            setError(`Failed to fetch data: ${error.message}`);
        } finally {
            setLoading(false);
            setGeocoding(false);
        }
    };

    const formatWeatherData = (data) => {
        if (!data || !data.properties || !data.properties.timeseries) {
            return [];
        }
        const timeseries = data.properties.timeseries;
        const dailyData = {};
        
        timeseries.forEach((item, index) => {
            if (index < days * 24) {
                const time = new Date(item.time);
                const dateKey = time.toLocaleDateString();
                const details = item.data.instant.details;
                
                if (!dailyData[dateKey]) {
                    dailyData[dateKey] = {
                        temperatures: [],
                        humidities: [],
                        pressures: [],
                        windSpeeds: [],
                        precipitations: [],
                        windDirections: []
                    };
                }
                
                if (details.air_temperature !== undefined) {
                    dailyData[dateKey].temperatures.push(details.air_temperature);
                }
                if (details.relative_humidity !== undefined) {
                    dailyData[dateKey].humidities.push(details.relative_humidity);
                }
                if (details.air_pressure_at_sea_level !== undefined) {
                    dailyData[dateKey].pressures.push(details.air_pressure_at_sea_level);
                }
                if (details.wind_speed !== undefined) {
                    dailyData[dateKey].windSpeeds.push(details.wind_speed);
                }
                if (details.precipitation_amount !== undefined) {
                    dailyData[dateKey].precipitations.push(details.precipitation_amount);
                }
                if (details.wind_from_direction !== undefined) {
                    dailyData[dateKey].windDirections.push(details.wind_from_direction);
                }
            }
        });
        
        const formattedData = [];
        Object.keys(dailyData).forEach(dateKey => {
            const dayData = dailyData[dateKey];
            if (dayData.temperatures.length > 0) {
                const avgTemp = (dayData.temperatures.reduce((a, b) => a + b, 0) / dayData.temperatures.length).toFixed(1);
                const maxTemp = Math.max(...dayData.temperatures).toFixed(1);
                const minTemp = Math.min(...dayData.temperatures).toFixed(1);
                
                formattedData.push({
                    date: dateKey,
                    temperature: avgTemp,
                    maxTemp,
                    minTemp,
                    humidity: dayData.humidities.length > 0 ? Math.round(dayData.humidities.reduce((a, b) => a + b, 0) / dayData.humidities.length) : 'N/A',
                    pressure: dayData.pressures.length > 0 ? Math.round(dayData.pressures.reduce((a, b) => a + b, 0) / dayData.pressures.length) : 'N/A',
                    windSpeed: dayData.windSpeeds.length > 0 ? (dayData.windSpeeds.reduce((a, b) => a + b, 0) / dayData.windSpeeds.length).toFixed(1) : 'N/A',
                    precipitation: dayData.precipitations.length > 0 ? (dayData.precipitations.reduce((a, b) => a + b, 0)).toFixed(1) : '0.0',
                    windDirection: dayData.windDirections.length > 0 ? Math.round(dayData.windDirections.reduce((a, b) => a + b, 0) / dayData.windDirections.length) : 'N/A'
                });
            }
        });
        
        return formattedData.slice(0, days);
    };

    const getWeatherIcon = (temperature, precipitation, windSpeed) => {
        const temp = parseFloat(temperature);
        const precip = parseFloat(precipitation);
        const wind = parseFloat(windSpeed);
        
        if (precip > 5) return '🌧️';
        if (precip > 0) return '🌦️';
        if (wind > 10) return '💨';
        if (temp > 30) return '🔥';
        if (temp > 25) return '☀️';
        if (temp > 15) return '⛅';
        if (temp > 5) return '🌤️';
        if (temp > 0) return '❄️';
        return '🥶';
    };

    const getWindDirection = (degrees) => {
        const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
        const index = Math.round(degrees / 22.5) % 16;
        return directions[index];
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        }
    };

    return (
        <div className="weather-forecast-container">
            {/* Header Section */}
            <div className="weather-header-section">
                <div className="weather-header-content">
                    <h1 className="weather-title">🌤️ Weather Forecast</h1>
                    <p className="weather-subtitle">Get accurate weather predictions for any location</p>
                </div>
            </div>

            {/* Search Section */}
            <div className="weather-search-section">
                <div className="search-container">
                    <div className="location-input-wrapper">
                        <input
                            ref={locationInputRef}
                            type="text"
                            className="location-input"
                            value={location || ''}
                            onChange={(e) => setLocation(e.target.value || '')}
                            onFocus={() => setIsLocationFocused(true)}
                            onBlur={() => setIsLocationFocused(false)}
                            placeholder="Type a city name or select from dropdown..."
                            disabled={loading || geocoding}
                            list="cities-list"
                        />
                        <datalist id="cities-list">
                            {popularCities.map((city, index) => (
                                <option key={index} value={city.name} />
                            ))}
                        </datalist>
                    </div>

                    <div className="search-controls">
                        <select
                            className="days-select"
                            value={days}
                            onChange={(e) => setDays(Number(e.target.value))}
                            disabled={loading || geocoding}
                        >
                            <option value={7}>7 days</option>
                            <option value={14}>14 days</option>
                            <option value={30}>30 days</option>
                        </select>

                        <button
                            className="search-button"
                            onClick={handleGetForecast}
                            disabled={loading || geocoding || !location?.trim()}
                        >
                            {(loading || geocoding) ? (
                                <>
                                    <div className="button-spinner"></div>
                                    <span>Loading...</span>
                                </>
                            ) : (
                                <>
                                    <span className="button-icon">🔍</span>
                                    <span>Get Forecast</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Popular Cities */}
                <div className="popular-cities">
                    <h4>Popular Cities</h4>
                    <div className="cities-grid">
                        {popularCities.map((city, index) => (
                            <button
                                key={index}
                                className="city-button"
                                onClick={() => {
                                    setLocation(city.name);
                                    setCoordinates(city.coords);
                                }}
                                disabled={loading || geocoding}
                            >
                                {city.name}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Error Display */}
            {error && (
                <div className="error-container">
                    <div className="error-icon">⚠️</div>
                    <div className="error-content">
                        <h4>Error</h4>
                        <p>{error}</p>
                    </div>
                </div>
            )}

            {/* Current Weather Display */}
            {currentWeather && (
                <div className="current-weather-section">
                    <h3>Current Weather in {location}</h3>
                    <div className="current-weather-card">
                        <div className="current-weather-main">
                            <div className="current-temp">
                                {currentWeather.temperature}°C
                            </div>
                            <div className="current-icon">
                                {getWeatherIcon(currentWeather.temperature, 0, currentWeather.windSpeed)}
                            </div>
                        </div>
                        <div className="current-details">
                            <div className="detail-item">
                                <span className="detail-icon">💧</span>
                                <span className="detail-label">Humidity</span>
                                <span className="detail-value">{currentWeather.humidity}%</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-icon">💨</span>
                                <span className="detail-label">Wind</span>
                                <span className="detail-value">{currentWeather.windSpeed} m/s {getWindDirection(currentWeather.windDirection)}</span>
                            </div>
                            <div className="detail-item">
                                <span className="detail-icon">📊</span>
                                <span className="detail-label">Pressure</span>
                                <span className="detail-value">{currentWeather.pressure} hPa</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Forecast Results */}
            {weatherData && (
                <div className="forecast-results">
                    <h3>Forecast for {location}</h3>
                    <div className="forecast-grid">
                        {formatWeatherData(weatherData).map((day, index) => (
                            <div key={index} className="forecast-card">
                                <div className="forecast-header">
                                    <div className="forecast-date">{formatDate(day.date)}</div>
                                    <div className="forecast-icon">
                                        {getWeatherIcon(day.temperature, day.precipitation, day.windSpeed)}
                                    </div>
                                </div>
                                <div className="forecast-temp">
                                    <div className="temp-main">{day.temperature}°C</div>
                                    <div className="temp-range">
                                        <span className="temp-high">{day.maxTemp}°</span>
                                        <span className="temp-low">{day.minTemp}°</span>
                                    </div>
                                </div>
                                <div className="forecast-details">
                                    <div className="detail-row">
                                        <span className="detail-label">💧</span>
                                        <span className="detail-value">{day.humidity}%</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">💨</span>
                                        <span className="detail-value">{day.windSpeed} m/s</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">🌧️</span>
                                        <span className="detail-value">{day.precipitation} mm</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="detail-label">📊</span>
                                        <span className="detail-value">{day.pressure} hPa</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Loading State */}
            {(loading || geocoding) && !weatherData && (
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <p className="loading-text">
                        {geocoding ? 'Finding location coordinates...' : 'Fetching weather data...'}
                    </p>
                </div>
            )}

            {/* Empty State */}
            {!weatherData && !loading && !error && (
                <div className="empty-state">
                    <div className="empty-icon">🌤️</div>
                    <h3>Ready to check the weather?</h3>
                    <p>Enter a location name and click "Get Forecast" to see detailed weather information</p>
                </div>
            )}
        </div>
    );
}

export default WeatherForecast; 
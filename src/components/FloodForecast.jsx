import React, { useState, useEffect, useRef } from 'react';
import { Card, Form, Button, Row, Col, Spinner, Alert, Badge } from 'react-bootstrap';
import { MapContainer, TileLayer, Marker, useMapEvents, Rectangle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './FloodForecast.css';

function FloodForecast() {
    const [floodData, setFloodData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [coordinates, setCoordinates] = useState({ lat: 9.145, lon: 40.4897 }); // Addis Ababa - working location
    const [showMap, setShowMap] = useState(false);
    const [selectedLocation, setSelectedLocation] = useState('Addis Ababa');
    const mapRef = useRef(null);

    // Popular Ethiopian flood-prone locations for quick selection
    const popularLocations = [
        { name: 'Addis Ababa', coords: { lat: 9.145, lon: 40.4897 } },
        { name: 'Bahir Dar', coords: { lat: 11.5891, lon: 37.3907 } },
        { name: 'Gondar', coords: { lat: 12.6074, lon: 37.4545 } },
        { name: 'Mekelle', coords: { lat: 13.4969, lon: 39.4769 } },
        { name: 'Dire Dawa', coords: { lat: 9.6009, lon: 41.8501 } },
        { name: 'Jimma', coords: { lat: 7.6667, lon: 36.8333 } },
        { name: 'Dessie', coords: { lat: 11.1333, lon: 39.6333 } },
        { name: 'Hawassa', coords: { lat: 7.0500, lon: 38.4667 } },
        { name: 'Adama', coords: { lat: 8.5375, lon: 39.2703 } },
        { name: 'Shashamane', coords: { lat: 7.2000, lon: 38.6000 } },
        { name: 'Bishoftu', coords: { lat: 8.7500, lon: 38.9833 } },
        { name: 'Arba Minch', coords: { lat: 6.0333, lon: 37.5500 } }
    ];

    const handleGetForecast = async () => {
        setLoading(true);
        setError(null);
        setFloodData(null);

        try {
            // Only get thresholds data (this is the only endpoint that returns actual data)
            const thresholdsResponse = await fetch(`/api/flood/thresholds?lat=${coordinates.lat}&lon=${coordinates.lon}`);
            
            if (!thresholdsResponse.ok) {
                throw new Error(`HTTP ${thresholdsResponse.status}: ${thresholdsResponse.statusText}`);
            }
            
            const thresholdsResult = await thresholdsResponse.json();
            
            // Check for API errors
            if (thresholdsResult.error) {
                setError(`Location not supported: ${thresholdsResult.error.detail || 'Coordinates outside supported region'}`);
                return;
            }

            setFloodData({
                thresholds: thresholdsResult.data
            });
        } catch (err) {
            setError(`Failed to fetch flood data: ${err.message}. Please check if the backend server is running.`);
        } finally {
            setLoading(false);
        }
    };

    const getRiskLevel = (threshold, currentLevel) => {
        // Calculate risk based on threshold and current water level
        const ratio = currentLevel / threshold;
        if (ratio >= 1.2) return { level: 'Critical', color: 'danger', icon: '🔴' };
        if (ratio >= 1.0) return { level: 'High', color: 'danger', icon: '🟠' };
        if (ratio >= 0.8) return { level: 'Medium', color: 'warning', icon: '🟡' };
        if (ratio >= 0.6) return { level: 'Low', color: 'info', icon: '🔵' };
        return { level: 'Very Low', color: 'success', icon: '🟢' };
    };

    const formatFloodData = (data) => {
        if (!data) return null;

        // Extract thresholds data
        const thresholds = data.thresholds?.queried_location?.features?.[0]?.properties;

        // Calculate risk levels based on thresholds
        const riskLevels = thresholds ? {
            '2-year': getRiskLevel(thresholds.threshold_2y, thresholds.threshold_2y * 0.8),
            '5-year': getRiskLevel(thresholds.threshold_5y, thresholds.threshold_5y * 0.8),
            '20-year': getRiskLevel(thresholds.threshold_20y, thresholds.threshold_20y * 0.8)
        } : null;

        // Generate recommendations based on thresholds
        const recommendations = thresholds ? generateRecommendations(thresholds) : [];

        // Generate warnings based on risk levels
        const warnings = riskLevels ? generateWarnings(riskLevels) : [];

        return {
            location: selectedLocation,
            coordinates: `${coordinates.lat.toFixed(4)}, ${coordinates.lon.toFixed(4)}`,
            thresholds: thresholds,
            riskLevels: riskLevels,
            warnings: warnings,
            recommendations: recommendations
        };
    };

    const generateRecommendations = (thresholds) => {
        const recommendations = [];
        
        if (thresholds.threshold_2y < 3) {
            recommendations.push('Monitor water levels closely - low flood threshold detected');
        }
        if (thresholds.threshold_5y < 5) {
            recommendations.push('Consider flood preparedness measures for medium-term events');
        }
        if (thresholds.threshold_20y > 8) {
            recommendations.push('High flood potential - ensure emergency plans are in place');
        }
        
        recommendations.push('Stay informed about weather conditions and river levels');
        recommendations.push('Have emergency evacuation plan ready');
        
        return recommendations;
    };

    const generateWarnings = (riskLevels) => {
        const warnings = [];
        
        if (riskLevels['2-year'].level === 'Critical' || riskLevels['2-year'].level === 'High') {
            warnings.push('Immediate flood risk detected - take precautionary measures');
        }
        if (riskLevels['5-year'].level === 'Critical' || riskLevels['5-year'].level === 'High') {
            warnings.push('Medium-term flood risk elevated - monitor conditions');
        }
        if (riskLevels['20-year'].level === 'Critical' || riskLevels['20-year'].level === 'High') {
            warnings.push('Long-term flood risk significant - prepare emergency plans');
        }
        
        return warnings;
    };

    // Custom marker icon for leaflet (fixes default icon issue)
    const markerIcon = new L.Icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
        popupAnchor: [1, -34],
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        shadowSize: [41, 41]
    });

    // Map click handler component
    function LocationMarker() {
        useMapEvents({
            click(e) {
                setCoordinates({ lat: e.latlng.lat, lon: e.latlng.lng });
                setSelectedLocation('Custom Location');
            },
        });
        return coordinates ? (
            <Marker position={[coordinates.lat, coordinates.lon]} icon={markerIcon} />
        ) : null;
    }

    const handleLocationSelect = (location) => {
        setCoordinates(location.coords);
        setSelectedLocation(location.name);
        setShowMap(false);
    };

    useEffect(() => {
        handleGetForecast();
    }, []);

    const formattedData = formatFloodData(floodData);

    return (
        <div className="flood-container">
            {/* Header Section */}
            <div className="flood-header-section">
                <div className="header-content">
                    <div className="header-icon">🌊</div>
                    <h1>Flood Monitor</h1>
                    <p>Track flood risks and get early warnings</p>
                </div>
            </div>

            {/* Location Selection Section */}
            <div className="flood-location-section">
                <div className="location-container">
                    <div className="location-display">
                        <div className="location-info">
                            <div className="location-name">{selectedLocation}</div>
                            <div className="location-coords">{coordinates.lat.toFixed(4)}, {coordinates.lon.toFixed(4)}</div>
                        </div>
                        <button 
                            className="map-toggle-btn"
                            onClick={() => setShowMap(!showMap)}
                        >
                            <span className="map-icon">🗺️</span>
                            <span className="map-text">{showMap ? 'Hide Map' : 'Show Map'}</span>
                        </button>
                    </div>

                    {/* Map Container */}
                    {showMap && (
                        <div className="map-container">
                            <MapContainer
                                center={[coordinates.lat, coordinates.lon]}
                                zoom={4}
                                style={{ height: '300px', width: '100%', borderRadius: '15px' }}
                                ref={mapRef}
                            >
                                <TileLayer
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors"
                                />
                                <LocationMarker />
                            </MapContainer>
                            <div className="map-instruction">
                                Click anywhere on the map to select your location
                            </div>
                        </div>
                    )}

                    {/* Popular Locations */}
                    <div className="popular-locations">
                        <h4>Popular Locations</h4>
                        <div className="locations-grid">
                            {popularLocations.map((location, index) => (
                                <button
                                    key={index}
                                    className="location-button"
                                    onClick={() => handleLocationSelect(location)}
                                >
                                    <span className="location-icon">📍</span>
                                    <span className="location-text">{location.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Analyze Button */}
                    <div className="analyze-section">
                        <Button
                            variant="primary"
                            onClick={handleGetForecast}
                            disabled={loading}
                            className="analyze-button"
                        >
                            {loading ? (
                                <>
                                    <div className="button-spinner"></div>
                                    <span>Analyzing...</span>
                                </>
                            ) : (
                                <>
                                    <span className="button-icon">🔍</span>
                                    <span>Analyze Flood Risk</span>
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>

            {/* Error Display */}
            {error && (
                <div className="error-container">
                    <div className="error-icon">⚠️</div>
                    <div className="error-content">
                        <h4>Analysis Error</h4>
                        <p>{error}</p>
                    </div>
                </div>
            )}

            {/* Results Section */}
            {formattedData && (
                <div className="flood-results">
                    {/* Coverage Status */}
                    <div className="coverage-section">
                        <div className="coverage-card">
                            <div className="coverage-header">
                                <div className="coverage-icon">
                                    {formattedData.thresholds ? '✅' : '⚠️'}
                                </div>
                                <div className="coverage-info">
                                    <div className="coverage-title">
                                        {formattedData.thresholds ? 'Flood Data Available' : 'Limited Data'}
                                    </div>
                                    <div className="coverage-subtitle">
                                        {formattedData.location}
                                    </div>
                                </div>
                            </div>
                            <Badge 
                                bg={formattedData.thresholds ? 'success' : 'warning'} 
                                className="coverage-badge"
                            >
                                {formattedData.thresholds ? 'Supported Region' : 'Partial Coverage'}
                            </Badge>
                        </div>
                    </div>

                    {/* Flood Thresholds */}
                    {formattedData.thresholds ? (
                        <div className="thresholds-section">
                            <div className="section-header">
                                <h3>📏 Flood Thresholds</h3>
                                <p>Water level thresholds for different return periods</p>
                            </div>
                            <div className="thresholds-grid">
                                <div className="threshold-card">
                                    <div className="threshold-header">
                                        <span className="threshold-icon">📊</span>
                                        <span className="threshold-title">2-Year Return</span>
                                    </div>
                                    <div className="threshold-value">
                                        {formattedData.thresholds.threshold_2y?.toFixed(2)} m
                                    </div>
                                    <div className="threshold-risk">
                                        <Badge bg={formattedData.riskLevels['2-year'].color}>
                                            {formattedData.riskLevels['2-year'].level}
                                        </Badge>
                                    </div>
                                </div>
                                <div className="threshold-card">
                                    <div className="threshold-header">
                                        <span className="threshold-icon">📈</span>
                                        <span className="threshold-title">5-Year Return</span>
                                    </div>
                                    <div className="threshold-value">
                                        {formattedData.thresholds.threshold_5y?.toFixed(2)} m
                                    </div>
                                    <div className="threshold-risk">
                                        <Badge bg={formattedData.riskLevels['5-year'].color}>
                                            {formattedData.riskLevels['5-year'].level}
                                        </Badge>
                                    </div>
                                </div>
                                <div className="threshold-card">
                                    <div className="threshold-header">
                                        <span className="threshold-icon">🌊</span>
                                        <span className="threshold-title">20-Year Return</span>
                                    </div>
                                    <div className="threshold-value">
                                        {formattedData.thresholds.threshold_20y?.toFixed(2)} m
                                    </div>
                                    <div className="threshold-risk">
                                        <Badge bg={formattedData.riskLevels['20-year'].color}>
                                            {formattedData.riskLevels['20-year'].level}
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="no-data-section">
                            <div className="section-header">
                                <h3>📏 Flood Thresholds</h3>
                            </div>
                            <div className="no-data-card">
                                <div className="no-data-icon">⚠️</div>
                                <div className="no-data-content">
                                    <h4>No Data Available</h4>
                                    <p>This location may not be in a supported flood monitoring region.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Warnings Section */}
                    {formattedData.warnings.length > 0 && (
                        <div className="warnings-section">
                            <div className="section-header">
                                <h3>🚨 Flood Warnings</h3>
                            </div>
                            <div className="warnings-list">
                                {formattedData.warnings.map((warning, index) => (
                                    <div key={index} className="warning-item">
                                        <span className="warning-icon">🚨</span>
                                        <span className="warning-text">{warning}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Recommendations Section */}
                    {formattedData.recommendations.length > 0 && (
                        <div className="recommendations-section">
                            <div className="section-header">
                                <h3>💡 Safety Recommendations</h3>
                            </div>
                            <div className="recommendations-list">
                                {formattedData.recommendations.map((rec, index) => (
                                    <div key={index} className="recommendation-item">
                                        <span className="recommendation-icon">💡</span>
                                        <span className="recommendation-text">{rec}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Loading State */}
            {loading && !floodData && (
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <div className="loading-text">Analyzing flood data...</div>
                </div>
            )}

            {/* Empty State */}
            {!loading && !floodData && !error && (
                <div className="empty-state">
                    <div className="empty-icon">🌊</div>
                    <h3>Ready to Monitor</h3>
                    <p>Select a location above to start monitoring flood risks</p>
                </div>
            )}
        </div>
    );
}

export default FloodForecast; 
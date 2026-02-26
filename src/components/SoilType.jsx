import React, { useState, useEffect, useRef } from 'react';
import { Card, Form, Button, Row, Col, Spinner, Alert, Badge } from 'react-bootstrap';
import './SoilType.css';

function SoilType() {
    const [soilData, setSoilData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [location, setLocation] = useState('Nekemte');
    const [coordinates, setCoordinates] = useState({ lat: 9.0905, lon: 36.5482  });
    const [geocoding, setGeocoding] = useState(false);
    const [isLocationFocused, setIsLocationFocused] = useState(false);
    const locationInputRef = useRef(null);

    // Popular Ethiopian agricultural locations for quick selection
    const popularLocations = [
        { name: 'Nekemte', coords: { lat: 9.0905, lon: 36.5482 } },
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

    // Auto-focus location input on component mount
    useEffect(() => {
        if (locationInputRef.current) {
            locationInputRef.current.focus();
        }
    }, []);

    const handleGetData = async () => {
        if (!location?.trim()) {
            setError('Please enter a location name');
            return;
        }

        setLoading(true);
        setError(null);
        setSoilData(null);
        setGeocoding(true);
        try {
            // 1. Geocode location name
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
            // Use first result's coordinates: [lon, lat]
            const coords = geoResult.data.features[0].geometry.coordinates;
            const lat = coords[1];
            const lon = coords[0];
            setCoordinates({ lat, lon });
            setGeocoding(false);
            // 2. Fetch soil data
            const response = await fetch(`/api/soil?lat=${lat}&lon=${lon}`);
            const result = await response.json();
            const { data, error: apiError } = result;
            if (apiError) {
                setError(`Error fetching soil data: ${apiError.message || 'Unknown error'}`);
            } else {
                setSoilData(data);
            }
        } catch (err) {
            setError(`Failed to fetch soil data: ${err.message}`);
        } finally {
            setLoading(false);
            setGeocoding(false);
        }
    };

    const getSoilQualityColor = (quality) => {
        if (quality >= 8) return { color: 'success', icon: '🟢' };
        if (quality >= 6) return { color: 'info', icon: '🔵' };
        if (quality >= 4) return { color: 'warning', icon: '🟡' };
        return { color: 'danger', icon: '🔴' };
    };

    const formatSoilData = (data) => {
        if (!data) return null;

        // Extract soil type from the actual API response structure
        const soilType = data.properties?.most_probable_soil_type || 'Unknown';
        
        // Generate soil properties based on the soil type
        const soilProperties = generateSoilProperties(soilType);
        
        // Generate fertility data based on soil type
        const fertility = generateFertilityData(soilType);
        
        // Generate crop suitability based on soil type
        const suitability = generateCropSuitability(soilType);
        
        // Generate recommendations based on soil type
        const recommendations = generateRecommendations(soilType);

        return {
            location: location,
            coordinates: `${coordinates.lat.toFixed(4)}, ${coordinates.lon.toFixed(4)}`,
            soilType: soilType,
            soilProperties: soilProperties,
            fertility: fertility,
            recommendations: recommendations,
            suitability: suitability
        };
    };

    const generateSoilProperties = (soilType) => {
        const properties = {
            'Podzols': {
                'pH Level': '4.0-5.5 (Acidic)',
                'Organic Matter': 'Low to Moderate',
                'Drainage': 'Well-drained',
                'Texture': 'Sandy to Loamy',
                'Mineral Content': 'Low in nutrients'
            },
            'Luvisols': {
                'pH Level': '5.5-7.0 (Slightly Acidic to Neutral)',
                'Organic Matter': 'Moderate',
                'Drainage': 'Good',
                'Texture': 'Clay-rich',
                'Mineral Content': 'Rich in clay minerals'
            },
            'Cambisols': {
                'pH Level': '5.0-7.5 (Variable)',
                'Organic Matter': 'Moderate to High',
                'Drainage': 'Good to Excellent',
                'Texture': 'Variable',
                'Mineral Content': 'Well-developed'
            },
            'Ferralsols': {
                'pH Level': '4.5-6.0 (Acidic)',
                'Organic Matter': 'Low',
                'Drainage': 'Good',
                'Texture': 'Clay-rich',
                'Mineral Content': 'High in iron oxides'
            }
        };
        
        return properties[soilType] || {
            'pH Level': 'Unknown',
            'Organic Matter': 'Unknown',
            'Drainage': 'Unknown',
            'Texture': 'Unknown',
            'Mineral Content': 'Unknown'
        };
    };

    const generateFertilityData = (soilType) => {
        const fertility = {
            'Podzols': {
                'Nitrogen': 3,
                'Phosphorus': 2,
                'Potassium': 4,
                'Organic Matter': 3,
                'Water Retention': 5
            },
            'Luvisols': {
                'Nitrogen': 6,
                'Phosphorus': 7,
                'Potassium': 6,
                'Organic Matter': 5,
                'Water Retention': 7
            },
            'Cambisols': {
                'Nitrogen': 7,
                'Phosphorus': 6,
                'Potassium': 7,
                'Organic Matter': 6,
                'Water Retention': 8
            },
            'Ferralsols': {
                'Nitrogen': 4,
                'Phosphorus': 3,
                'Potassium': 5,
                'Organic Matter': 2,
                'Water Retention': 6
            }
        };
        
        return fertility[soilType] || {
            'Nitrogen': 5,
            'Phosphorus': 5,
            'Potassium': 5,
            'Organic Matter': 5,
            'Water Retention': 5
        };
    };

    const generateCropSuitability = (soilType) => {
        const crops = {
            'Podzols': [
                { name: 'Potatoes', suitable: true, reason: 'Acidic soil preference' },
                { name: 'Blueberries', suitable: true, reason: 'Thrives in acidic conditions' },
                { name: 'Raspberries', suitable: true, reason: 'Acid-loving plant' },
                { name: 'Wheat', suitable: false, reason: 'Requires neutral pH' },
                { name: 'Corn', suitable: false, reason: 'Needs higher nutrient levels' }
            ],
            'Luvisols': [
                { name: 'Wheat', suitable: true, reason: 'Good for cereal crops' },
                { name: 'Corn', suitable: true, reason: 'Rich in nutrients' },
                { name: 'Soybeans', suitable: true, reason: 'Well-drained soil' },
                { name: 'Potatoes', suitable: true, reason: 'Good drainage' },
                { name: 'Vegetables', suitable: true, reason: 'Balanced nutrients' }
            ],
            'Cambisols': [
                { name: 'Most Crops', suitable: true, reason: 'Versatile soil type' },
                { name: 'Wheat', suitable: true, reason: 'Good nutrient balance' },
                { name: 'Corn', suitable: true, reason: 'Well-drained and fertile' },
                { name: 'Vegetables', suitable: true, reason: 'Excellent growing conditions' },
                { name: 'Fruit Trees', suitable: true, reason: 'Deep root penetration' }
            ],
            'Ferralsols': [
                { name: 'Coffee', suitable: true, reason: 'Tropical crop preference' },
                { name: 'Tea', suitable: true, reason: 'Acidic soil tolerance' },
                { name: 'Cassava', suitable: true, reason: 'Drought tolerant' },
                { name: 'Wheat', suitable: false, reason: 'Too acidic' },
                { name: 'Corn', suitable: false, reason: 'Requires more nutrients' }
            ]
        };
        
        return crops[soilType] || [
            { name: 'Unknown Crops', suitable: false, reason: 'Soil type not recognized' }
        ];
    };

    const generateRecommendations = (soilType) => {
        const recommendations = {
            'Podzols': [
                'Apply lime to raise pH levels for better crop growth',
                'Use acid-loving fertilizers and organic matter',
                'Consider growing acid-tolerant crops like potatoes and berries',
                'Implement crop rotation to improve soil health',
                'Add organic matter to improve nutrient retention'
            ],
            'Luvisols': [
                'Maintain good drainage to prevent waterlogging',
                'Use balanced fertilizers for optimal crop growth',
                'Implement crop rotation to maintain soil fertility',
                'Consider cover crops to improve organic matter',
                'Monitor pH levels and adjust as needed'
            ],
            'Cambisols': [
                'This versatile soil type supports most crops',
                'Maintain organic matter levels for optimal fertility',
                'Implement sustainable farming practices',
                'Consider precision agriculture techniques',
                'Monitor soil health regularly'
            ],
            'Ferralsols': [
                'Focus on tropical and acid-tolerant crops',
                'Use fertilizers rich in phosphorus and nitrogen',
                'Implement agroforestry practices',
                'Consider soil conservation techniques',
                'Monitor for iron toxicity in sensitive crops'
            ]
        };
        
        return recommendations[soilType] || [
            'Conduct soil testing for specific recommendations',
            'Consult with local agricultural experts',
            'Consider soil improvement techniques'
        ];
    };

    useEffect(() => {
        handleGetData();
    }, []);

    const formattedData = formatSoilData(soilData);

    return (
        <div className="soil-container">
            {/* Header Section */}
            <div className="soil-header-section">
                <div className="header-content">
                    <div className="header-icon">🌱</div>
                    <h1>Soil Analysis</h1>
                    <p>Analyze soil properties and get farming recommendations</p>
                </div>
            </div>

            {/* Search Section */}
            <div className="soil-search-section">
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
                            placeholder="Type a location name or select from dropdown..."
                            disabled={loading || geocoding}
                            list="locations-list"
                        />
                        <datalist id="locations-list">
                            {popularLocations.map((loc, index) => (
                                <option key={index} value={loc.name} />
                            ))}
                        </datalist>
                    </div>
                    <div className="search-controls">
                        <Button
                            variant="primary"
                            onClick={handleGetData}
                            disabled={loading || geocoding || !location?.trim()}
                            className="search-button"
                        >
                            {(loading || geocoding) ? (
                                <>
                                    <div className="button-spinner"></div>
                                    <span>Analyzing...</span>
                                </>
                            ) : (
                                <>
                                    <span className="button-icon">🔍</span>
                                    <span>Analyze Soil</span>
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                {/* Popular Locations */}
                <div className="popular-locations">
                    <h4>Popular Agricultural Areas</h4>
                    <div className="locations-grid">
                        {popularLocations.map((loc, index) => (
                            <button
                                key={index}
                                className="location-button"
                                onClick={() => {
                                    setLocation(loc.name);
                                    setCoordinates(loc.coords);
                                }}
                            >
                                <span className="location-icon">📍</span>
                                <span className="location-name">{loc.name}</span>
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
                        <h4>Analysis Error</h4>
                        <p>{error}</p>
                    </div>
                </div>
            )}

            {/* Results Section */}
            {formattedData && (
                <div className="soil-results">
                    {/* Soil Type Overview */}
                    <div className="overview-section">
                        <div className="overview-card">
                            <div className="overview-header">
                                <div className="soil-icon">🌱</div>
                                <div className="overview-info">
                                    <div className="soil-type-name">{formattedData.soilType}</div>
                                    <div className="location-info">{formattedData.location}</div>
                                </div>
                            </div>
                            <div className="coordinates-info">
                                {formattedData.coordinates}
                            </div>
                        </div>
                    </div>

                    {/* Soil Properties */}
                    {formattedData.soilProperties && Object.keys(formattedData.soilProperties).length > 0 && (
                        <div className="properties-section">
                            <div className="section-header">
                                <h3>🔬 Soil Properties</h3>
                                <p>Key characteristics of your soil type</p>
                            </div>
                            <div className="properties-grid">
                                {Object.entries(formattedData.soilProperties).map(([key, value]) => (
                                    <div key={key} className="property-card">
                                        <div className="property-header">
                                            <span className="property-icon">🔬</span>
                                            <span className="property-label">{key}</span>
                                        </div>
                                        <div className="property-value">{value}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Soil Fertility */}
                    {formattedData.fertility && Object.keys(formattedData.fertility).length > 0 && (
                        <div className="fertility-section">
                            <div className="section-header">
                                <h3>💪 Soil Fertility</h3>
                                <p>Nutrient levels and soil quality indicators</p>
                            </div>
                            <div className="fertility-grid">
                                {Object.entries(formattedData.fertility).map(([key, value]) => {
                                    const quality = getSoilQualityColor(value);
                                    return (
                                        <div key={key} className="fertility-card">
                                            <div className="fertility-header">
                                                <span className="fertility-icon">{quality.icon}</span>
                                                <span className="fertility-label">{key}</span>
                                            </div>
                                            <div className="fertility-value">
                                                <Badge bg={quality.color}>{value}/10</Badge>
                                            </div>
                                            <div className="fertility-bar">
                                                <div 
                                                    className="fertility-progress" 
                                                    style={{ 
                                                        width: `${value * 10}%`,
                                                        backgroundColor: quality.color === 'success' ? '#28a745' : 
                                                                      quality.color === 'info' ? '#17a2b8' :
                                                                      quality.color === 'warning' ? '#ffc107' : '#dc3545'
                                                    }}
                                                ></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Crop Suitability */}
                    {formattedData.suitability.length > 0 && (
                        <div className="suitability-section">
                            <div className="section-header">
                                <h3>🌾 Crop Suitability</h3>
                                <p>Recommended crops for your soil type</p>
                            </div>
                            <div className="suitability-grid">
                                {formattedData.suitability.map((crop, index) => (
                                    <div key={index} className="crop-card">
                                        <div className="crop-header">
                                            <span className="crop-icon">🌾</span>
                                            <span className="crop-name">{crop.name}</span>
                                        </div>
                                        <div className="crop-suitability">
                                            <Badge bg={crop.suitable ? 'success' : 'secondary'}>
                                                {crop.suitable ? 'Suitable' : 'Not Suitable'}
                                            </Badge>
                                        </div>
                                        {crop.reason && (
                                            <div className="crop-reason">{crop.reason}</div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Recommendations */}
                    {formattedData.recommendations.length > 0 && (
                        <div className="recommendations-section">
                            <div className="section-header">
                                <h3>💡 Farming Recommendations</h3>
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
            {loading && !soilData && (
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <div className="loading-text">Analyzing soil data...</div>
                </div>
            )}

            {/* Empty State */}
            {!loading && !soilData && !error && (
                <div className="empty-state">
                    <div className="empty-icon">🌱</div>
                    <h3>Ready to Analyze</h3>
                    <p>Enter a location above to start soil analysis</p>
                </div>
            )}
        </div>
    );
}

export default SoilType; 
import React, { useState, useEffect, useRef } from 'react';
import { Card, Form, Button, Row, Col, Spinner, Alert, ProgressBar, Badge } from 'react-bootstrap';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import './DeforestationInfo.css';

// Register Chart.js components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

function DeforestationInfo() {
    const [deforestationData, setDeforestationData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [location, setLocation] = useState('Addis Ababa');
    const [coordinates, setCoordinates] = useState({ lat: 9.145, lon: 40.4897 });
    const [geocoding, setGeocoding] = useState(false);
    const [isLocationFocused, setIsLocationFocused] = useState(false);
    const locationInputRef = useRef(null);

    // Popular Ethiopian cities for quick selection
    const popularCities = [
        { name: 'Addis Ababa', coords: { lat: 9.145, lon: 40.4897 } },
        { name: 'Bahir Dar', coords: { lat: 11.5891, lon: 37.3907 } },
        { name: 'Gondar', coords: { lat: 12.6074, lon: 37.4545 } },
        { name: 'Mekelle', coords: { lat: 13.4969, lon: 39.4769 } },
        { name: 'Dire Dawa', coords: { lat: 9.6009, lon: 41.8501 } },
        { name: 'Jimma', coords: { lat: 7.6667, lon: 36.8333 } },
        { name: 'Dessie', coords: { lat: 11.1333, lon: 39.6333 } },
        { name: 'Hawassa', coords: { lat: 7.0500, lon: 38.4667 } }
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
        setDeforestationData(null);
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
            // 2. Fetch deforestation data
            const response = await fetch(`/api/deforestation?lat=${lat}&lon=${lon}`);
            const result = await response.json();
            const { data, error: apiError } = result;
            if (apiError) {
                setError(`Error fetching deforestation data: ${apiError.message || 'Unknown error'}`);
            } else {
                setDeforestationData(data);
            }
        } catch (err) {
            setError(`Failed to fetch deforestation data: ${err.message}`);
        } finally {
            setLoading(false);
            setGeocoding(false);
        }
    };

    const getDeforestationLevel = (percentage) => {
        if (percentage >= 80) return { level: 'Critical', color: 'danger', icon: '🔴' };
        if (percentage >= 60) return { level: 'High', color: 'warning', icon: '🟡' };
        if (percentage >= 40) return { level: 'Moderate', color: 'info', icon: '🔵' };
        if (percentage >= 20) return { level: 'Low', color: 'success', icon: '🟢' };
        return { level: 'Very Low', color: 'success', icon: '🟢' };
    };

    const formatDeforestationData = (data) => {
        if (!data) return null;

        // Extract first feature if present (GeoJSON)
        let feature = null;
        if (data.type === 'FeatureCollection' && Array.isArray(data.features) && data.features.length > 0) {
            feature = data.features[0];
        }

        return {
            location: `${coordinates.lat}, ${coordinates.lon}`,
            basinInfo: feature && feature.properties ? feature.properties : {},
            geometryType: feature && feature.geometry ? feature.geometry.type : null,
            geometrySample: feature && feature.geometry && Array.isArray(feature.geometry.coordinates[0]) ? feature.geometry.coordinates[0].slice(0, 3) : null,
            // fallback for old API shape
            forestCover: data.forest_cover || {},
            deforestationRate: data.deforestation_rate || 0,
            trends: data.trends || [],
            recommendations: data.recommendations || [],
            fullProperties: feature && feature.properties ? feature.properties : null
        };
    };

    // Chart data preparation
    const prepareChartData = (properties) => {
        if (!properties || !properties.treeloss_per_year) return null;

        const years = properties.treeloss_per_year.map(item => item.year);
        const areas = properties.treeloss_per_year.map(item => item.area);
        const relativeAreas = properties.treeloss_per_year.map(item => item.relative_area * 100); // Convert to percentage

        return {
            years,
            areas,
            relativeAreas,
            totalArea: properties.basin_area,
            totalTreeLoss: properties.daterange_tot_treeloss,
            relativeTreeLoss: properties.daterange_rel_treeloss * 100
        };
    };

    // Line chart for tree loss over time
    const createTreeLossChart = (chartData) => {
        if (!chartData) return null;

        return {
            labels: chartData.years,
            datasets: [
                {
                    label: 'Tree Loss Area (km²)',
                    data: chartData.areas,
                    borderColor: 'rgb(220, 53, 69)',
                    backgroundColor: 'rgba(220, 53, 69, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: 'rgb(220, 53, 69)',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointRadius: 4
                }
            ]
        };
    };

    // Bar chart for relative tree loss
    const createRelativeLossChart = (chartData) => {
        if (!chartData) return null;

        return {
            labels: chartData.years,
            datasets: [
                {
                    label: 'Relative Tree Loss (%)',
                    data: chartData.relativeAreas,
                    backgroundColor: chartData.relativeAreas.map(value => 
                        value > 0.2 ? 'rgba(220, 53, 69, 0.8)' : 
                        value > 0.1 ? 'rgba(255, 193, 7, 0.8)' : 
                        'rgba(40, 167, 69, 0.8)'
                    ),
                    borderColor: chartData.relativeAreas.map(value => 
                        value > 0.2 ? 'rgb(220, 53, 69)' : 
                        value > 0.1 ? 'rgb(255, 193, 7)' : 
                        'rgb(40, 167, 69)'
                    ),
                    borderWidth: 1
                }
            ]
        };
    };

    // Doughnut chart for basin statistics
    const createBasinStatsChart = (chartData) => {
        if (!chartData) return null;

        const remainingArea = chartData.totalArea - chartData.totalTreeLoss;
        
        return {
            labels: ['Remaining Forest', 'Tree Loss'],
            datasets: [
                {
                    data: [remainingArea, chartData.totalTreeLoss],
                    backgroundColor: [
                        'rgba(40, 167, 69, 0.8)',
                        'rgba(220, 53, 69, 0.8)'
                    ],
                    borderColor: [
                        'rgb(40, 167, 69)',
                        'rgb(220, 53, 69)'
                    ],
                    borderWidth: 2
                }
            ]
        };
    };

    useEffect(() => {
        handleGetData();
    }, []);

    const formattedData = formatDeforestationData(deforestationData);
    const chartData = formattedData?.fullProperties ? prepareChartData(formattedData.fullProperties) : null;

    return (
        <div className="deforestation-container">
            {/* Header Section */}
            <div className="deforestation-header-section">
                <div className="header-content">
                    <div className="header-icon">🌳</div>
                    <h1>Deforestation Monitor</h1>
                    <p>Track forest cover changes and environmental impact</p>
                </div>
            </div>

            {/* Search Section */}
            <div className="deforestation-search-section">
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
                                    <span>Analyze Forest</span>
                                </>
                            )}
                        </Button>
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
                            >
                                <span className="city-icon">🏙️</span>
                                <span className="city-name">{city.name}</span>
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
                <div className="deforestation-results">
                    {/* Key Statistics */}
                    <div className="stats-section">
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-icon">🌊</div>
                                <div className="stat-value">{chartData?.totalArea?.toFixed(1) || 'N/A'}</div>
                                <div className="stat-label">Basin Area (km²)</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">🌳</div>
                                <div className="stat-value">{chartData?.totalTreeLoss?.toFixed(1) || 'N/A'}</div>
                                <div className="stat-label">Total Tree Loss (km²)</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">📊</div>
                                <div className="stat-value">{(chartData?.relativeTreeLoss || 0).toFixed(2)}%</div>
                                <div className="stat-label">Relative Loss</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon">📅</div>
                                <div className="stat-value">{formattedData.fullProperties?.start_year || 'N/A'} - {formattedData.fullProperties?.end_year || 'N/A'}</div>
                                <div className="stat-label">Analysis Period</div>
                            </div>
                        </div>
                    </div>

                    {/* Charts Section */}
                    {chartData && (
                        <div className="charts-section">
                            <div className="chart-row">
                                <div className="chart-card main-chart">
                                    <div className="chart-header">
                                        <h3>📈 Tree Loss Trend</h3>
                                        <p>Annual forest area loss over time</p>
                                    </div>
                                    <div className="chart-content">
                                        <Line 
                                            data={createTreeLossChart(chartData)}
                                            options={{
                                                responsive: true,
                                                maintainAspectRatio: false,
                                                plugins: {
                                                    legend: {
                                                        position: 'top',
                                                    },
                                                    title: {
                                                        display: false
                                                    }
                                                },
                                                scales: {
                                                    y: {
                                                        beginAtZero: true,
                                                        title: {
                                                            display: true,
                                                            text: 'Area (km²)'
                                                        }
                                                    },
                                                    x: {
                                                        title: {
                                                            display: true,
                                                            text: 'Year'
                                                        }
                                                    }
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="chart-card side-chart">
                                    <div className="chart-header">
                                        <h3>🍃 Forest Status</h3>
                                        <p>Current basin forest distribution</p>
                                    </div>
                                    <div className="chart-content">
                                        <Doughnut 
                                            data={createBasinStatsChart(chartData)}
                                            options={{
                                                responsive: true,
                                                maintainAspectRatio: false,
                                                plugins: {
                                                    legend: {
                                                        position: 'bottom',
                                                    }
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="chart-card full-width">
                                <div className="chart-header">
                                    <h3>📊 Relative Tree Loss by Year</h3>
                                    <p>Percentage of basin area lost annually</p>
                                </div>
                                <div className="chart-content">
                                    <Bar 
                                        data={createRelativeLossChart(chartData)}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: {
                                                legend: {
                                                    position: 'top',
                                                },
                                                title: {
                                                    display: false
                                                }
                                            },
                                            scales: {
                                                y: {
                                                    beginAtZero: true,
                                                    title: {
                                                        display: true,
                                                        text: 'Relative Loss (%)'
                                                    }
                                                },
                                                x: {
                                                    title: {
                                                        display: true,
                                                        text: 'Year'
                                                    }
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Assessment Section */}
                    <div className="assessment-section">
                        <div className="assessment-grid">
                            <div className="assessment-card location-info">
                                <div className="card-header">
                                    <h3>📍 Location Details</h3>
                                </div>
                                <div className="card-content">
                                    <div className="info-item">
                                        <span className="info-label">Coordinates:</span>
                                        <span className="info-value">{formattedData.location}</span>
                                    </div>
                                    {formattedData.basinInfo.name && (
                                        <div className="info-item">
                                            <span className="info-label">Basin ID:</span>
                                            <span className="info-value">{formattedData.basinInfo.downstream_id}</span>
                                        </div>
                                    )}
                                    {formattedData.geometryType && (
                                        <div className="info-item">
                                            <span className="info-label">Geometry:</span>
                                            <span className="info-value">{formattedData.geometryType}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="assessment-card risk-assessment">
                                <div className="card-header">
                                    <h3>⚠️ Risk Assessment</h3>
                                </div>
                                <div className="card-content">
                                    <div className="risk-indicator">
                                        <div className="risk-icon">
                                            {getDeforestationLevel(chartData?.relativeTreeLoss || 0).icon}
                                        </div>
                                        <div className="risk-percentage">
                                            {(chartData?.relativeTreeLoss || 0).toFixed(2)}%
                                        </div>
                                        <div className="risk-level">
                                            {getDeforestationLevel(chartData?.relativeTreeLoss || 0).level}
                                        </div>
                                        <Badge 
                                            bg={getDeforestationLevel(chartData?.relativeTreeLoss || 0).color} 
                                            className="risk-badge"
                                        >
                                            {getDeforestationLevel(chartData?.relativeTreeLoss || 0).level} Risk
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Forest Cover Analysis */}
                    {formattedData.forestCover && (
                        <div className="forest-cover-section">
                            <div className="section-header">
                                <h3>🌿 Forest Cover Analysis</h3>
                            </div>
                            <div className="cover-grid">
                                <div className="cover-stat">
                                    <div className="cover-label">Current Forest Cover</div>
                                    <div className="cover-value">{formattedData.forestCover.current || 0}%</div>
                                </div>
                                <div className="cover-stat">
                                    <div className="cover-label">Historical Forest Cover</div>
                                    <div className="cover-value">{formattedData.forestCover.historical || 0}%</div>
                                </div>
                            </div>
                            <div className="progress-container">
                                <div className="progress-label">Forest Cover Trend</div>
                                <ProgressBar 
                                    now={formattedData.forestCover.current || 0} 
                                    max={100}
                                    variant={formattedData.forestCover.current < 50 ? 'danger' : 'success'}
                                    className="forest-progress"
                                />
                            </div>
                        </div>
                    )}

                    {/* Historical Trends */}
                    {formattedData.trends.length > 0 && (
                        <div className="trends-section">
                            <div className="section-header">
                                <h3>📈 Historical Trends</h3>
                            </div>
                            <div className="trends-grid">
                                {formattedData.trends.map((trend, index) => (
                                    <div key={index} className="trend-item">
                                        <div className="trend-year">{trend.year}</div>
                                        <div className="trend-coverage">{trend.forest_coverage}%</div>
                                        <div className="trend-change">
                                            {trend.change > 0 ? '+' : ''}{trend.change}%
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Recommendations */}
                    {formattedData.recommendations.length > 0 && (
                        <div className="recommendations-section">
                            <div className="section-header">
                                <h3>💡 Conservation Recommendations</h3>
                            </div>
                            <div className="recommendations-list">
                                {formattedData.recommendations.map((rec, index) => (
                                    <div key={index} className="recommendation-item">
                                        <span className="recommendation-icon">🌱</span>
                                        <span className="recommendation-text">{rec}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Loading State */}
            {loading && !deforestationData && (
                <div className="loading-container">
                    <div className="loading-spinner"></div>
                    <div className="loading-text">Analyzing forest data...</div>
                </div>
            )}

            {/* Empty State */}
            {!loading && !deforestationData && !error && (
                <div className="empty-state">
                    <div className="empty-icon">🌳</div>
                    <h3>Ready to Analyze</h3>
                    <p>Enter a location above to start monitoring deforestation patterns</p>
                </div>
            )}
        </div>
    );
}

export default DeforestationInfo; 
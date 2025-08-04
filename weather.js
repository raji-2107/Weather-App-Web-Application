const CONFIG = {
    API_KEY: 'YOUR_API_KEY_HERE', 
    API_URL: 'https://api.openweathermap.org/data/2.5/weather',
    DEMO_MODE: true 
};

const elements = {
    searchInput: document.querySelector('.search-input'),
    weatherInfo: document.querySelector('.weather-info'),
    loading: document.querySelector('.loading'),
    error: document.querySelector('.error'),
    cityName: document.getElementById('city-name'),
    currentDate: document.getElementById('current-date'),
    temperature: document.getElementById('temperature'),
    description: document.getElementById('description'),
    feelsLike: document.getElementById('feels-like'),
    humidity: document.getElementById('humidity'),
    windSpeed: document.getElementById('wind-speed'),
    pressure: document.getElementById('pressure'),
    weatherIcon: document.getElementById('weather-icon')
};

const weatherIcons = {
    '01d': '☀️', '01n': '🌙',
    '02d': '⛅', '02n': '☁️',
    '03d': '☁️', '03n': '☁️',
    '04d': '☁️', '04n': '☁️',
    '09d': '🌧️', '09n': '🌧️',
    '10d': '🌦️', '10n': '🌧️',
    '11d': '⛈️', '11n': '⛈️',
    '13d': '❄️', '13n': '❄️',
    '50d': '🌫️', '50n': '🌫️'
};

const utils = {
    mpsToKmh: (mps) => Math.round(mps * 3.6),
    roundTemp: (temp) => Math.round(temp),
    formatLocation: (city, country) => `${city}, ${country}`,
        getRandomWeatherData: (cityName = 'Madurai') => ({
        name: cityName,
        sys: { country: 'IN' },
        main: {
            temp: Math.round(Math.random() * 15 + 25),
            feels_like: Math.round(Math.random() * 15 + 27),
            humidity: Math.round(Math.random() * 30 + 50),
            pressure: Math.round(Math.random() * 50 + 1000)
        },
        weather: [{
            description: ['clear sky', 'few clouds', 'scattered clouds', 'light rain'][Math.floor(Math.random() * 4)],
            icon: ['01d', '02d', '03d', '10d'][Math.floor(Math.random() * 4)]
        }],
        wind: {
            speed: Math.random() * 8 + 2
        }
    })
};
const ui = {
    showLoading() {
        elements.loading.classList.add('show');
        elements.weatherInfo.classList.remove('show');
        elements.error.classList.remove('show');
    },

    hideLoading() {
        elements.loading.classList.remove('show');
    },

    showError(message = 'Unable to fetch weather data. Please try again.') {
        elements.error.textContent = message;
        elements.error.classList.add('show');
        elements.weatherInfo.classList.remove('show');
        this.hideLoading();
    },

    showWeather(data) {
        const temperature = utils.roundTemp(data.main.temp);
        const feelsLike = utils.roundTemp(data.main.feels_like);
        const humidity = data.main.humidity;
        const windSpeed = utils.mpsToKmh(data.wind.speed);
        const pressure = data.main.pressure;
        const description = data.weather[0].description;
        const iconCode = data.weather[0].icon;
        const cityName = data.name;
        const country = data.sys.country;

        elements.cityName.textContent = utils.formatLocation(cityName, country);
        elements.temperature.textContent = `${temperature}°C`;
        elements.description.textContent = description;
        elements.feelsLike.textContent = `${feelsLike}°C`;
        elements.humidity.textContent = `${humidity}%`;
        elements.windSpeed.textContent = `${windSpeed} km/h`;
        elements.pressure.textContent = `${pressure} hPa`;
        elements.weatherIcon.textContent = weatherIcons[iconCode] || '☀️';

        elements.weatherInfo.classList.add('show');
        elements.error.classList.remove('show');
        this.hideLoading();
    },

    updateDate() {
        const now = new Date();
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        };
        elements.currentDate.textContent = now.toLocaleDateString('en-US', options);
    }
};

const weatherAPI = {
    async getWeatherByCity(city) {
        try {
            ui.showLoading();
            
            if (CONFIG.DEMO_MODE || CONFIG.API_KEY === 'YOUR_API_KEY_HERE') {
                this.showDemoData(city);
                return;
            }
            
            const response = await fetch(`${CONFIG.API_URL}?q=${city}&appid=${CONFIG.API_KEY}&units=metric`);
            
            if (!response.ok) {
                throw new Error('City not found');
            }
            
            const data = await response.json();
            ui.showWeather(data);
            
        } catch (error) {
            console.error('Error fetching weather by city:', error);
            ui.showError('City not found. Please check the spelling and try again.');
        }
    },

    async getWeatherByCoords(lat, lon) {
        try {
            ui.showLoading();
            
            if (CONFIG.DEMO_MODE || CONFIG.API_KEY === 'YOUR_API_KEY_HERE') {
                this.showDemoData();
                return;
            }
            
            const response = await fetch(`${CONFIG.API_URL}?lat=${lat}&lon=${lon}&appid=${CONFIG.API_KEY}&units=metric`);
            
            if (!response.ok) {
                throw new Error('Location not found');
            }
            
            const data = await response.json();
            ui.showWeather(data);
            
        } catch (error) {
            console.error('Error fetching weather by coordinates:', error);
            ui.showError('Unable to fetch weather for your location.');
        }
    },

    showDemoData(city = 'Madurai') {
        const demoData = utils.getRandomWeatherData(city);
        
        setTimeout(() => {
            ui.showWeather(demoData);
        }, 1000);
    }
};
const geolocation = {
    getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation is not supported by this browser.'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => resolve(position),
                (error) => reject(error),
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000 
                }
            );
        });
    },

    async getUserLocation() {
        try {
            const position = await this.getCurrentPosition();
            const { latitude, longitude } = position.coords;
            weatherAPI.getWeatherByCoords(latitude, longitude);
        } catch (error) {
            console.error('Geolocation error:', error);
            ui.showError('Location access denied. Please search for a city manually.');
        }
    }
};

function searchWeather() {
    const city = elements.searchInput.value.trim();
    if (city) {
        weatherAPI.getWeatherByCity(city);
    } else {
        ui.showError('Please enter a city name.');
    }
}

function getUserLocation() {
    geolocation.getUserLocation();
}

function initializeApp() {
    ui.updateDate();
    
    elements.searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchWeather();
        }
    });

    elements.searchInput.focus();
    
    if (!CONFIG.DEMO_MODE && CONFIG.API_KEY !== 'YOUR_API_KEY_HERE') {
        getUserLocation();
    } else {
        weatherAPI.showDemoData();
    }
}
document.addEventListener('DOMContentLoaded', initializeApp);

window.searchWeather = searchWeather;
window.getUserLocation = getUserLocation;
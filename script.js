(function () {
  'use strict';

  const form = document.getElementById('weather-form');
  const cityInput = document.getElementById('city');
  const countryInput = document.getElementById('country');
  const apiKeyInput = document.getElementById('api-key');
  const submitBtn = document.getElementById('submit-btn');
  const resultCard = document.getElementById('result');
  const errorCard = document.getElementById('error');
  const loadingEl = document.getElementById('loading');

  const weatherIcon = document.getElementById('weather-icon');
  const temperatureEl = document.getElementById('temperature');
  const conditionEl = document.getElementById('condition');
  const locationEl = document.getElementById('location');
  const humidityEl = document.getElementById('humidity');
  const windEl = document.getElementById('wind');

  const savedKey = localStorage.getItem('weatherlyApiKey');
  if (savedKey) {
    apiKeyInput.value = savedKey;
  }

  form.addEventListener('submit', handleSubmit);

  async function handleSubmit(e) {
    e.preventDefault();

    const city = cityInput.value.trim();
    const country = countryInput.value.trim();
    const apiKey = apiKeyInput.value.trim();

    if (!validate(city, apiKey)) return;

    localStorage.setItem('weatherlyApiKey', apiKey);

    setLoading(true);
    hide(errorCard);
    hide(resultCard);

    try {
      const data = await fetchWeather(city, country, apiKey);
      renderWeather(data);
      show(resultCard);
    } catch (err) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function validate(city, apiKey) {
    clearErrors();

    if (!city) {
      cityInput.classList.add('error');
      showError('Please enter a city name.');
      cityInput.focus();
      return false;
    }

    if (!apiKey) {
      apiKeyInput.classList.add('error');
      showError('Please enter your OpenWeatherMap API key.');
      apiKeyInput.focus();
      return false;
    }

    return true;
  }

  function clearErrors() {
    [cityInput, apiKeyInput, countryInput].forEach(function (el) {
      el.classList.remove('error');
    });
  }

  async function fetchWeather(city, country, apiKey) {
    const q = country ? city + ',' + country : city;
    const url = 'https://api.openweathermap.org/data/2.5/weather?q='
      + encodeURIComponent(q)
      + '&appid=' + encodeURIComponent(apiKey)
      + '&units=metric';

    const res = await fetch(url);

    if (!res.ok) {
      if (res.status === 404) {
        throw new Error('City not found: "' + city + (country ? ', ' + country : '') + '". Check the spelling and try again.');
      }
      if (res.status === 401) {
        throw new Error('Invalid API key. Get a free key at openweathermap.org.');
      }
      throw new Error('Something went wrong (error ' + res.status + '). Please try again.');
    }

    return await res.json();
  }

  function renderWeather(data) {
    const name = data.name || 'Unknown';
    const sys = data.sys || {};
    const country = sys.country || '';
    const loc = country ? name + ', ' + country : name;

    const main = data.main || {};
    const temp = Math.round(main.temp != null ? main.temp : 0);
    const humidity = main.humidity != null ? main.humidity + '%' : '--';

    const weatherArr = data.weather || [];
    const w = weatherArr[0] || {};
    const description = w.description || '';
    const iconCode = w.icon || '01d';

    const wind = data.wind || {};
    const windSpeed = wind.speed != null ? wind.speed.toFixed(1) + ' m/s' : '--';

    weatherIcon.src = 'https://openweathermap.org/img/wn/' + iconCode + '@2x.png';
    weatherIcon.alt = description;
    temperatureEl.textContent = temp;
    conditionEl.textContent = description;
    locationEl.textContent = loc;
    humidityEl.textContent = humidity;
    windEl.textContent = windSpeed;
  }

  function setLoading(loading) {
    loadingEl.classList.toggle('hidden', !loading);
    submitBtn.disabled = loading;
  }

  function showError(msg) {
    errorCard.textContent = msg;
    show(errorCard);
  }

  function show(el) {
    el.classList.remove('hidden');
  }

  function hide(el) {
    el.classList.add('hidden');
  }

  cityInput.addEventListener('input', function () {
    cityInput.classList.remove('error');
  });
  apiKeyInput.addEventListener('input', function () {
    apiKeyInput.classList.remove('error');
  });
})();

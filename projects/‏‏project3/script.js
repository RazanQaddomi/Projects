const cityInput = document.getElementById("cityInput");
const fetchBtn = document.getElementById("fetchBtn");
const cityNameEl = document.getElementById("cityName");
const temperatureEl = document.getElementById("temperature");
const descriptionEl = document.getElementById("description");
const humidityEl = document.getElementById("humidity");
const weatherIconEl = document.getElementById("weatherIcon");
const weatherCard = document.getElementById("weatherCard");
let toast;

const body = document.body;
let weatherBg;

window.onload = () => {
  const toastEl = document.getElementById('toast');
  toast = new bootstrap.Toast(toastEl);

  weatherBg = document.createElement('div');
  weatherBg.className = 'weather-bg';
  body.appendChild(weatherBg);
};

fetchBtn.addEventListener("click", fetchWeather);
cityInput.addEventListener("keypress", e => {
  if(e.key === "Enter") fetchWeather();
});

async function fetchWeather() {
  const city = cityInput.value.trim();
  if(!city) return;

  const apiKey = "18b75dace0aa58997cacd8284f6b168e"; 
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

  try {
    const response = await fetch(url);
    if(!response.ok) throw new Error("City not found");
    const data = await response.json();

    cityNameEl.textContent = data.name;
    temperatureEl.textContent = `${Math.round(data.main.temp)} °C`;
    descriptionEl.textContent = data.weather[0].description;
    humidityEl.textContent = `Humidity: ${data.main.humidity}%`;

    const weatherMain = data.weather[0].main.toLowerCase();
    weatherBg.innerHTML = ''; 
    if(weatherMain.includes("cloud")) {
      weatherIconEl.className = "bi bi-cloud display-1 me-3";
      createClouds(3);
    }
    else if(weatherMain.includes("rain")) {
      weatherIconEl.className = "bi bi-cloud-rain display-1 me-3";
      createClouds(2);
      createRain(50);
    }
    else if(weatherMain.includes("snow")) {
      weatherIconEl.className = "bi bi-snow display-1 me-3";
      createClouds(2);
    }
    else if(weatherMain.includes("storm") || weatherMain.includes("thunder")) {
      weatherIconEl.className = "bi bi-cloud-lightning display-1 me-3";
      createClouds(3);
    }
    else {
      weatherIconEl.className = "bi bi-sun display-1 me-3";
    }

    weatherCard.classList.remove("d-none");
    setTimeout(() => weatherCard.classList.add("show"), 50);

  } catch(err) {
    toast.show();
    weatherCard.classList.add("d-none");
    weatherBg.innerHTML = '';
  }
}

function createClouds(count) {
  for(let i=0; i<count; i++) {
    const cloud = document.createElement('div');
    cloud.className = 'cloud';
    cloud.style.top = `${Math.random()*100}px`;
    cloud.style.animationDuration = `${10 + Math.random()*10}s`;
    cloud.style.width = `${100 + Math.random()*80}px`;
    cloud.style.height = `${50 + Math.random()*40}px`;
    weatherBg.appendChild(cloud);
  }
}

function createRain(count) {
  for(let i=0; i<count; i++) {
    const drop = document.createElement('div');
    drop.className = 'rain';
    drop.style.left = `${Math.random()*window.innerWidth}px`;
    drop.style.animationDuration = `${1 + Math.random()*2}s`;
    weatherBg.appendChild(drop);
  }
}

// Event Listeners
document.getElementById("searchBtn").addEventListener("click", getData);
document.getElementById("textBox").addEventListener("keypress", (e) => {
  if (e.key === "Enter") getData();
});

async function getData() {
  const textBox = document.getElementById("textBox");
  const city = textBox.value.trim();

  if (!city) {
    alert("Please enter a city name");
    return;
  }

  const btn = document.getElementById("searchBtn");
  btn.innerText = "Loading...";
  btn.disabled = true;

  // ✅ HTTPS API (Vercel-safe)
  const API = `https://api.weatherapi.com/v1/forecast.json?key=d3b24435c828418fbdf50613263101&q=${city}&days=7`;

  try {
    const res = await fetch(API);

    if (!res.ok) {
      throw new Error("City not found");
    }

    const data = await res.json();

    // Clear old content
    document.getElementById("currentDetailsRef").innerHTML = "";
    document.getElementById("hourlyContainer").innerHTML = "";

    const oldPanel = document.querySelector(".seven-day-panel");
    if (oldPanel) oldPanel.remove();

    currentDetails(data);
    hourlyDetails(data);
    sevenDayTopRight(data);

    textBox.value = "";

  } catch (err) {
    alert("Unable to fetch weather data. Please try again.");
    console.error(err);
  } finally {
    btn.innerText = "Search";
    btn.disabled = false;
  }
}

// ================= CURRENT WEATHER =================
function currentDetails(data) {
  const html = `
    <div class="col-6">
      <h1>${data.location.name}</h1>
      <h5>${data.current.condition.text}</h5>
      <h1>${Math.round(data.current.temp_c)}<sup>°C</sup></h1>
    </div>
    <div class="col-6 text-end">
      <img src="${data.current.condition.icon}" alt="">
    </div>
  `;
  document.getElementById("currentDetailsRef").innerHTML = html;
}

// ================= HOURLY FORECAST =================
function hourlyDetails(data) {
  let html = `
    <h4>Hourly Forecast</h4>
    <div class="hourly-scroll">
  `;

  const now = new Date();
  const hours = data.forecast.forecastday[0].hour;

  hours.forEach(h => {
    const hourTime = new Date(h.time);

    // Show only upcoming hours today
    if (hourTime < now) return;

    const timeStr = hourTime.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

    html += `
      <div class="hour-card">
        <div>${timeStr}</div>
        <img src="${h.condition.icon}" alt="">
        <strong>${Math.round(h.temp_c)}°</strong>
        <small>${h.chance_of_rain}% rain</small>
      </div>
    `;
  });

  html += `</div>`;
  document.getElementById("hourlyContainer").innerHTML = html;
}

// ================= 7 DAY FORECAST =================
function sevenDayTopRight(data) {
  let html = `
    <div class="seven-day-panel" style="
      position: fixed;
      top: 20px;
      right: 20px;
      width: 280px;
      background: rgba(30,41,59,0.9);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      padding: 16px;
      color: white;
      z-index: 1000;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 8px 32px rgba(0,0,0,0.5);
      border: 1px solid #334155;
    ">
      <h5 style="text-align:center; color:#93c5fd; margin-bottom:12px;">
        7-DAY FORECAST
      </h5>
  `;

  data.forecast.forecastday.forEach(day => {
    const d = new Date(day.date);
    const dayName = d.toLocaleDateString("en-US", { weekday: "short" });

    html += `
      <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        padding:10px 0;
        border-bottom:1px solid #334155;
      ">
        <div>
          <strong>${dayName}</strong><br>
          <small style="color:#94a3b8;">
            ${d.getDate()} ${d.toLocaleString("en-US", { month: "short" })}
          </small>
        </div>
        <img src="${day.day.condition.icon}" width="44">
        <div>
          <span style="color:#fbbf24;">${Math.round(day.day.maxtemp_c)}°</span> /
          <span style="color:#93c5fd;">${Math.round(day.day.mintemp_c)}°</span>
        </div>
      </div>
    `;
  });

  html += `</div>`;
  document.body.insertAdjacentHTML("beforeend", html);
}

/** @format */

const listView = document.getElementById("listView");
const detailView = document.getElementById("detailView");
const grid = document.getElementById("grid");
const empty = document.getElementById("empty");
const detail = document.getElementById("detail");
const searchInput = document.getElementById("searchInput");
const filter = document.getElementById("filter");
const filterBtn = document.getElementById("filterBtn");
const filterList = document.getElementById("filterList");
const filterLabel = document.getElementById("filterLabel");
const themeBtn = document.getElementById("themeBtn");
const themeText = document.getElementById("themeText");

let selectedRegion = "";

function formatNumber(n) {
  return n.toLocaleString("en-US");
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeText.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
  try {
    localStorage.setItem("theme", theme);
  } catch (e) {}
}

themeBtn.addEventListener("click", function () {
  const current = document.documentElement.getAttribute("data-theme");
  setTheme(current === "dark" ? "light" : "dark");
});

setTheme(document.documentElement.getAttribute("data-theme"));

function cardHTML(c) {
  return `
    <a class="card" href="#/country/${c.id}">
      <img class="card__flag" src="${c.flag}" alt="Flag of ${c.name}" loading="lazy" />
      <div class="card__body">
        <h2 class="card__name">${c.name}</h2>
        <p><b>Population:</b> ${formatNumber(c.population)}</p>
        <p><b>Region:</b> ${c.region}</p>
        <p><b>Capital:</b> ${c.capital}</p>
      </div>
    </a>`;
}

function clean(str) {
  return str.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function renderList() {
  const text = clean(searchInput.value.trim());

  const result = countries.filter(function (c) {
    const matchName = clean(c.name).startsWith(text);
    const matchRegion = selectedRegion === "" || c.region === selectedRegion;
    return matchName && matchRegion;
  });

  grid.innerHTML = result.map(cardHTML).join("");
  empty.hidden = result.length > 0;
}

searchInput.addEventListener("input", renderList);

function buildFilter() {
  const items = [["All regions", ""]].concat(regions);

  filterList.innerHTML = items
    .map(function (r) {
      return `<li role="option" data-value="${r[1]}">${r[0]}</li>`;
    })
    .join("");
}

function toggleFilter(open) {
  filter.classList.toggle("open", open);
  filterBtn.setAttribute("aria-expanded", open);
}

filterBtn.addEventListener("click", function () {
  toggleFilter(!filter.classList.contains("open"));
});

filterList.addEventListener("click", function (e) {
  const li = e.target.closest("li");
  if (!li) return;

  selectedRegion = li.dataset.value;
  filterLabel.textContent =
    selectedRegion === "" ? "Filter by Region" : li.textContent;

  filterList.querySelectorAll("li").forEach(function (item) {
    item.classList.toggle("active", item === li && selectedRegion !== "");
  });

  toggleFilter(false);
  renderList();
});

document.addEventListener("click", function (e) {
  if (!filter.contains(e.target)) toggleFilter(false);
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") toggleFilter(false);
});

function findByName(name) {
  return countries.find(function (c) {
    return c.name === name;
  });
}

function bordersHTML(c) {
  if (c.borders.length === 0) {
    return `<div class="borders"><b>Border Countries:</b> <span>No border countries</span></div>`;
  }

  const buttons = c.borders
    .map(function (name) {
      const other = findByName(name);
      return other
        ? `<a class="border-btn" href="#/country/${other.id}">${name}</a>`
        : `<span class="border-btn">${name}</span>`;
    })
    .join("");

  return `
    <div class="borders">
      <b>Border Countries:</b>
      <div class="borders__list">${buttons}</div>
    </div>`;
}

function renderDetail(c) {
  detail.innerHTML = `
    <img class="detail__flag" src="${c.flag}" alt="Flag of ${c.name}" />

    <div>
      <h1 class="detail__name">${c.name}</h1>

      <div class="detail__cols">
        <div class="info">
          <p><b>Native Name:</b> ${c.nativeName}</p>
          <p><b>Population:</b> ${formatNumber(c.population)}</p>
          <p><b>Region:</b> ${c.region}</p>
          <p><b>Sub Region:</b> ${c.subRegion}</p>
          <p><b>Capital:</b> ${c.capital}</p>
        </div>
        <div class="info">
          <p><b>Top Level Domain:</b> ${c.domain}</p>
          <p><b>Currencies:</b> ${c.currencies.join(", ")}</p>
          <p><b>Languages:</b> ${c.languages.join(", ")}</p>
        </div>
      </div>

      ${bordersHTML(c)}
    </div>`;
}

function showPage() {
  const match = location.hash.match(/^#\/country\/(.+)$/);
  const country =
    match &&
    countries.find(function (c) {
      return c.id === decodeURIComponent(match[1]);
    });

  if (country) {
    renderDetail(country);
    listView.hidden = true;
    detailView.hidden = false;
    document.title = country.name + " | Where in the world?";
  } else {
    listView.hidden = false;
    detailView.hidden = true;
    document.title = "Where in the world?";
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

window.addEventListener("hashchange", showPage);

buildFilter();
renderList();
showPage();

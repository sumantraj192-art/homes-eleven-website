// Add each verified project as a new entry in this object.
// Do not publish unverified prices, approvals, amenities, availability or specifications.
const PROJECTS = {
  "the-sephyra": {
    name: "The Sephyra",
    location: "Sector 25, Yamuna Expressway, Greater Noida",
    description: "The Sephyra by Imperia Structures Ltd. is a residential development at JP Sports City, Yamuna Expressway, Greater Noida. Explore the project overview, apartment configurations and payment-plan information below. Confirm current details with the sales team before making a decision.",
    locationDescription: "Plot No. GH A-4, Sector 25, SDZ, JP Sports City, Yamuna Expressway, Greater Noida, Uttar Pradesh. Please confirm the exact site pin and current access route with the sales team.",
    mapQuery: "Plot No. GH A-4, Sector 25, SDZ, JP Sports City, Yamuna Expressway, Greater Noida, Uttar Pradesh",
    mapUrl: "https://maps.app.goo.gl/eymTMzQsByoKK9Vv6",
    facts: [
      ["Developer", "Imperia Structures Ltd."],
      ["Project area", "4.7 acres"],
      ["Towers / units", "6 towers / 552 units"],
      ["Configurations", "2 BHK · 4 BHK + Servant Room"],
      ["BSP", "₹12,999 per sq. ft."],
      ["RERA", "UPRERAPRJ761382/10/2025"],
      ["Availability", "Confirm with our team"]
    ]
  }
};

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav-links");
if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  }));
}

const projectPage = document.getElementById("projectPage");
if (projectPage) {
  const key = new URLSearchParams(window.location.search).get("project");
  const project = PROJECTS[key];
  if (!project) {
    projectPage.innerHTML = `<section class="section"><div class="container"><h1>Project not found</h1><p>Please return to the project directory.</p><a class="btn btn-blue" href="projects.html">View all projects</a></div></section>`;
  } else {
    document.title = `${project.name} | Homes Eleven`;
    document.getElementById("projectName").textContent = project.name;
    document.getElementById("projectLocation").textContent = project.location;
    document.getElementById("projectDescription").textContent = project.description;
    document.getElementById("locationDescription").textContent = project.locationDescription;
    const map = document.getElementById("mapLink");
    map.href = project.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(project.mapQuery)}`;
    document.getElementById("projectFacts").innerHTML = project.facts.map(([label, value]) =>
      `<div class="project-fact"><span>${label}</span><strong>${value}</strong></div>`
    ).join("");
    const message = `Hello Homes Eleven, I am interested in ${project.name} (${project.location}). Please share the latest verified project details and availability.`;
    const wa = `https://wa.me/918766321346?text=${encodeURIComponent(message)}`;
    document.getElementById("projectEnquire").href = wa;
    document.getElementById("projectEnquireTop").href = wa;
  }
}

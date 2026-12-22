
// CommunityCare AI
// Public community service directory

let communityServices = [];


/**
 * Loads the public community services dataset.
 */
async function loadCommunityServices() {
    try {
        const response = await fetch(
    new URL(
        "./data/community-services.json",
        import.meta.url
    )
);

        if (!response.ok) {
            throw new Error(
                `HTTP error: ${response.status}`
            );
        }

        const data = await response.json();

        if (!Array.isArray(data.services)) {
            throw new Error("Invalid service dataset.");
        }

        communityServices = data.services;

        console.log(
            `Loaded ${communityServices.length} community services.`
        );

        return getCommunityServices();

    } catch (error) {
        console.error(
            "Unable to load community services:",
            error
        );

        throw error;
    }
}


/**
 * Returns a copy of the public service directory.
 */
function getCommunityServices() {
    return structuredClone(communityServices);
}


/**
 * Searches services by keyword.
 */
function searchCommunityServices(query) {
    if (typeof query !== "string") {
        return [];
    }

    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
        return getCommunityServices();
    }

    const matches = communityServices.filter(service => {

        const searchableText = [
            service.name,
            service.organization,
            service.category,
            service.description,
            ...(service.keywords || [])
        ].join(" ").toLowerCase();

        return searchableText.includes(normalizedQuery);
    });

    return structuredClone(matches);
}


/**
 * Finds a service using its unique ID.
 */
function getServiceById(id) {
    const service = communityServices.find(
        item => item.id === id
    );

    return service ? structuredClone(service) : null;
}


/**
 * Returns the available service categories.
 */
function getServiceCategories() {
    return [...new Set(
        communityServices.map(
            service => service.category
        )
    )].sort();
}


/**
 * Creates and displays service cards.
 */
function renderServices(services) {
    const grid = document.getElementById("service-grid");
    const count = document.getElementById("service-count");
    const empty = document.getElementById("no-services");

    grid.replaceChildren();

    count.textContent =
        `${services.length} of ${communityServices.length} services`;

    empty.hidden = services.length !== 0;

    services.forEach(service => {

        const card = document.createElement("article");
        card.className = "service-card";

        const category = document.createElement("span");
        category.className = "category-tag";
        category.textContent = service.category;

        const title = document.createElement("h3");
        title.textContent = service.name;

        const organization = document.createElement("p");
        organization.className = "organization";
        organization.textContent = service.organization;

        const description = document.createElement("p");
        description.className = "service-description";
        description.textContent = service.description;

        card.append(
            category,
            title,
            organization,
            description
        );

        // Only create links with valid HTTPS URLs.
        try {
            const url = new URL(service.url);

            if (url.protocol === "https:") {

                const link = document.createElement("a");

                link.className = "service-link";
                link.href = url.href;
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                link.textContent = "Visit official website ↗";

                link.setAttribute(
                    "aria-label",
                    `Visit ${service.name} official website`
                );

                card.appendChild(link);
            }

        } catch (error) {
            console.warn(
                "Invalid service URL:",
                service.id
            );
        }

        grid.appendChild(card);
    });
}


/**
 * Populates the category dropdown.
 */
function populateCategoryFilter() {
    const select = document.getElementById(
        "category-filter"
    );

    select.replaceChildren(
        new Option("All Categories", "all")
    );

    getServiceCategories().forEach(category => {

        const option = document.createElement("option");

        option.value = category;
        option.textContent = category;

        select.appendChild(option);
    });
}


/**
 * Applies keyword and category filters.
 */
function filterServices() {
    const query = document.getElementById(
        "service-search"
    ).value;

    const category = document.getElementById(
        "category-filter"
    ).value;

    let results = searchCommunityServices(query);

    if (category !== "all") {
        results = results.filter(
            service => service.category === category
        );
    }

    renderServices(results);
}


/**
 * Initializes the website directory.
 */
function initializeServiceDirectory() {
    populateCategoryFilter();

    renderServices(getCommunityServices());

    document.getElementById("total-services")
        .textContent = communityServices.length;

    document.getElementById("total-categories")
        .textContent = getServiceCategories().length;

    document.getElementById("service-search")
        .addEventListener("input", filterServices);

    document.getElementById("category-filter")
        .addEventListener("change", filterServices);
}


/**
 * Initializes CommunityCare AI.
 */
async function initializeCommunityCare() {
    try {
        await loadCommunityServices();

        initializeServiceDirectory();

        console.log(
            "CommunityCare AI initialized successfully."
        );

    } catch (error) {
        document.getElementById("service-count")
            .textContent =
                "Unable to load services. Please refresh the page.";
    }
}


/**
 * Public page interface for future agent integration.
 */
export class App {
    static page = Object.freeze({
        loadCommunityServices,
        getCommunityServices,
        searchCommunityServices,
        getServiceById,
        getServiceCategories
    });
}


if (typeof document !== "undefined") {

    const initializePage = () => {

        if (document.getElementById("service-grid")) {
            initializeCommunityCare();
        }

    };

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializePage
        );

    } else {

        initializePage();

    }

}

/* =========================================
   Suggested Question Interactions
   ========================================= */

if (typeof document !== "undefined") {
    document.addEventListener("click", (event) => {
        const card = event.target.closest(
            ".question-card[data-question]"
        );

        if (!card) return;

        const question = card.dataset.question;

        const input = document.querySelector(
            "#agent-app #ns-input"
        );

        if (!question || !input) {
            console.warn(
                "Assistant input is not available."
            );
            return;
        }

        input.value = question;

        input.dispatchEvent(
            new Event("input", { bubbles: true })
        );

        const workspace = document.querySelector(
            ".assistant-workspace"
        );

        if (workspace) {
            workspace.scrollIntoView({
                behavior: window.matchMedia(
                    "(prefers-reduced-motion: reduce)"
                ).matches ? "auto" : "smooth",
                block: "start"
            });
        }

        input.focus({ preventScroll: true });
    });
}
/* =========================================
   Mobile Navigation Interactions
   ========================================= */

if (typeof document !== "undefined") {

    const initializeMobileNavigation = () => {

        const toggle = document.getElementById(
            "mobile-menu-toggle"
        );

        const navigation = document.getElementById(
            "main-navigation"
        );

        if (!toggle || !navigation) return;

        const mobileViewport = window.matchMedia(
            "(max-width: 768px)"
        );

        const setMenuOpen = (isOpen) => {

            navigation.classList.toggle(
                "is-open",
                isOpen
            );

            toggle.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

            toggle.setAttribute(
                "aria-label",
                isOpen
                    ? "Close navigation menu"
                    : "Open navigation menu"
            );
        };

        toggle.addEventListener("click", () => {

            const isOpen =
                toggle.getAttribute("aria-expanded") === "true";

            setMenuOpen(!isOpen);
        });

        document.addEventListener("click", (event) => {

            if (!event.target.closest(".navbar")) {
                setMenuOpen(false);
            }

            if (event.target.closest(".navbar a")) {
                setMenuOpen(false);
            }
        });

        document.addEventListener("keydown", (event) => {

            if (
                event.key === "Escape" &&
                toggle.getAttribute("aria-expanded") === "true"
            ) {
                setMenuOpen(false);
                toggle.focus();
            }
        });

        mobileViewport.addEventListener("change", () => {
            setMenuOpen(false);
        });
    };

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeMobileNavigation
        );

    } else {

        initializeMobileNavigation();
    }
}

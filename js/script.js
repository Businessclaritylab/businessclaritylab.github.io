document.addEventListener("DOMContentLoaded", () => {

    /* ==========================================
       1. HAMBURGER NAVIGATION DRAWER
    ========================================== */
    const header = document.querySelector("header");
    const menuToggle = document.querySelector(".menu-toggle");
    const navLinks = document.querySelectorAll("header nav a");

    if (header && menuToggle) {
        const closeMenu = () => {
            header.classList.remove("nav-open");
            menuToggle.setAttribute("aria-expanded", "false");
        };

        menuToggle.addEventListener("click", (e) => {
            e.stopPropagation();
            const isOpen = header.classList.toggle("nav-open");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });

        navLinks.forEach(link => {
            link.addEventListener("click", closeMenu);
        });

        document.addEventListener("click", (e) => {
            if (header.classList.contains("nav-open") && !header.contains(e.target)) {
                closeMenu();
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && header.classList.contains("nav-open")) {
                closeMenu();
            }
        });
    }

    /* ==========================================
       2. SILO FILTER PILLS + LIVE KEYWORD SEARCH
    ========================================== */
    const filterButtons = document.querySelectorAll("[data-filter]");
    const filterableCards = document.querySelectorAll("[data-silo]");
    const searchInput = document.getElementById("library-search");
    const searchClear = document.getElementById("library-search-clear");
    const searchStatus = document.getElementById("library-search-status");
    const emptyState = document.getElementById("library-empty-state");
    const resetBtn = document.getElementById("library-reset-btn");
    const searchForm = document.getElementById("library-search-form");

    if (filterableCards.length) {
        let activeFilter = "all";
        let searchQuery = "";

        const applyArchiveFilters = () => {
            const normalizedQuery = searchQuery.trim().toLowerCase();
            let visibleCount = 0;

            filterableCards.forEach(card => {
                const silos = (card.getAttribute("data-silo") || "").split(" ");
                const matchesSilo = activeFilter === "all" || silos.includes(activeFilter);

                const searchableText = (
                    (card.textContent || "") + " " +
                    (card.getAttribute("data-keywords") || "")
                ).toLowerCase();

                const matchesQuery = !normalizedQuery || searchableText.includes(normalizedQuery);
                const isMatch = matchesSilo && matchesQuery;

                card.style.display = isMatch ? "" : "none";
                if (isMatch) {
                    card.classList.add("visible");
                    visibleCount++;

                if (searchForm && searchInput) {
            searchForm.addEventListener("submit", (e) => {
                e.preventDefault();
                searchQuery = searchInput.value;
                applyArchiveFilters();
                if (searchStatus) {
                    searchStatus.scrollIntoView({ behavior: "smooth", block: "center" });
                }
            });
        }

           if (searchInput) {
            const syncSearch = () => {
                searchQuery = searchInput.value;
                applyArchiveFilters();
            };
            searchInput.addEventListener("input", syncSearch);
            searchInput.addEventListener("search", syncSearch);
            searchInput.addEventListener("change", syncSearch);
        }

            if (searchClear) {
                searchClear.classList.toggle("visible", normalizedQuery.length > 0);
            }

            if (searchStatus) {
                if (!normalizedQuery && activeFilter === "all") {
                    searchStatus.textContent = "Showing all " + visibleCount + " reports";
                } else {
                    const label = visibleCount === 1 ? "matching report" : "matching reports";
                    searchStatus.textContent = "Showing " + visibleCount + " " + label;
                }
            }

            if (emptyState) {
                emptyState.classList.toggle("visible", visibleCount === 0);
            }
        };

        filterButtons.forEach(btn => {
            btn.addEventListener("click", () => {
                activeFilter = btn.getAttribute("data-filter") || "all";

                filterButtons.forEach(b => {
                    const isActive = b === btn;
                    b.classList.toggle("active", isActive);
                    b.setAttribute("aria-pressed", String(isActive));
                });

                applyArchiveFilters();
            });
        });

        if (searchInput) {
            searchInput.addEventListener("input", () => {
                searchQuery = searchInput.value;
                applyArchiveFilters();
            });
        }

        if (searchClear) {
            searchClear.addEventListener("click", () => {
                if (searchInput) {
                    searchInput.value = "";
                    searchInput.focus();
                }
                searchQuery = "";
                applyArchiveFilters();
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener("click", () => {
                activeFilter = "all";
                searchQuery = "";
                if (searchInput) {
                    searchInput.value = "";
                }
                filterButtons.forEach(b => {
                    const isAll = b.getAttribute("data-filter") === "all";
                    b.classList.toggle("active", isAll);
                    b.setAttribute("aria-pressed", String(isAll));
                });
                applyArchiveFilters();
            });
        }

        // Support optional ?q= query string deep links
        const urlParams = new URLSearchParams(window.location.search);
        const initialQuery = urlParams.get("q");
        if (initialQuery && searchInput) {
            searchInput.value = initialQuery;
            searchQuery = initialQuery;
            applyArchiveFilters();
        }
    }

    /* ==========================================
       3. LAG-FREE SCROLL REVEAL (NO BLANK TRAPS)
    ========================================== */
    const revealTargets = document.querySelectorAll(".reveal, .reveal-left, .reveal-right, .stagger > *");

    if (!revealTargets.length) return;

    const revealAllImmediately = () => {
        revealTargets.forEach(el => el.classList.add("visible"));
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
        revealAllImmediately();
        return;
    }

    const revealVisibleInViewport = () => {
        const triggerLine = window.innerHeight + 120;
        revealTargets.forEach(el => {
            if (!el.classList.contains("visible")) {
                const rect = el.getBoundingClientRect();
                if (rect.top < triggerLine) {
                    el.classList.add("visible");
                }
            }
        });
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.01,
        rootMargin: "120px 0px 120px 0px"
    });

    revealTargets.forEach(el => observer.observe(el));

    revealVisibleInViewport();
    window.addEventListener("scroll", revealVisibleInViewport, { passive: true });
    window.addEventListener("resize", revealVisibleInViewport, { passive: true });
    window.addEventListener("orientationchange", () => setTimeout(revealVisibleInViewport, 120));
    window.addEventListener("hashchange", () => setTimeout(revealVisibleInViewport, 60));

});

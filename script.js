const reviewsTrack = document.querySelector(".reviews-track");
const reviewsViewport = document.querySelector(".reviews-viewport");
const originalCards = document.querySelectorAll(".review-card");

const visibleCards = 3;
const totalCards = originalCards.length;

let currentIndex = 0;
let autoPlay = null;
let isResetting = false;

if (reviewsTrack && reviewsViewport && totalCards > visibleCards) {
  // 1. Clone the first visibleCards cards for seamless looping
  for (let i = 0; i < visibleCards; i++) {
    const clone = originalCards[i].cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    reviewsTrack.appendChild(clone);
  }

  // 2. Calculate card movement distance from actual rendered width + CSS gap
  function getMoveDistance() {
    const cardWidth = originalCards[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(reviewsTrack).columnGap) || 0;
    return cardWidth + gap;
  }

  // 3. Apply transform without transition (used for instant loop reset & resize)
  function snapToIndex(index) {
    reviewsTrack.style.transition = "none";
    reviewsTrack.style.transform = `translateX(-${getMoveDistance() * index}px)`;
    // Force reflow so browser applies the jump immediately before re-enabling transition
    void reviewsTrack.offsetHeight;
    reviewsTrack.style.transition = "transform 0.6s ease-in-out";
  }

  function resetToStart() {
    currentIndex = 0;
    snapToIndex(0);
    isResetting = false;
  }

  // 4. Move carousel one card forward
  function moveCarousel() {
    // If tab is hidden or previous reset was missed, safely stay in bounds
    if (document.hidden || isResetting) return;

    if (currentIndex >= totalCards) {
      resetToStart();
      return;
    }

    currentIndex++;
    reviewsTrack.style.transition = "transform 0.6s ease-in-out";
    reviewsTrack.style.transform = `translateX(-${getMoveDistance() * currentIndex}px)`;

    if (currentIndex >= totalCards) {
      isResetting = true;
      // Fallback reset in case transitionend is skipped by the browser
      setTimeout(() => {
        if (isResetting && currentIndex >= totalCards) {
          resetToStart();
        }
      }, 750);
    }
  }

  // 5. Seamless reset once the slide onto the cloned cards finishes
  reviewsTrack.addEventListener("transitionend", function (e) {
    if (e.target !== reviewsTrack || e.propertyName !== "transform") return;
    if (currentIndex >= totalCards) {
      resetToStart();
    }
  });

  // 6. Automatic movement
  function startAutoPlay() {
    stopAutoPlay();
    autoPlay = setInterval(moveCarousel, 3500);
  }

  function stopAutoPlay() {
    if (autoPlay) {
      clearInterval(autoPlay);
      autoPlay = null;
    }
  }

  // 7. Pause on hover and when browser tab is hidden
  reviewsViewport.addEventListener("mouseenter", stopAutoPlay);
  reviewsViewport.addEventListener("mouseleave", startAutoPlay);

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      stopAutoPlay();
    } else {
      if (currentIndex >= totalCards) {
        resetToStart();
      } else {
        snapToIndex(currentIndex);
      }
      startAutoPlay();
    }
  });

  // 8. Re-align cleanly on window resize
  window.addEventListener("resize", function () {
    snapToIndex(currentIndex);
  });

  // Start carousel
  startAutoPlay();
}

// Mobile navigation toggle
const btnMobileNav = document.querySelector(".btn-mobile-nav");
const heroHeader = document.querySelector(".hero-header");

if (btnMobileNav && heroHeader) {
  btnMobileNav.addEventListener("click", function () {
    const isOpen = heroHeader.classList.toggle("nav-open");
    btnMobileNav.setAttribute(
      "aria-label",
      isOpen ? "Close menu" : "Open menu",
    );
  });

  document.querySelectorAll(".main-nav-link").forEach(function (link) {
    link.addEventListener("click", function () {
      heroHeader.classList.remove("nav-open");
      btnMobileNav.setAttribute("aria-label", "Open menu");
    });
  });
}

// Assemble call & WhatsApp targets only on click (keeps raw digits out of HTML)
document.querySelectorAll("[data-contact]").forEach(function (link) {
  link.addEventListener("click", function (e) {
    e.preventDefault();
    const type = link.getAttribute("data-contact");
    if (type === "call") {
      const num = atob("KzkxNzIwNTU4OTY2Ng==");
      window.location.href = `tel:${num}`;
    } else if (type === "whatsapp") {
      const wa = atob("OTE3MjA1NTg5NjY2");
      const message =
        link.getAttribute("data-wa-message") ||
        "Hi Bishnu Design Studio, I'd like to discuss my home interiors.";
      const url = `https://wa.me/${wa}?text=${encodeURIComponent(message)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    }
  });
});

// Sticky header after scrolling past the hero section
const sectionHero = document.querySelector(".section-hero");
if (sectionHero) {
  const heroObserver = new IntersectionObserver(
    function (entries) {
      const entry = entries[0];
      if (!entry.isIntersecting) {
        document.body.classList.add("sticky");
      } else {
        document.body.classList.remove("sticky");
      }
    },
    {
      root: null,
      threshold: 0,
      rootMargin: "-80px 0px 0px 0px",
    },
  );
  heroObserver.observe(sectionHero);
}

const allLinks = document.querySelectorAll("a:link");
allLinks.forEach(function (link) {
  link.addEventListener("click", function (e) {
    // Let Call & WhatsApp buttons use their own handler
    if (link.hasAttribute("data-contact")) return;

    const href = link.getAttribute("href");
    if (!href) return;

    // Scroll back to top (must be checked before startsWith("#"))
    if (href === "#") {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    } else if (href.startsWith("#")) {
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    }
  });
});

// Fixing flexbox gap property missing in older Safari versions (< 14.1)
function checkFlexGap() {
  const flex = document.createElement("div");
  flex.style.display = "flex";
  flex.style.flexDirection = "column";
  flex.style.rowGap = "1px";

  flex.appendChild(document.createElement("div"));
  flex.appendChild(document.createElement("div"));

  document.body.appendChild(flex);
  const isSupported = flex.scrollHeight === 1;
  flex.parentNode.removeChild(flex);

  if (!isSupported) document.body.classList.add("no-flexbox-gap");
}
checkFlexGap();

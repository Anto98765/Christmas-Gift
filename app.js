/* =====================================================
   SETTINGS  -  the parts you will most likely edit
   ===================================================== */

// How long the tree is shown before the gift appears (in seconds)
const TREE_SECONDS = 3.5;

// How long the gift box shakes before it opens (in seconds)
const BOX_SECONDS = 2.3;

// The three gifts. You can change the texts or use your own pictures.
const GIFTS = [
  {
    id: "globe",
    title: "A glass snow globe",
    image: "images/snowglobe.svg",
    message: "A little winter village to keep forever. Merry Christmas!"
  },
  {
    id: "scarf",
    title: "A Christmas scarf",
    image: "images/scarf.svg",
    message: "Wrap up warm, this one was picked just for you."
  },
  {
    id: "shirt",
    title: "A Christmas winter shirt",
    image: "images/sweater.svg",
    message: "Cosy, festive and ready for cold nights."
  },
  {
    id: "hat",
    title: "A Santa hat",
    image: "images/santahat.svg",
    message: "Ho ho ho! You are Santa's favourite helper."
  }
];

/* =====================================================
   WHAT KIND OF DEVICE IS THIS?
   ===================================================== */

// true when opened from the home screen icon (installed app)
const isInstalled = window.matchMedia("(display-mode: standalone)").matches
                    || window.navigator.standalone === true;

// true on iPhone and iPad
const isApple = /iphone|ipad|ipod/i.test(navigator.userAgent)
                || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// Android and computers use manifest.json to install.
// iPhone does not get it on purpose, so the home screen icon keeps the
// full address (which holds the name and gift).
if (!isApple) {
  const link = document.createElement("link");
  link.rel = "manifest";
  link.href = "manifest.json";
  document.head.appendChild(link);
}

/* =====================================================
   MEMORY  (remembers the name and gift on the phone)
   ===================================================== */

function save(key, value) {
  try { localStorage.setItem(key, value); } catch (error) { /* private mode */ }
}

function load(key) {
  try { return localStorage.getItem(key); } catch (error) { return null; }
}

let userName = load("xmasName");
let giftId = load("xmasGift");

// The iPhone app has its own empty memory the first time,
// so it reads the name and gift from its address.
if (!userName && isInstalled) {
  const address = new URLSearchParams(window.location.search);
  userName = address.get("name");
  giftId = address.get("gift");
  if (userName) {
    save("xmasName", userName);
    save("xmasGift", giftId);
  }
}

/* =====================================================
   THE PAGE ELEMENTS
   ===================================================== */

const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("name-input");
const nameError = document.getElementById("name-error");
const giftScreen = document.getElementById("screen-gift");
const installButton = document.getElementById("install-button");
const installHelp = document.getElementById("install-help");
const offlineStatus = document.getElementById("offline-status");

let treeTimer;
let boxTimer;

/* =====================================================
   FUNCTIONS
   ===================================================== */

// Show one screen with the circle transition
function showScreen(id) {
  const oldScreen = document.querySelector(".screen.show");
  const newScreen = document.getElementById(id);

  if (oldScreen) {
    oldScreen.classList.remove("show");
    oldScreen.classList.add("leaving");   // stays behind during the transition
    setTimeout(function () { oldScreen.classList.remove("leaving"); }, 1200);
  }
  newScreen.classList.remove("leaving");
  newScreen.classList.add("show");
}

// Find the user's gift. If there is none yet, pick one at random.
// The choice is saved, so every user keeps the same single gift.
function getGift() {
  let gift = GIFTS.find(function (item) { return item.id === giftId; });

  if (!gift) {
    const number = Math.floor(Math.random() * GIFTS.length);
    gift = GIFTS[number];
    giftId = gift.id;
    save("xmasGift", giftId);
  }
  return gift;
}

// Tree first, then the gift
function startShow() {
  const gift = getGift();

  // write the name everywhere it is needed
  document.querySelectorAll(".user-name").forEach(function (place) {
    place.textContent = userName;
  });

  document.getElementById("gift-image").src = gift.image;
  document.getElementById("gift-image").alt = gift.title;
  document.getElementById("gift-title").textContent = gift.title;
  document.getElementById("gift-message").textContent = gift.message;

  // on iPhone, put the name and gift in the address before installing
  if (isApple && !isInstalled) {
    const address = "?name=" + encodeURIComponent(userName) + "&gift=" + gift.id;
    window.history.replaceState(null, "", address);
  }

  clearTimeout(treeTimer);
  clearTimeout(boxTimer);
  giftScreen.classList.remove("opened");
  showScreen("screen-tree");

  treeTimer = setTimeout(function () {
    showScreen("screen-gift");
    boxTimer = setTimeout(function () {
      giftScreen.classList.add("opened");
    }, BOX_SECONDS * 1000);
  }, TREE_SECONDS * 1000);
}

// Create the falling snow
function makeSnow() {
  const snow = document.getElementById("snow");

  for (let i = 0; i < 55; i++) {
    const flake = document.createElement("span");
    const size = 2 + Math.random() * 5;
    flake.className = "flake";
    flake.style.width = size + "px";
    flake.style.height = size + "px";
    flake.style.left = Math.random() * 100 + "%";
    flake.style.opacity = 0.3 + Math.random() * 0.6;
    flake.style.animationDuration = 7 + Math.random() * 9 + "s";
    flake.style.animationDelay = -Math.random() * 16 + "s";
    snow.appendChild(flake);
  }
}

/* =====================================================
   BUTTONS
   ===================================================== */

// "Open my gift"
nameForm.addEventListener("submit", function (event) {
  event.preventDefault();   // do not reload the page

  const typed = nameInput.value.trim().replace(/\s+/g, " ");
  if (typed === "") {
    nameError.textContent = "Write your name first.";
    nameInput.focus();
    return;
  }

  userName = typed;
  save("xmasName", userName);
  nameInput.blur();         // closes the phone keyboard
  startShow();
});

nameInput.addEventListener("input", function () { nameError.textContent = ""; });

// "See my tree again"
document.getElementById("replay-button").addEventListener("click", startShow);

// Android / computer: the browser tells us that installing is possible
let installPrompt = null;

window.addEventListener("beforeinstallprompt", function (event) {
  event.preventDefault();
  installPrompt = event;
});

// "Keep my gift on my phone"
installButton.addEventListener("click", function () {
  if (installPrompt) {
    installPrompt.prompt();   // the real install window
    installPrompt = null;
    return;
  }

  // no install window available: show the steps instead
  if (isApple) {
    installHelp.textContent =
      "1. Tap the Share button of your browser.\n" +
      "2. Choose “Add to Home Screen”, then “Add”.\n" +
      "3. Open the new icon once while you still have internet.";
  } else {
    installHelp.textContent =
      "1. Open the browser menu (⋮).\n" +
      "2. Choose “Install app” or “Add to Home screen”.\n" +
      "Inside WhatsApp or Instagram? Open this page in Chrome first.";
  }
  installHelp.hidden = false;
  installHelp.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

window.addEventListener("appinstalled", function () {
  installButton.hidden = true;
  installHelp.textContent = "Done! Look for “My Gift” on your home screen.";
  installHelp.hidden = false;
});

/* =====================================================
   START
   ===================================================== */

makeSnow();

if (isInstalled) {
  installButton.hidden = true;   // already on the phone
}

// The service worker (sw.js) saves all the files for offline use
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js");
  navigator.serviceWorker.ready.then(function () {
    offlineStatus.textContent = "Saved. It now works without internet.";
  });
}

// Returning user (or the installed app): go straight to the tree.
// New user: ask for the name.
if (userName) {
  startShow();
} else {
  showScreen("screen-name");
}

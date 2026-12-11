export let food = 0;
export let foodCapacity = 200;
export let workers = 0;
export let workerCapacity = 200;
export let seeds = 5;
export let leaves = 3;
export let twigs = 3;

let eggCost = 5;
let hatchTime = 5;
let eggHatchTimes = {
  egg1: 0,
  egg2: 0,
  egg3: 0,
};

let hoveredEgg = null;
let nest2Unlocked = false;
let nest3Unlocked = false;

let eggSlots = {
  egg1: false,
  egg2: false,
  egg3: false,
};

const foodCount = document.getElementById("foodCount");
const workerCount = document.getElementById("workerCount");
const seedCount = document.getElementById("seedCount");
const leafCount = document.getElementById("leafCount");
const twigCount = document.getElementById("twigCount");
const eggCostDisplay = document.getElementById("eggCost");
const eggMessage = document.getElementById("eggMessage");
const produceEggBtn = document.getElementById("produceEgg");
const nest2 = document.getElementById("nest2");
const nest3 = document.getElementById("nest3");
const eggTimer = document.getElementById("eggTimer");
const eggTimerText = document.getElementById("eggTimerText");
const hatchMessage = document.getElementById("hatchMessage");
const egg1 = document.getElementById("egg1");
const egg2 = document.getElementById("egg2");
const egg3 = document.getElementById("egg3");
const upgradeNest2Btn = document.getElementById("upgradeNest2");
const upgradeNest3Btn = document.getElementById("upgradeNest3");
const nest2Hover = document.querySelector(".nest2Hover");
const nest3Hover = document.querySelector(".nest3Hover");

window.nurseryUpgradesVisible = false;

nest2Hover.classList.add("hidden");
nest3Hover.classList.add("hidden");

upgradeNest2Btn.textContent = "Upgrade Nursery";
upgradeNest3Btn.textContent = "Upgrade Nursery";

const nest2Message = document.getElementById("nest2Message");
const nest3Message = document.getElementById("nest3Message");

export function spendSeeds(amount) {
  if (seeds < amount) {
    return false;
  }

  seeds -= amount;
  updateResources();

  return true;
}

export function addFood(amount) {
  food = Math.min(food + amount, foodCapacity);
  updateResources();
}

export function addSeeds(amount) {
  seeds += amount;
  updateResources();
}

export function spendLeaves(amount) {
  if (leaves < amount) {
    return false;
  }

  leaves -= amount;
  updateResources();

  return true;
}

export function addLeaves(amount) {
  leaves += amount;
  updateResources();
}

export function spendTwigs(amount) {
  if (twigs < amount) {
    return false;
  }

  twigs -= amount;
  updateResources();

  return true;
}

export function addTwigs(amount) {
  twigs += amount;
  updateResources();
}

export function spendFood(amount) {
  if (food < amount) {
    return false;
  }

  food -= amount;
  updateResources();

  return true;
}

export function canStoreFood(amount) {
  return food + amount <= foodCapacity;
}

export function hasWorkerSpace() {
  return workers < workerCapacity;
}

export function increaseFoodCapacity(amount) {
  foodCapacity += amount;
  updateResources();
}

export function increaseWorkerCapacity(amount) {
  workerCapacity += amount;
  updateResources();
}

export function spendWorkers(amount) {
  if (workers < amount) {
    return false;
  }

  workers -= amount;
  updateResources();

  return true;
}

export function addWorkers(amount) {
  workers = Math.min(workers + amount, workerCapacity);
  updateResources();
}

export function updateResources() {
  if (foodCount) {
    foodCount.textContent = food;
  }

  if (workerCount) {
    workerCount.textContent = workers;
  }

  if (seedCount) {
    seedCount.textContent = seeds;
  }

  if (leafCount) {
    leafCount.textContent = leaves;
  }

  if (twigCount) {
    twigCount.textContent = twigs;
  }

  if (document.getElementById("foodCapacity")) {
    document.getElementById("foodCapacity").textContent = foodCapacity;
  }

  if (document.getElementById("workerCapacity")) {
    document.getElementById("workerCapacity").textContent = workerCapacity;
  }

  if (eggCostDisplay) {
    eggCostDisplay.textContent = eggCost;
  }

  updateBtns();

  document.dispatchEvent(new Event("resourcesUpdated"));
}

function updateBtns() {
  produceEggBtn.disabled = false;

  upgradeNest2Btn.disabled = false;
  upgradeNest3Btn.disabled = false;
}

function getAvailableEgg() {
  if (!eggSlots.egg1) {
    return "egg1";
  }

  if (nest2Unlocked && !eggSlots.egg2) {
    return "egg2";
  }

  if (nest2Unlocked && nest3Unlocked && !eggSlots.egg3) {
    return "egg3";
  }

  return null;
}

let hoveredEggTarget = null;
let eggTimerInterval = null;

function showEggTimer(eggId, target) {
  if (!eggSlots[eggId]) {
    return;
  }

  hoveredEgg = eggId;
  hoveredEggTarget = target;

  eggTimer.style.display = "block";

  updateEggTimer();

  clearInterval(eggTimerInterval);

  eggTimerInterval = setInterval(function () {
    updateEggTimer();
  }, 1000);
}

function hideEggTimer(eggId) {
  if (hoveredEgg === eggId) {
    hoveredEgg = null;
    hoveredEggTarget = null;
    eggTimer.style.display = "none";

    clearInterval(eggTimerInterval);
  }
}

function updateEggTimer() {
  if (hoveredEgg === null || hoveredEggTarget === null) {
    return;
  }

  if (!eggSlots[hoveredEgg]) {
    hideEggTimer(hoveredEgg);
    return;
  }

  let timeLeft = eggHatchTimes[hoveredEgg] - Date.now();

  let secondsLeft = Math.max(0, Math.ceil(timeLeft / 1000));

  if (secondsLeft === 0 && !hasWorkerSpace()) {
    eggTimerText.textContent =
      "No worker space available. Egg will hatch when space is available.";
  } else {
    eggTimerText.textContent = "Hatches in: " + secondsLeft + " seconds";
  }

  let position = hoveredEggTarget.getBoundingClientRect();
  let popupLeft = position.left + position.width / 2;
  let popupTop = position.top - 10;

  popupLeft = Math.max(
    eggTimer.offsetWidth / 2 + 5,
    Math.min(popupLeft, window.innerWidth - eggTimer.offsetWidth / 2 - 5),
  );

  if (popupTop - eggTimer.offsetHeight < 5) {
    popupTop = position.bottom + eggTimer.offsetHeight + 10;
  }

  eggTimer.style.left = popupLeft + "px";
  eggTimer.style.top = popupTop + "px";

  eggTimer.style.transform = "translate(-50%, -100%)";
}

document.querySelectorAll(".eggArea").forEach(function (area) {
  let eggId = area.getAttribute("egg");

  area.addEventListener("mouseenter", function () {
    if (area.classList.contains("areaCovered")) {
      return;
    }

    showEggTimer(eggId, area);
  });

  area.addEventListener("mouseleave", function () {
    hideEggTimer(eggId);
  });
});

window.addEventListener("resize", updateEggTimer);
window.addEventListener("scroll", updateEggTimer);

let hatchMessageTimeout;

function showHatchMessage() {
  hatchMessage.style.display = "block";

  clearTimeout(hatchMessageTimeout);

  hatchMessageTimeout = setTimeout(function () {
    hatchMessage.style.display = "none";
  }, 2000);
}

function tryHatchEgg(eggId) {
  if (!eggSlots[eggId]) {
    return;
  }

  if (Date.now() < eggHatchTimes[eggId]) {
    return;
  }

  if (!hasWorkerSpace()) {
    return;
  }

  let eggImg = document.getElementById(eggId);

  eggImg.classList.add("hidden");

  eggHatchTimes[eggId] = 0;
  eggSlots[eggId] = false;

  addWorkers(1);

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "eggHatched",
      },
    }),
  );

  showHatchMessage();

  if (hoveredEgg === eggId) {
    updateEggTimer();
  }
}

document.addEventListener("resourcesUpdated", function () {
  tryHatchEgg("egg1");
  tryHatchEgg("egg2");
  tryHatchEgg("egg3");
});

produceEggBtn.addEventListener("click", function () {
  produceEggBtn.blur();

  let availableEgg = getAvailableEgg();

  if (availableEgg === null) {
    eggMessage.textContent = "All nests are full. Try again later.";
    return;
  }

  if (food < eggCost) {
    eggMessage.textContent = "Not enough food to lay an egg";
    return;
  }

  eggMessage.textContent = "";
  food -= eggCost;

  eggSlots[availableEgg] = true;

  let eggImg = document.getElementById(availableEgg);
  eggImg.classList.remove("hidden");

  let currentHatchTime = hatchTime;

  eggHatchTimes[availableEgg] = Date.now() + currentHatchTime * 1000;

  eggCost = Math.min(eggCost + 1, 15);

  hatchTime = Math.min(hatchTime + 1, 20);

  updateResources();

  eggMessage.textContent = "Egg laid";

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "eggProduced",
      },
    }),
  );

  setTimeout(function () {
    tryHatchEgg(availableEgg);
  }, currentHatchTime * 1000);
});

upgradeNest2Btn.addEventListener("click", function () {
  upgradeNest2Btn.blur();

  if (nest2Unlocked) {
    return;
  }

  if (twigs < 3) {
    nest2Message.textContent = "Not enough twigs! You need 3.";
    return;
  }

  if (workers < 3) {
    nest2Message.textContent = "Not enough workers! You need 3.";
    return;
  }

  spendTwigs(3);
  spendWorkers(3);

  nest2Message.textContent = "";

  nest2Unlocked = true;

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "nestUpgraded",
        nest: 2,
      },
    }),
  );

  nest2.classList.remove("hidden");

  nest2Hover.classList.add("hidden");

  if (window.thirdUpgradesAllowed) {
    nest3Hover.classList.remove("hidden");
  }

  updateResources();
});

upgradeNest3Btn.addEventListener("click", function () {
  upgradeNest3Btn.blur();

  if (!window.thirdUpgradesAllowed) {
    nest3Message.textContent = "This upgrade is available later!";
    return;
  }

  if (nest3Unlocked) {
    return;
  }

  if (twigs < 5) {
    nest3Message.textContent = "Not enough twigs! You need 5.";
    return;
  }

  if (workers < 5) {
    nest3Message.textContent = "Not enough workers! You need 5.";
    return;
  }

  spendTwigs(5);
  spendWorkers(5);

  nest3Message.textContent = "";

  nest3Unlocked = true;

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "nestUpgraded",
        nest: 3,
      },
    }),
  );

  nest3.classList.remove("hidden");

  nest3Hover.classList.add("hidden");

  updateResources();
});

nest2Hover.addEventListener("mouseleave", function () {
  nest2Hover.classList.remove("upgraded");
});

window.addEventListener("thirdUpgradesAvailable", function () {
  if (nest2Unlocked && !nest3Unlocked) {
    nest3Hover.classList.remove("hidden");
  }
});

window.addEventListener("nurseryUpgradesAvailable", function () {
  if (!nest2Unlocked) {
    nest2Hover.classList.remove("hidden");
  }
});

nest3Hover.classList.add("hidden");

export function isNest2Unlocked() {
  return nest2Unlocked;
}

export function isNest3Unlocked() {
  return nest3Unlocked;
}

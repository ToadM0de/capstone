import {
  food,
  seeds,
  workers,
  spendWorkers,
  spendFood,
  spendSeeds,
  addFood,
  addSeeds,
  addLeaves,
  addTwigs,
  addWorkers,
} from "./queen.js";

const forageOptions = {
  safe: {
    name: "Safe Foraging",
    chance: 85,
    workerCost: 5,
    time: 8,
  },

  balanced: {
    name: "Balanced Foraging",
    chance: 65,
    workerCost: 8,
    time: 15,
  },

  risky: {
    name: "Risky Foraging",
    chance: 40,
    workerCost: 12,
    time: 20,
  },
};

const forageEvents = {
  safe: {
    good: [
      {
        title: "Found a Small Berry",
        description: "Your workers brought a small berry and some leaves.",
        food: 8,
        seeds: 0,
        leaves: 1,
        twigs: 0,
      },
      {
        title: "Found Some Seeds",
        description: "Your workers brought back seeds and a small twig.",
        food: 0,
        seeds: 4,
        leaves: 0,
        twigs: 1,
      },
      {
        title: "Found a Some Food",
        description: "Your workers found food and a few useful supplies.",
        food: 12,
        seeds: 0,
        leaves: 1,
        twigs: 1,
      },
    ],

    bad: [
      {
        title: "Nothing Found",
        description: "Your workers returned safely but found no supplies.",
        food: 0,
        seeds: 0,
        leaves: 0,
        twigs: 0,
      },
      {
        title: "Empty Trail",
        description: "Your workers explored but couldn't find anything useful.",
        food: 0,
        seeds: 0,
        leaves: 0,
        twigs: 0,
      },
    ],
  },

  balanced: {
    good: [
      {
        title: "Berry Bush Discovered",
        description: "Your workers found berries, leaves, and small twigs.",
        food: 18,
        seeds: 0,
        leaves: 2,
        twigs: 1,
      },
      {
        title: "Seed Collection",
        description:
          "Your workers collected seeds and useful building materials.",
        food: 0,
        seeds: 8,
        leaves: 1,
        twigs: 2,
      },
      {
        title: "Abandoned Food Storage",
        description: "Your workers discovered food, seeds, and leaves.",
        food: 12,
        seeds: 5,
        leaves: 2,
        twigs: 2,
      },
    ],

    bad: [
      {
        title: "Unexpected Storm",
        description: "A storm forced your workers to return without supplies.",
        food: 0,
        seeds: 0,
        leaves: 0,
        twigs: 0,
      },
      {
        title: "Predator Encounter",
        description: "Your workers avoided a predator but found nothing.",
        food: 0,
        seeds: 0,
        leaves: 0,
        twigs: 0,
      },
      {
        title: "Damaged Supplies",
        description: "Your workers returned without anything useful.",
        food: 0,
        seeds: 0,
        leaves: 0,
        twigs: 0,
      },
    ],
  },

  risky: {
    good: [
      {
        title: "Massive Food Discovery",
        description:
          "Your workers discovered a large supply of food and leaves!",
        food: 30,
        seeds: 0,
        leaves: 4,
        twigs: 3,
      },
      {
        title: "Rare Seed Collection",
        description: "Your workers found many seeds and useful twigs!",
        food: 0,
        seeds: 15,
        leaves: 2,
        twigs: 5,
      },
      {
        title: "Abandoned Nest",
        description:
          "Your workers discovered an abandoned nest full of supplies!",
        food: 22,
        seeds: 10,
        leaves: 3,
        twigs: 4,
      },
      {
        title: "Hidden Food Storage",
        description:
          "Your workers found a hidden food chest and building materials!",
        food: 35,
        seeds: 0,
        leaves: 3,
        twigs: 2,
      },
    ],

    bad: [
      {
        title: "Large Predator Encounter",
        description:
          "Your workers escaped a predator but returned empty-handed.",
        food: 0,
        seeds: 0,
        leaves: 0,
        twigs: 0,
      },
      {
        title: "Severe Storm",
        description:
          "A severe storm forced your workers to abandon the search.",
        food: 0,
        seeds: 0,
        leaves: 0,
        twigs: 0,
      },
      {
        title: "Dangerous Journey",
        description: "Your workers returned safely but couldn't find supplies.",
        food: 0,
        seeds: 0,
        leaves: 0,
        twigs: 0,
      },
    ],
  },
};

const forageArea = document.getElementById("forageArea");
const forageStartPopup = document.getElementById("forageStartPopup");
const openForageBtn = document.getElementById("openForageBtn");
const forageModal = document.getElementById("forageModal");
const closeForageBtn = document.getElementById("closeForageBtn");
const startForagingBtn = document.getElementById("startForagingBtn");
const forageModalMessage = document.getElementById("forageModalMessage");
const forageTimer = document.getElementById("forageTimer");
const forageTimerText = document.getElementById("forageTimerText");
const forageFinishedPopup = document.getElementById("forageFinishedPopup");
const showForageResultsBtn = document.getElementById("showForageResultsBtn");
const forageResultModal = document.getElementById("forageResultModal");
const closeResultsBtn = document.getElementById("closeResultsBtn");
const forageResultTitle = document.getElementById("forageResultTitle");
const forageResultDescription = document.getElementById(
  "forageResultDescription",
);
const forageResultResources = document.getElementById("forageResultResources");

let selectedOption = null;
let foragingActive = false;
let foragingComplete = false;
let forageReadyAt = 0;
let forageInterval = null;
let isHoveringForage = false;
let lastForageResult = null;

openForageBtn.addEventListener("click", function () {
  openForageBtn.blur();

  if (foragingActive || foragingComplete) {
    return;
  }

  selectedOption = null;

  forageModalMessage.textContent = "";

  document.querySelectorAll(".forageOption").forEach(function (option) {
    option.classList.remove("selected");
  });

  startForagingBtn.disabled = true;

  forageModal.classList.add("open");

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "forageOpened",
      },
    }),
  );

  updateForageOptions();
});

closeForageBtn.addEventListener("click", function () {
  forageModal.classList.remove("open");
});

document.querySelectorAll(".selectForageBtn").forEach(function (button) {
  button.addEventListener("click", function () {
    selectedOption = button.getAttribute("data-option");

    if (selectedOption === "safe") {
      window.dispatchEvent(
        new CustomEvent("tutorialEvent", {
          detail: {
            action: "safeSelected",
          },
        }),
      );
    }

    document.querySelectorAll(".forageOption").forEach(function (option) {
      option.classList.remove("selected");
    });

    button.closest(".forageOption").classList.add("selected");

    forageModalMessage.textContent = "";

    updateForageOptions();
  });
});

function updateForageOptions() {
  document.querySelectorAll(".selectForageBtn").forEach(function (button) {
    let optionName = button.getAttribute("data-option");

    let option = forageOptions[optionName];

    let warning = document.getElementById(optionName + "WorkerWarning");

    if (workers < option.workerCost) {
      warning.textContent =
        "Not enough workers! You need " + option.workerCost + " workers.";
    } else {
      warning.textContent = "";
    }

    button.disabled = false;
  });

  if (selectedOption === null) {
    startForagingBtn.disabled = true;
    return;
  }

  let selected = forageOptions[selectedOption];

  if (workers < selected.workerCost) {
    startForagingBtn.disabled = true;

    forageModalMessage.textContent = "Not enough workers for this option!";
  } else {
    startForagingBtn.disabled = false;

    forageModalMessage.textContent = "";
  }
}

startForagingBtn.addEventListener("click", function () {
  startForagingBtn.blur();

  if (selectedOption === null) {
    return;
  }

  let option = forageOptions[selectedOption];

  if (!spendWorkers(option.workerCost)) {
    forageModalMessage.textContent = "Not enough workers!";

    updateForageOptions();

    return;
  }

  foragingActive = true;

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "forageStarted",
      },
    }),
  );

  foragingComplete = false;

  lastForageResult = null;

  forageReadyAt = Date.now() + option.time * 1000;

  forageModal.classList.remove("open");

  forageStartPopup.style.display = "none";

  clearInterval(forageInterval);

  forageInterval = setInterval(function () {
    updateForageTimer();
  }, 1000);

  updateForageTimer();
});

function updateForageTimer() {
  if (!foragingActive) {
    return;
  }

  let timeLeft = forageReadyAt - Date.now();

  let secondsLeft = Math.max(0, Math.ceil(timeLeft / 1000));

  if (secondsLeft <= 0) {
    finishForaging();

    return;
  }

  forageTimerText.textContent = "Foraging: " + secondsLeft + " seconds";

  if (isHoveringForage) {
    positionForagePopup(forageTimer, forageArea);
  }
}

function finishForaging() {
  clearInterval(forageInterval);

  foragingActive = false;
  foragingComplete = true;

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "forageFinished",
      },
    }),
  );

  const option = forageOptions[selectedOption];

  const goodEvent = Math.random() * 100 < option.chance;

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "forageOutcome",
        mode: selectedOption,
        good: goodEvent,
      },
    }),
  );

  const eventList = goodEvent
    ? forageEvents[selectedOption].good
    : forageEvents[selectedOption].bad;

  const randomIndex = Math.floor(Math.random() * eventList.length);
  const event = eventList[randomIndex];

  let foodChange = 0;
  let seedsChange = 0;
  let leavesChange = 0;
  let twigsChange = 0;
  let workersChange = 0;

  const workersBeforeReturn = workers;
  addWorkers(option.workerCost);
  workersChange = workers - workersBeforeReturn;

  if (goodEvent) {
    let oldFood = food;
    addFood(event.food || 0);
    foodChange = food - oldFood;

    let oldSeeds = seeds;
    addSeeds(event.seeds || 0);
    seedsChange = seeds - oldSeeds;

    let oldLeaves = leaves;
    addLeaves(event.leaves || 0);
    leavesChange = leaves - oldLeaves;

    let oldTwigs = twigs;
    addTwigs(event.twigs || 0);
    twigsChange = twigs - oldTwigs;

    let oldWorkers = workers;
    addWorkers(event.workers || 0);
    workersChange += workers - oldWorkers;
  }

  lastForageResult = {
    title: event.title,
    description: event.description,
    good: goodEvent,
    food: foodChange,
    seeds: seedsChange,
    leaves: leavesChange,
    twigs: twigsChange,
    workers: workersChange,
  };

  updateForageHover();
}

showForageResultsBtn.addEventListener("click", function () {
  if (!lastForageResult) {
    return;
  }

  let result = lastForageResult;

  forageResultTitle.textContent = result.title;

  forageResultDescription.textContent = result.description;

  let resourceMessages = [];

  if (result.food > 0) {
    resourceMessages.push("Food gained: " + result.food);
  } else if (result.food < 0) {
    resourceMessages.push("Food lost: " + Math.abs(result.food));
  }

  if (result.seeds > 0) {
    resourceMessages.push("Seeds gained: " + result.seeds);
  } else if (result.seeds < 0) {
    resourceMessages.push("Seeds lost: " + Math.abs(result.seeds));
  }

  if (result.leaves > 0) {
    resourceMessages.push("Leaves gained: " + result.leaves);
  }

  if (result.twigs > 0) {
    resourceMessages.push("Twigs gained: " + result.twigs);
  }

  if (result.workers > 0) {
    resourceMessages.push("Workers returned: " + result.workers);
  }

  forageResultResources.textContent = resourceMessages.join(" | ");

  forageFinishedPopup.style.display = "none";

  forageResultModal.classList.add("open");

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "forageResults",
      },
    }),
  );
});

closeResultsBtn.addEventListener("click", function () {
  forageResultModal.classList.remove("open");

  foragingComplete = false;

  lastForageResult = null;

  selectedOption = null;

  updateForageHover();
});

let foragePopupCloseTimeout = null;

function keepForagePopupOpen() {
  clearTimeout(foragePopupCloseTimeout);
}

function closeForagePopup() {
  clearTimeout(foragePopupCloseTimeout);

  foragePopupCloseTimeout = setTimeout(function () {
    if (
      !forageArea.matches(":hover") &&
      !forageFinishedPopup.matches(":hover")
    ) {
      isHoveringForage = false;

      forageTimer.style.display = "none";

      forageFinishedPopup.style.display = "none";
    }
  }, 300);
}

forageArea.addEventListener("mouseenter", function () {
  if (forageArea.classList.contains("areaCovered")) {
    return;
  }

  keepForagePopupOpen();

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "forageHovered",
      },
    }),
  );

  isHoveringForage = true;

  updateForageHover();
});

forageArea.addEventListener("mouseleave", function () {
  closeForagePopup();
});

forageFinishedPopup.addEventListener("mouseenter", function () {
  keepForagePopupOpen();
});

forageFinishedPopup.addEventListener("mouseleave", function () {
  closeForagePopup();
});

function updateForageHover() {
  if (!isHoveringForage) {
    return;
  }

  if (foragingActive) {
    forageStartPopup.style.display = "none";

    forageFinishedPopup.style.display = "none";

    forageTimer.style.display = "block";

    updateForageTimer();

    positionForagePopup(forageTimer, forageArea);
  } else if (foragingComplete) {
    forageStartPopup.style.display = "none";

    forageTimer.style.display = "none";

    forageFinishedPopup.style.display = "block";

    positionForagePopup(forageFinishedPopup, forageArea);
  } else {
    forageStartPopup.style.display = "";

    forageTimer.style.display = "none";

    forageFinishedPopup.style.display = "none";
  }
}

function positionForagePopup(popup, target) {
  const position = target.getBoundingClientRect();

  let popupLeft = position.left + position.width / 2;

  let popupTop = position.top - 10;

  popupLeft = Math.max(
    popup.offsetWidth / 2 + 5,
    Math.min(popupLeft, window.innerWidth - popup.offsetWidth / 2 - 5),
  );

  if (popupTop - popup.offsetHeight < 5) {
    popupTop = position.bottom + popup.offsetHeight + 10;
  }

  popup.style.left = popupLeft + "px";

  popup.style.top = popupTop + "px";

  popup.style.transform = "translate(-50%, -100%)";
}

document.addEventListener("resourcesUpdated", function () {
  updateForageOptions();
});

window.addEventListener("resize", function () {
  if (isHoveringForage) {
    updateForageHover();
  }
});

window.addEventListener("scroll", function () {
  if (isHoveringForage) {
    updateForageHover();
  }
});

updateForageOptions();

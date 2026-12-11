import { addSeeds, workers, spendWorkers } from "./queen.js";

const tutorialPopup = document.getElementById("tutorialPopup");
const tutorialTitle = document.getElementById("tutorialTitle");
const tutorialText = document.getElementById("tutorialText");
const tutorialContinue = document.getElementById("tutorialContinue");
const tutorialTasks = document.getElementById("tutorialTasks");
const tutorialEggCount = document.getElementById("tutorialEggCount");

const covers = {
  nursery: document.getElementById("nurseryCover"),
  farm: document.getElementById("farmCover"),
  bedroom: document.getElementById("bedCover"),
  storage: document.getElementById("foodCover"),
  forage: document.getElementById("forageCover"),
};

const hovers = {
  queen: document.querySelector(".queenHover"),
  plot1: document.querySelector('.plotArea[plot="plot1"]'),
  farmUpgrade: document.querySelector(".unlockPlotArea"),
  nest2: document.querySelector(".nest2Hover"),
  nest3: document.querySelector(".nest3Hover"),
  bed: document.querySelector(".bedHover"),
  storage: document.querySelector(".foodStorageHover"),
  forage: document.querySelector(".forageHover"),
};

const areaCosts = {
  forage: 3,
  bedroom: 5,
  storage: 7,
};

const unlockedAreas = {
  nursery: true,
  farm: true,
  forage: false,
  bedroom: false,
  storage: false,
};

let tutorialStage = "welcome";
let areaTutorialActive = false;
let currentAreaTutorial = null;

let seedButton = null;
let seedButtonTimer = null;
let seedButtonTimeout = null;

window.thirdUpgradesAllowed = false;
window.nurseryUpgradesVisible = false;
window.farmTutorialActive = false;
window.canOpenPlantPopup = false;

function showTutorial(
  title,
  message,
  instruction = "Click anywhere to continue",
) {
  tutorialTitle.textContent = title;
  tutorialText.textContent = message;
  tutorialContinue.textContent = instruction;

  tutorialPopup.classList.remove("hidden");
}

function hideTutorial() {
  tutorialPopup.classList.add("hidden");
}

function highlight(element) {
  if (element) {
    element.classList.add("tutorialHighlight");
  }
}

function removeHighlight(element) {
  if (element) {
    element.classList.remove("tutorialHighlight");
  }
}

function removeAllHighlights() {
  Object.values(hovers).forEach(function (element) {
    removeHighlight(element);
  });
}

function revealArea(area) {
  if (covers[area]) {
    covers[area].classList.add("hidden");
  }

  updateCoveredAreas();
}

function coverArea(area) {
  if (covers[area]) {
    covers[area].classList.remove("hidden");
  }

  updateCoveredAreas();
}

function updateCoveredAreas() {
  const areaConnections = [
    [".queenHover", "nursery"],
    [".nest2Hover", "nursery"],
    [".nest3Hover", "nursery"],
    [".eggArea", "nursery"],
    [".plotArea", "farm"],
    [".unlockPlotArea", "farm"],
    [".bedHover", "bedroom"],
    [".foodStorageHover", "storage"],
    [".forageHover", "forage"],
  ];

  areaConnections.forEach(function ([selector, area]) {
    document.querySelectorAll(selector).forEach(function (element) {
      if (covers[area] && !covers[area].classList.contains("hidden")) {
        element.classList.add("areaCovered");
      } else {
        element.classList.remove("areaCovered");
      }
    });
  });
}

function createCoverLabels() {
  const coverContainer = document.querySelector(".covers");

  if (!coverContainer) {
    return;
  }

  const labels = [
    {
      area: "forage",
      title: "Forage",
      position: "forageLabel",
    },
    {
      area: "bedroom",
      title: "Bedroom",
      position: "bedroomLabel",
    },
    {
      area: "storage",
      title: "Food Storage",
      position: "storageLabel",
    },
  ];

  labels.forEach(function (item) {
    const label = document.createElement("div");

    label.classList.add("coverUnlockLabel", item.position);
    label.dataset.area = item.area;

    label.innerHTML = `
      <strong>${item.title}</strong>

      <span>
        ${areaCosts[item.area]} Workers Needed
      </span>

      <span class="coverUnlockMessage">
        Click to unlock
      </span>
    `;

    coverContainer.appendChild(label);

    label.addEventListener("click", function (event) {
      event.stopPropagation();
      unlockArea(item.area);
    });
  });

  updateCoverLabels();
}

function updateCoverLabels() {
  document.querySelectorAll(".coverUnlockLabel").forEach(function (label) {
    const area = label.dataset.area;
    const cost = areaCosts[area];

    const message = label.querySelector(".coverUnlockMessage");

    if (unlockedAreas[area]) {
      label.classList.add("hidden");
      return;
    }

    label.classList.remove("hidden");

    if (workers >= cost) {
      message.textContent = "Click to unlock";
    } else {
      message.textContent = `${cost - workers} more workers needed`;
    }
  });
}

function unlockArea(area) {
  if (unlockedAreas[area]) {
    return;
  }

  if (areaTutorialActive) {
    return;
  }

  const cost = areaCosts[area];

  if (workers < cost) {
    const label = document.querySelector(
      `.coverUnlockLabel[data-area="${area}"]`,
    );

    const message = label.querySelector(".coverUnlockMessage");

    message.textContent = `Not enough workers! Need ${cost}.`;

    return;
  }

  if (!spendWorkers(cost)) {
    return;
  }

  unlockedAreas[area] = true;

  revealArea(area);
  updateCoverLabels();

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "areaUnlocked",
        area: area,
      },
    }),
  );

  startAreaTutorial(area);
}

function startAreaTutorial(area) {
  areaTutorialActive = true;
  currentAreaTutorial = area;

  removeAllHighlights();

  if (area === "forage") {
    showTutorial(
      "Foraging Unlocked!",
      "Your workers can now explore outside the nest to collect food, seeds, leaves, and twigs. Hover over the Forage area and click Start Foraging to send your workers outside of the nest.",
    );

    highlight(hovers.forage);
  } else if (area === "bedroom") {
    showTutorial(
      "Bedroom Unlocked!",
      "Your bedroom determines how many workers your colony can hold. You can upgrade it using workers, leaves, and twigs. Hover over the bedroom upgrade area to see its costs and upgrade options.",
    );

    highlight(hovers.bed);
  } else if (area === "storage") {
    showTutorial(
      "Food Storage Unlocked!",
      "Your food storage determines how much food your colony can hold. You can upgrade it using workers and leaves. Hover over the food storage upgrade area to see its costs and upgrade options.",
    );

    highlight(hovers.storage);
  }
}

function finishAreaTutorial() {
  areaTutorialActive = false;
  currentAreaTutorial = null;

  removeAllHighlights();
  hideTutorial();
}

function removeSeedButton() {
  clearTimeout(seedButtonTimeout);

  if (seedButton) {
    seedButton.remove();
    seedButton = null;
  }
}

function showSeedButton() {
  if (seedButton) {
    return;
  }

  const currentButton = document.createElement("button");

  currentButton.type = "button";
  currentButton.textContent = "Seed";
  currentButton.classList.add("floatingSeedButton");

  const maxLeft = Math.max(10, window.innerWidth - 170);
  const maxTop = Math.max(10, window.innerHeight - 65);

  currentButton.style.left = Math.floor(Math.random() * maxLeft) + "px";
  currentButton.style.top = Math.floor(Math.random() * maxTop) + "px";

  document.body.appendChild(currentButton);

  seedButton = currentButton;

  seedButtonTimeout = setTimeout(function () {
    if (seedButton === currentButton) {
      removeSeedButton();
      scheduleSeedButton();
    }
  }, 5000);

  currentButton.addEventListener("click", function () {
    if (seedButton !== currentButton) {
      return;
    }

    removeSeedButton();
    addSeeds(1);
    scheduleSeedButton();
  });
}

function scheduleSeedButton() {
  clearTimeout(seedButtonTimer);

  if (seedButton) {
    return;
  }

  seedButtonTimer = setTimeout(function () {
    showSeedButton();
  }, 8000);
}

function startTutorial() {
  revealArea("nursery");
  revealArea("farm");

  coverArea("forage");
  coverArea("bedroom");
  coverArea("storage");

  updateCoveredAreas();
  updateCoverLabels();

  window.canOpenPlantPopup = false;

  window.nurseryUpgradesVisible = false;
  window.thirdUpgradesAllowed = false;

  showTutorial(
    "Welcome to Ant Colony!",
    "Welcome! You will be learning a few of the basic steps in building your colony! A few resources have been put into your inventory to help you get started.",
  );

  tutorialStage = "welcome";
}

document.addEventListener("click", function () {
  if (tutorialPopup.classList.contains("hidden")) {
    return;
  }

  if (areaTutorialActive) {
    finishAreaTutorial();
    return;
  }

  if (tutorialStage === "welcome") {
    tutorialStage = "seedIntro";

    scheduleSeedButton();

    showTutorial(
      "Collect Seeds!",
      "Sometimes, your ants will find seeds hidden in the ground. These will pop up on the screen when found. Click on the seeds to pick them up.",
    );
  } else if (tutorialStage === "seedIntro") {
    tutorialStage = "plantFirstCrop";

    window.canOpenPlantPopup = true;

    removeAllHighlights();
    highlight(hovers.plot1);

    showTutorial(
      "Plant Your First Crop!",
      "Your farm is already unlocked! Hover over Plot 1 and choose Grass to plant your first crop. Remember, you can also collect extra seeds from the floating seed buttons around your screen.",
      "Plant a crop to continue",
    );
  } else if (tutorialStage === "upgradeNurseryIntro") {
    tutorialStage = "farmUpgradeIntro";

    removeAllHighlights();

    highlight(hovers.farmUpgrade);

    showTutorial(
      "Upgrade Your Farm!",
      "You can have more space to grow plants by upgrading your farm. With every upgrade, new crops will be unlocked. Hover over the plot 2 upgrade area to show the upgrade options.",
    );
  } else if (tutorialStage === "farmUpgradeIntro") {
    tutorialStage = "areaUnlockIntro";

    removeAllHighlights();

    showTutorial(
      "Unlock New Areas!",
      "As your colony grows, you can unlock new areas using workers. Food Storage costs 7 workers, Bedroom costs 5 workers, and Forage costs 3 workers. Click the labels on the covered areas when you have enough workers to unlock them.",
    );

    updateCoverLabels();
  } else if (tutorialStage === "areaUnlockIntro") {
    tutorialStage = "finished";

    removeAllHighlights();
    hideTutorial();

    window.thirdUpgradesAllowed = true;

    window.dispatchEvent(new Event("thirdUpgradesAvailable"));
  }
});

window.addEventListener("tutorialEvent", function (event) {
  const detail = event.detail;

  if (!detail) {
    return;
  }

  const action = detail.action;

  if (action === "cropPlanted" && tutorialStage === "plantFirstCrop") {
    tutorialStage = "waitForCrop";

    removeAllHighlights();

    showTutorial(
      "Your Crop Is Growing!",
      "Your crop needs time to grow. Hover over the plot to see how much time is left.",
      "Wait for your crop to grow",
    );
  }

  // Crop finished growing
  else if (action === "cropGrown" && tutorialStage === "waitForCrop") {
    tutorialStage = "harvestFirstCrop";

    showTutorial(
      "Harvest Your Crop!",
      "Your crop is ready to harvest! Hover over the grown crop and click Harvest to collect your food and other resources.",
      "Harvest your crop to continue",
    );
  } else if (
    action === "cropHarvested" &&
    tutorialStage === "harvestFirstCrop"
  ) {
    tutorialStage = "produceFirstEgg";

    removeAllHighlights();

    highlight(hovers.queen);

    showTutorial(
      "Feed the Queen!",
      "Great job! You collected food for your colony. Your queen needs food to lay eggs. Hover over the queen and click Produce Egg to lay your first egg.",
      "Produce an egg to continue",
    );
  } else if (action === "eggProduced" && tutorialStage === "produceFirstEgg") {
    tutorialStage = "waitingForEgg";

    removeAllHighlights();

    showTutorial(
      "Your First Egg!",
      "The queen has laid an egg! Eggs need time to hatch before they become workers. Hover over the egg to see how much time is left. Once it is done, a new worker will join your colony!",
      "Wait for your egg to hatch",
    );
  } else if (action === "eggHatched" && tutorialStage === "waitingForEgg") {
    tutorialStage = "upgradeNurseryIntro";

    removeAllHighlights();

    window.nurseryUpgradesVisible = true;

    window.dispatchEvent(new Event("nurseryUpgradesAvailable"));

    highlight(hovers.nest2);

    showTutorial(
      "Upgrade Your Nursery!",
      "Your colony is growing! You can upgrade your nursery using workers and twigs. Upgrading your nursery unlocks new nests so your queen can lay more eggs. Hover over the Nest 2 upgrade area to see wupgrade options.",
    );
  }
});

if (tutorialTasks) {
  tutorialTasks.classList.add("hidden");
}

if (tutorialEggCount) {
  tutorialEggCount.classList.add("hidden");
}

window.dispatchEvent(new Event("tutorialReady"));

createCoverLabels();

startTutorial();

document.addEventListener("resourcesUpdated", function () {
  updateCoverLabels();
});

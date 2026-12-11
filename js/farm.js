import {
  workers,
  seeds,
  spendSeeds,
  addFood,
  addSeeds,
  addLeaves,
  addTwigs,
  spendWorkers,
  updateResources,
  canStoreFood,
} from "./queen.js";

let unlockedPlots = 1;
let plotUpgradeCost = 5;
let plots = {
  1: null,
  2: null,
  3: null,
  4: null,
};

const crops = {
  grass: {
    name: "Grass",
    cost: 5,
    growTime: 5,
    food: 10,
    seeds: 2,
    leaves: 0,
    twigs: 0,
    plotRequired: 1,
  },

  shrub: {
    name: "shrub",
    cost: 8,
    growTime: 10,
    food: 20,
    seeds: 8,
    leaves: 2,
    twigs: 2,
    plotRequired: 1,
  },

  clover: {
    name: "Clover",
    cost: 12,
    growTime: 15,
    food: 30,
    plotRequired: 2,
    seeds: 3,
    leaves: 1,
    twigs: 0,
  },

  flower: {
    name: "Flower",
    cost: 16,
    growTime: 20,
    food: 40,
    plotRequired: 2,
    seeds: 3,
    leaves: 2,
    twigs: 0,
  },

  sappling: {
    name: "Sappling",
    cost: 20,
    growTime: 30,
    food: 55,
    plotRequired: 3,
    seeds: 4,
    leaves: 0,
    twigs: 2,
  },

  berries: {
    name: "Berries",
    cost: 25,
    growTime: 40,
    food: 70,
    plotRequired: 4,
    seeds: 5,
    leaves: 1,
    twigs: 3,
  },
};

const plotAreas = document.querySelectorAll(".plotArea");
const plot2 = document.getElementById("plot2");
const plot3 = document.getElementById("plot3");
const plot4 = document.getElementById("plot4");
const crop1 = document.getElementById("crop1");
const crop2 = document.getElementById("crop2");
const crop3 = document.getElementById("crop3");
const crop4 = document.getElementById("crop4");
const unlockPlotArea = document.querySelector(".unlockPlotArea");
const unlockPlotPopup = unlockPlotArea.querySelector(".popup");
const unlockPlotBtn = document.getElementById("unlockPlotBtn");
unlockPlotBtn.textContent = "Upgrade Farm";
const plotWorkerCost = document.getElementById("plotWorkerCost");
const plotUpgradeTitle = document.getElementById("plotUpgradeTitle");
const plotMessage = document.getElementById("plotMessage");
const farmTimer = document.getElementById("farmTimer");
const farmTimerText = document.getElementById("farmTimerText");
const cropPopup = document.createElement("div");

window.canOpenPlantPopup = false;

cropPopup.classList.add("popup", "farmPopup");

document.body.appendChild(cropPopup);

let popupCloseTimeout = null;

function keepCropPopupOpen() {
  clearTimeout(popupCloseTimeout);
}

function closeCropPopup() {
  clearTimeout(popupCloseTimeout);

  popupCloseTimeout = setTimeout(function () {
    if (!cropPopup.matches(":hover")) {
      cropPopup.style.display = "none";
    }
  }, 300);
}

function getAvailableCrops() {
  return Object.entries(crops).filter(function ([key, crop]) {
    return crop.plotRequired <= unlockedPlots;
  });
}

function showPlantPopup(plotNumber, target) {
  if (!window.canOpenPlantPopup) {
    return;
  }
  if (plots[plotNumber] !== null) {
    return;
  }

  cropPopup.innerHTML = `
    <h3>Plant a Crop</h3>
    <div class="cropOptions"></div>
  `;

  const cropOptions = cropPopup.querySelector(".cropOptions");
  const availableCrops = getAvailableCrops();

  availableCrops.forEach(function ([cropId, crop]) {
    const option = document.createElement("div");

    option.classList.add("cropOption");

    option.innerHTML = `
      <p>${crop.name}</p>
      <p>Seed cost: ${crop.cost}</p>
      <p>Grow time: ${crop.growTime} seconds</p>
      <button type="button">Plant</button>
    `;

    const button = option.querySelector("button");
    const tutorialLimitReached =
      window.farmTutorialActive && !window.canPlantTutorialCrop(cropId);
    const resourceMessage = document.createElement("p");
    resourceMessage.classList.add("cropResourceMessage");
    option.appendChild(resourceMessage);

    button.disabled = tutorialLimitReached;
    button.addEventListener("click", function () {
      plantCrop(plotNumber, cropId, resourceMessage);
    });

    cropOptions.appendChild(option);
  });

  positionPopup(cropPopup, target);
  cropPopup.style.display = "block";
}

function plantCrop(plotNumber, cropId, resourceMessage) {
  const crop = crops[cropId];

  if (window.farmTutorialActive && !window.canPlantTutorialCrop(cropId)) {
    return;
  }

  if (!spendSeeds(crop.cost)) {
    resourceMessage.textContent =
      "Not enough seeds! You need " + crop.cost + " seeds to plant this crop.";

    return;
  }

  resourceMessage.textContent = "";

  plots[plotNumber] = {
    cropId: cropId,
    plantedAt: Date.now(),
    readyAt: Date.now() + crop.growTime * 1000,
    grown: false,
  };

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "cropPlanted",
        crop: cropId,
      },
    }),
  );

  const cropImg = document.getElementById("crop" + plotNumber);
  cropImg.classList.add("hidden");

  cropPopup.style.display = "none";

  const currentCrop = plots[plotNumber];

  setTimeout(function () {
    if (plots[plotNumber] !== currentCrop) {
      return;
    }

    currentCrop.grown = true;

    showGrownCrop(plotNumber);
    hideFarmTimer(plotNumber);

    window.dispatchEvent(
      new CustomEvent("tutorialEvent", {
        detail: {
          action: "cropGrown",
          crop: cropId,
        },
      }),
    );

    clearTimeout(popupCloseTimeout);
    cropPopup.style.display = "none";
  }, crop.growTime * 1000);
}

function showGrownCrop(plotNumber) {
  const cropImg = document.getElementById(`crop${plotNumber}`);

  if (cropImg) {
    cropImg.classList.remove("hidden");
  }
}

function showHarvestPopup(plotNumber, target) {
  const currentCrop = plots[plotNumber];

  if (!currentCrop || !currentCrop.grown) {
    return;
  }

  const crop = crops[currentCrop.cropId];

  cropPopup.innerHTML = `
  <h3>${crop.name}</h3>

  <p>Food gained: ${crop.food}</p>
  <p>Seeds gained: ${crop.seeds || 0}</p>
  <p>Leaves gained: ${crop.leaves || 0}</p>
  <p>Twigs gained: ${crop.twigs || 0}</p>

  <p id="harvestMessage"></p>

  <button type="button" id="harvestCropBtn">
    Harvest
  </button>
`;

  const harvestBtn = cropPopup.querySelector("#harvestCropBtn");

  harvestBtn.addEventListener("click", function () {
    harvestCrop(plotNumber);
  });

  positionPopup(cropPopup, target);

  cropPopup.style.display = "block";
}

function harvestCrop(plotNumber) {
  const currentCrop = plots[plotNumber];

  if (!currentCrop || !currentCrop.grown) {
    return;
  }

  const crop = crops[currentCrop.cropId];

  if (!canStoreFood(crop.food)) {
    const harvestMessage = cropPopup.querySelector("#harvestMessage");

    harvestMessage.textContent =
      "Not enough food space! Upgrade your food storage or use some food first.";

    return;
  }

  addFood(crop.food);
  addSeeds(crop.seeds || 0);
  addLeaves(crop.leaves || 0);
  addTwigs(crop.twigs || 0);

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "cropHarvested",
        crop: currentCrop.cropId,
      },
    }),
  );

  const cropElement = document.getElementById("crop" + plotNumber);

  cropElement.classList.add("hidden");

  plots[plotNumber] = null;

  cropPopup.style.display = "none";
}

function positionPopup(popup, target) {
  const position = target.getBoundingClientRect();

  popup.style.display = "block";
  popup.style.visibility = "visible";
  popup.style.opacity = "1";
  popup.style.pointerEvents = "auto";

  let popupLeft = position.left + position.width / 2;
  let popupTop = position.top;

  popupLeft = Math.max(
    popup.offsetWidth / 2 + 5,
    Math.min(popupLeft, window.innerWidth - popup.offsetWidth / 2 - 5),
  );

  if (popupTop - popup.offsetHeight < 5) {
    popupTop = position.bottom + 5;
    popup.style.transform = "translate(-50%, 0)";
  } else {
    popup.style.transform = "translate(-50%, -100%)";
  }

  popup.style.left = popupLeft + "px";
  popup.style.top = popupTop + "px";
}

cropPopup.addEventListener("mouseenter", function () {
  keepCropPopupOpen();
});

cropPopup.addEventListener("mouseleave", function () {
  closeCropPopup();
});

plotAreas.forEach(function (area) {
  const plotId = area.getAttribute("plot");

  const plotNumber = Number(plotId.replace("plot", ""));

  area.addEventListener("mouseenter", function () {
    if (area.classList.contains("areaCovered")) {
      return;
    }

    if (plotNumber > unlockedPlots) {
      return;
    }

    keepCropPopupOpen();

    if (plots[plotNumber] === null) {
      showPlantPopup(plotNumber, area);
    } else if (plots[plotNumber].grown) {
      showHarvestPopup(plotNumber, area);
    } else {
      showFarmTimer(plotNumber, area);
    }
  });

  area.addEventListener("mouseleave", function () {
    hideFarmTimer(plotNumber);

    closeCropPopup();
  });
});

let hoveredGrowingPlot = null;
let farmTimerInterval = null;

function showFarmTimer(plotNumber, target) {
  const currentCrop = plots[plotNumber];

  if (!currentCrop || currentCrop.grown) {
    return;
  }

  hoveredGrowingPlot = plotNumber;

  farmTimer.style.display = "block";

  updateFarmTimer(target);

  clearInterval(farmTimerInterval);

  farmTimerInterval = setInterval(function () {
    updateFarmTimer(target);
  }, 1000);
}

function hideFarmTimer(plotNumber) {
  if (hoveredGrowingPlot === plotNumber) {
    hoveredGrowingPlot = null;

    farmTimer.style.display = "none";

    clearInterval(farmTimerInterval);
  }
}

function updateFarmTimer(target) {
  if (hoveredGrowingPlot === null) {
    return;
  }

  const currentCrop = plots[hoveredGrowingPlot];

  if (!currentCrop || currentCrop.grown) {
    hideFarmTimer(hoveredGrowingPlot);
    return;
  }

  const timeLeft = currentCrop.readyAt - Date.now();
  const secondsLeft = Math.max(0, Math.ceil(timeLeft / 1000));

  farmTimerText.textContent = "Growing: " + secondsLeft + " seconds";

  positionPopup(farmTimer, target);
}

function updatePlotUpgrade() {
  plotUpgradeTitle.textContent = "Unlock Plot " + (unlockedPlots + 1);

  plotWorkerCost.textContent = plotUpgradeCost;

  unlockPlotBtn.disabled = false;

  if (!window.nurseryUpgradesVisible) {
    unlockPlotArea.classList.add("hidden");
  } else if (unlockedPlots >= 4) {
    unlockPlotArea.classList.add("hidden");
  } else if (unlockedPlots === 2 && !window.thirdUpgradesAllowed) {
    unlockPlotArea.classList.add("hidden");
  } else {
    unlockPlotArea.classList.remove("hidden");
  }
}

window.addEventListener("farmTasksAvailable", function () {
  updatePlotUpgrade();
});

window.addEventListener("thirdUpgradesAvailable", function () {
  updatePlotUpgrade();
});

document.addEventListener("resourcesUpdated", function () {
  updatePlotUpgrade();
});

window.addEventListener("nurseryUpgradesAvailable", function () {
  updatePlotUpgrade();
});

unlockPlotBtn.addEventListener("click", function () {
  unlockPlotBtn.blur();

  if (unlockedPlots >= 4) {
    return;
  }

  if (unlockedPlots >= 2 && !window.thirdUpgradesAllowed) {
    plotMessage.textContent = "";
    return;
  }

  if (!spendWorkers(plotUpgradeCost)) {
    plotMessage.textContent = "Not enough workers!";
    return;
  }

  plotMessage.textContent = "";

  unlockedPlots++;

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "plotUnlocked",
        plot: unlockedPlots,
      },
    }),
  );

  if (unlockedPlots === 2) {
    plot2.classList.remove("hidden");
  } else if (unlockedPlots === 3) {
    plot3.classList.remove("hidden");
  } else if (unlockedPlots === 4) {
    plot4.classList.remove("hidden");
  }

  const newPlot = document.querySelector(
    `.plotArea[plot="plot${unlockedPlots}"]`,
  );

  if (newPlot) {
    newPlot.classList.remove("locked");
  }

  const plotUpgradeCosts = [5, 8, 12];

  plotUpgradeCost = plotUpgradeCosts[unlockedPlots - 1] || 12;

  updatePlotUpgrade();
});

plotAreas.forEach(function (area) {
  const plotId = area.getAttribute("plot");
  const plotNumber = Number(plotId.replace("plot", ""));

  if (plotNumber > unlockedPlots) {
    area.classList.add("locked");
  }
});

export function getUnlockedPlots() {
  return unlockedPlots;
}

updatePlotUpgrade();
updateResources();

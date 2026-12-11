import {
  food,
  foodCapacity,
  leaves,
  workers,
  spendWorkers,
  spendLeaves,
  increaseFoodCapacity,
} from "./queen.js";

let storageLeafCost = 3;
let storageWorkerCost = 3;
let storageIncrease = 50;
let storageUpgradeLevel = 0;

const food1 = document.getElementById("food1");
const food2 = document.getElementById("food2");
const food3 = document.getElementById("food3");
const foodStorageHover = document.querySelector(".foodStorageHover");
const foodStoragePopup = foodStorageHover.querySelector(".popup");
const upgradeFoodStorageBtn = document.getElementById("upgradeFoodStorage");
const storageFoodCount = document.getElementById("storageFoodCount");
const storageFoodCapacity = document.getElementById("foodCapacity");
const storageWorkerCostDisplay = document.getElementById("storageWorkerCost");
const storageLeafCostDisplay = document.getElementById("storageLeafCost");
const foodStorageTitle = document.getElementById("foodStorageTitle");
const storageMessage = document.getElementById("storageMessage");

function updateFoodStorageImages() {
  const foodPercentage = (food / foodCapacity) * 100;

  if (foodPercentage >= 30) {
    food1.classList.remove("hidden");
  } else {
    food1.classList.add("hidden");
  }

  if (foodPercentage >= 60) {
    food2.classList.remove("hidden");
  } else {
    food2.classList.add("hidden");
  }

  if (foodPercentage >= 90) {
    food3.classList.remove("hidden");
  } else {
    food3.classList.add("hidden");
  }
}

function updateFoodStorage() {
  storageFoodCapacity.textContent = foodCapacity;
  storageWorkerCostDisplay.textContent = storageWorkerCost;
  storageLeafCostDisplay.textContent = storageLeafCost;

  foodStorageTitle.textContent = "Upgrade Food Storage";

  updateFoodStorageImages();
}

upgradeFoodStorageBtn.addEventListener("click", function () {
  upgradeFoodStorageBtn.blur();

  if (leaves < storageLeafCost) {
    storageMessage.textContent =
      "Not enough leaves! You need " + storageLeafCost + ".";
    return;
  }

  if (workers < storageWorkerCost) {
    storageMessage.textContent =
      "Not enough workers! You need " + storageWorkerCost + ".";
    return;
  }

  spendLeaves(storageLeafCost);
  spendWorkers(storageWorkerCost);

  storageMessage.textContent = "";

  increaseFoodCapacity(storageIncrease);
  storageUpgradeLevel++;

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "storageUpgraded",
        level: storageUpgradeLevel,
      },
    }),
  );

  storageLeafCost = 5;
  storageWorkerCost = 5;
  storageIncrease += 25;

  storageMessage.textContent = "Food storage upgraded!";

  updateFoodStorage();

  foodStorageHover.classList.add("upgraded");
});

foodStorageHover.addEventListener("mouseleave", function () {
  foodStorageHover.classList.remove("upgraded");
});

document.addEventListener("resourcesUpdated", function () {
  updateFoodStorage();
});

export function getStorageUpgradeLevel() {
  return storageUpgradeLevel;
}

updateFoodStorage();

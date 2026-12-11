import {
  workers,
  leaves,
  twigs,
  workerCapacity,
  spendWorkers,
  spendLeaves,
  spendTwigs,
  increaseWorkerCapacity,
} from "./queen.js";

let bedUpgradeLevel = 0;
let bedWorkerCost = 3;
let bedLeafCost = 2;
let bedTwigCost = 2;
let bedCapacityIncrease = 10;

const bed2 = document.getElementById("bed2");
const bed3 = document.getElementById("bed3");
const bedHover = document.querySelector(".bedHover");
const upgradeBedBtn = document.getElementById("upgradeBedBtn");
const bedTitle = document.getElementById("bedTitle");
const bedWorkerCapacity = document.getElementById("workerCapacity");
const bedWorkerCostDisplay = document.getElementById("bedWorkerCost");
const bedMessage = document.getElementById("bedMessage");
const bedLeafCostDisplay = document.getElementById("bedLeafCost");
const bedTwigCostDisplay = document.getElementById("bedTwigCost");

function updateBedroom() {
  bedWorkerCapacity.textContent = workerCapacity;
  bedWorkerCostDisplay.textContent = bedWorkerCost;

  if (bedLeafCostDisplay) {
    bedLeafCostDisplay.textContent = bedLeafCost;
  }

  if (bedTwigCostDisplay) {
    bedTwigCostDisplay.textContent = bedTwigCost;
  }
}

upgradeBedBtn.addEventListener("click", function () {
  upgradeBedBtn.blur();

  if (bedUpgradeLevel >= 2) {
    return;
  }

  if (leaves < bedLeafCost) {
    bedMessage.textContent = "Not enough leaves! You need " + bedLeafCost + ".";
    return;
  }

  if (twigs < bedTwigCost) {
    bedMessage.textContent = "Not enough twigs! You need " + bedTwigCost + ".";
    return;
  }

  if (workers < bedWorkerCost) {
    bedMessage.textContent =
      "Not enough workers! You need " + bedWorkerCost + ".";
    return;
  }

  spendLeaves(bedLeafCost);
  spendTwigs(bedTwigCost);
  spendWorkers(bedWorkerCost);

  bedMessage.textContent = "";
  bedUpgradeLevel++;

  window.dispatchEvent(
    new CustomEvent("tutorialEvent", {
      detail: {
        action: "bedroomUpgraded",
        level: bedUpgradeLevel,
      },
    }),
  );

  if (bedUpgradeLevel === 1) {
    bed2.classList.remove("hidden");
  } else if (bedUpgradeLevel === 2) {
    bed3.classList.remove("hidden");
  }

  increaseWorkerCapacity(bedCapacityIncrease);

  if (bedUpgradeLevel === 1) {
    bedLeafCost = 4;
    bedTwigCost = 4;
    bedWorkerCost = 5;
  }

  bedMessage.textContent = "Bedroom upgraded!";

  updateBedroom();
});

bedHover.addEventListener("mouseleave", function () {
  bedHover.classList.remove("upgraded");
});

document.addEventListener("resourcesUpdated", updateBedroom);

export function getBedUpgradeLevel() {
  return bedUpgradeLevel;
}

updateBedroom();

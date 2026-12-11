const progress = {
  nests: [],
  plots: [],
  bedrooms: [],
  storage: [],
  crops: [],
  forage: {
    safe: { good: false, bad: false },
    balanced: { good: false, bad: false },
    risky: { good: false, bad: false },
  },
};

const journalEntries = [
  {
    id: "nests",
    title: "The Growing Nursery",
    requirement: "Upgrade both nests.",
    image: "../assets/antEggs.jpg",
    fact: "Ant queens can lay thousands of eggs during their lifetime. A healthy nursery helps a colony grow and replace older workers.",
  },
  {
    id: "plots",
    title: "The Expanding Farm",
    requirement: "Unlock all four farm plots.",
    image: "../assets/leafCutter.jpg",
    fact: "Ants are great farmers! Leafcutter ants collect pieces of leaves to grow fungus, which becomes their food.",
  },
  {
    id: "bedrooms",
    title: "A Place to Rest",
    requirement: "Complete all bedroom upgrades.",
    image: "../assets/antRoom.jpg",
    fact: "Ant colonies have different chambers for different activities. Some areas are used for resting, while others are used to care for young ants.",
  },
  {
    id: "storage",
    title: "The Food Pantry",
    requirement: "Complete all food storage upgrades.",
    image: "../assets/antShareFood.jpg",
    fact: "Ants store food inside their nests and can share food with other ants through a process called trophallaxis.",
  },
  {
    id: "crops",
    title: "The Complete Harvest",
    requirement: "Grow every type of crop at least once.",
    image: "../assets/aphid.jpg",
    fact: "Some ants keep aphids as livestock! They collect the sweet honeydew off of the aphids for food",
  },
  {
    id: "safeGood",
    title: "A Safe Discovery",
    requirement: "Experience every good Safe Foraging event category.",
    image: "../assets/line.jpg",
    fact: "Ants use chemical signals called pheromones to help other ants find food and follow successful trails.",
  },
  {
    id: "safeBad",
    title: "A Safe Setback",
    requirement: "Experience every bad Safe Foraging event category.",
    image: "../assets/rain.jpg",
    fact: "Ants face many challenges outside the nest, including predators, weather, and competition for food.",
  },
  {
    id: "balancedGood",
    title: "A Balanced Discovery",
    requirement: "Experience every good Balanced Foraging event category.",
    image: "../assets/carry.jpg",
    fact: "Ants work together to find resources. When one ant discovers food, it can help guide other workers to the same location.",
  },
  {
    id: "balancedBad",
    title: "A Balanced Setback",
    requirement: "Experience every bad Balanced Foraging event category.",
    image: "../assets/bridge.jpg",
    fact: "Ant colonies rely on cooperation. When resources become scarce, workers must adapt to keep the colony functioning.",
  },
  {
    id: "riskyGood",
    title: "A Risky Discovery",
    requirement: "Experience every good Risky Foraging event category.",
    image: "../assets/food.jpg",
    fact: "Some ant species travel long distances to find food. Their teamwork helps them transport resources much larger than themselves.",
  },
  {
    id: "riskyBad",
    title: "A Risky Setback",
    requirement: "Experience every bad Risky Foraging event category.",
    image: "../assets/head.jpg",
    fact: "Ants use their antennae to sense their surroundings, communicate, and recognize other members of their colony.",
  },
];

const journalButton = document.createElement("button");
journalButton.id = "journalButton";
journalButton.className = "journalButton";
journalButton.textContent = "Journal";

document.body.appendChild(journalButton);

const journalOverlay = document.createElement("div");
journalOverlay.id = "journalOverlay";
journalOverlay.className = "journalOverlay hidden";

journalOverlay.innerHTML = `
  <div class="journalWindow">
    <button class="journalClose" id="journalClose">X</button>

    <div id="journalListView">
      <h2>Colony Journal</h2>
      <p class="journalSubtitle">
        Discover the secrets of your colony!
      </p>

      <div id="journalEntries" class="journalEntries"></div>
    </div>

    <div id="journalDetailView" class="journalDetailView hidden">
      <h2 id="journalEntryTitle"></h2>

      <img id="journalEntryImage" alt="Journal entry illustration">

      <p id="journalEntryFact"></p>

      <button id="journalBackButton">Back</button>
    </div>
  </div>
`;

document.body.appendChild(journalOverlay);

const journalClose = document.getElementById("journalClose");
const journalEntriesContainer = document.getElementById("journalEntries");
const journalListView = document.getElementById("journalListView");
const journalDetailView = document.getElementById("journalDetailView");
const journalEntryTitle = document.getElementById("journalEntryTitle");
const journalEntryImage = document.getElementById("journalEntryImage");
const journalEntryFact = document.getElementById("journalEntryFact");
const journalBackButton = document.getElementById("journalBackButton");
const unlockedEntries = new Set();

journalButton.addEventListener("click", function () {
  journalOverlay.classList.remove("hidden");
  showJournalList();
});

journalClose.addEventListener("click", function () {
  journalOverlay.classList.add("hidden");
});

journalBackButton.addEventListener("click", function () {
  showJournalList();
});

function showJournalList() {
  journalListView.classList.remove("hidden");
  journalDetailView.classList.add("hidden");
  journalEntriesContainer.innerHTML = "";

  journalEntries.forEach(function (entry) {
    const item = document.createElement("button");
    item.classList.add("journalEntry");

    if (unlockedEntries.has(entry.id)) {
      item.textContent = entry.title;

      item.addEventListener("click", function () {
        openJournalEntry(entry);
      });
    } else {
      item.textContent = entry.requirement;
      item.classList.add("lockedJournalEntry");
      item.disabled = true;
    }

    journalEntriesContainer.appendChild(item);
  });
}

function openJournalEntry(entry) {
  journalListView.classList.add("hidden");
  journalDetailView.classList.remove("hidden");
  journalEntryTitle.textContent = entry.title;
  journalEntryImage.src = entry.image;
  journalEntryFact.textContent = entry.fact;
}

function unlockEntry(id) {
  if (unlockedEntries.has(id)) {
    return;
  }

  unlockedEntries.add(id);

  if (!journalOverlay.classList.contains("hidden")) {
    showJournalList();
  }
}

function checkAchievements() {
  if (progress.nests.length >= 2) {
    unlockEntry("nests");
  }

  if (progress.plots.length >= 3) {
    unlockEntry("plots");
  }

  if (progress.bedrooms.length >= 2) {
    unlockEntry("bedrooms");
  }

  if (progress.storage.length >= 2) {
    unlockEntry("storage");
  }

  if (
    ["grass", "shrub", "clover", "flower", "sappling", "berries"].every(
      function (crop) {
        return progress.crops.includes(crop);
      },
    )
  ) {
    unlockEntry("crops");
  }

  Object.keys(progress.forage).forEach(function (mode) {
    if (progress.forage[mode].good) {
      unlockEntry(mode + "Good");
    }

    if (progress.forage[mode].bad) {
      unlockEntry(mode + "Bad");
    }
  });
}
window.addEventListener("tutorialEvent", function (event) {
  const detail = event.detail;

  if (!detail) {
    return;
  }

  if (detail.action === "nestUpgraded") {
    if (!progress.nests.includes(detail.nest)) {
      progress.nests.push(detail.nest);
    }
  }

  if (detail.action === "plotUnlocked") {
    if (!progress.plots.includes(detail.plot)) {
      progress.plots.push(detail.plot);
    }
  }

  if (detail.action === "cropGrown") {
    if (!progress.crops.includes(detail.crop)) {
      progress.crops.push(detail.crop);
    }
  }

  if (detail.action === "bedroomUpgraded") {
    if (!progress.bedrooms.includes(detail.level)) {
      progress.bedrooms.push(detail.level);
    }
  }

  if (detail.action === "storageUpgraded") {
    if (!progress.storage.includes(detail.level)) {
      progress.storage.push(detail.level);
    }
  }

  if (detail.action === "forageOutcome") {
    const mode = detail.mode;

    if (progress.forage[mode]) {
      if (detail.good) {
        progress.forage[mode].good = true;
      } else {
        progress.forage[mode].bad = true;
      }
    }
  }

  checkAchievements();
});

showJournalList();

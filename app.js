
const ingredientNames = new Set([
  ...recipes.flatMap((recipe) => recipe[2]),
  ...starter.map(([name]) => name.toLowerCase()),
  ...("aubergine|beetroot|bell pepper|black beans|butternut squash|cabbage|cauliflower|celery|courgette|edamame|frozen peas|green beans|kale|leek|lettuce|parsnip|pumpkin|radish|red cabbage|rocket|sweet potato|tofu|quinoa|couscous|bulgur|barley|kidney beans|butter beans|cannellini beans|polenta|lemon|lime|pear|peach|orange|strawberries|blueberries|almonds|pumpkin seeds|sunflower seeds|ginger|basil|parsley|coriander|cumin|turmeric|cinnamon").split("|"),
]);
for (const ingredient of [...ingredientNames].sort()) {
  $("#ingredient-options").append(new Option(ingredient));
}

const systemDark = matchMedia("(prefers-color-scheme: dark)");
const accessibilityOptions = [
  ["large", "large-text", "Larger text"],
  ["outlines", "strong-outlines", "Stronger control outlines"],
  ["spacing", "reading-space", "More space between words and lines"],
  ["targets", "large-targets", "Larger buttons and touch targets"],
  ["links", "underline-links", "Underline links and navigation"],
];
let displayPrefs = {};
try { displayPrefs = JSON.parse(localStorage.getItem("feedme-display")) || {}; } catch {}
function applyDisplay() {
  const root = document.documentElement;
  root.dataset.theme = displayPrefs.theme === "system" || !displayPrefs.theme
    ? (systemDark.matches ? "dark" : "light") : displayPrefs.theme;
  for (const [key, className] of accessibilityOptions)
    root.classList.toggle(className, !!displayPrefs[key]);
  $("#theme-switch").textContent = root.dataset.theme === "dark" ? "Light mode" : "Dark mode";
}
function toggleTheme() {
  displayPrefs.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyDisplay();
  localStorage.setItem("feedme-display", JSON.stringify(displayPrefs));
}

// Equipment, cooking cue and ingredient swap for each dish in catalogue order.
const cookingNotes = [
  ["Non-stick frying pan and whisk", "Let the tomato juices evaporate before adding the eggs so the omelette folds without tearing.", "Use chopped chives or wilted kale instead of spinach."],
  ["Saucepan, frying pan and colander", "Reserve a mug of pasta water before draining. Stir it into the sauce a spoonful at a time until glossy.", "Use a short pasta such as fusilli or rigatoni."],
  ["Small saucepan and wooden spoon", "Stir along the bottom as the oats thicken. Loosen with a splash of milk before serving.", "Use oat milk in place of dairy milk."],
  ["Knife, chopping board and bowl", "Dice the apple into small pieces and add the oats just before eating for more crunch.", "Try ripe pear instead of apple."],
  ["Grill tray and grater", "Pat tomato slices dry and toast the bread first to keep the base crisp.", "Use sliced mozzarella instead of cheddar."],
  ["Saucepan and wide frying pan", "Drain the rice thoroughly. Spread it across the hot pan rather than piling it up so excess steam escapes.", "Try shredded cabbage instead of spinach."],
  ["Lidded saucepan and spoon", "Crush a few chickpeas against the side of the pan for a thicker stew.", "Use cooked butter beans instead of chickpeas."],
  ["Knife and baking tray", "Cut wedges to the same thickness and leave space between them. Look for browned edges and a tender centre.", "Swap paprika for dried rosemary."],
  ["Saucepan and masher or blender", "Dice carrots small so they soften alongside the lentils. Add water gradually after blending to adjust thickness.", "Try parsnip in place of carrot."],
  ["Chopping board, knife and mixing bowl", "Cut cucumber and tomato to similar sizes and fold the feta in last to keep distinct pieces.", "Use crumbled goat cheese instead of feta."],
  ["Saucepan, frying pan and tongs", "Brown mushrooms in a single layer before adding garlic; crowded mushrooms tend to steam.", "Use tagliatelle instead of spaghetti."],
  ["Baking tray, fork and grater", "Test the centre with a fork before splitting. Fluff the potato flesh to catch the melted cheese.", "Use cauliflower florets instead of broccoli."],
  ["Frying pan, spatula and fork", "Mash the avocado just before serving and keep the toast dry until the egg is ready.", "Use rye bread or a toasted bagel."],
  ["Lidded jar, spoon and refrigerator", "Allow about five minutes to mix and eight hours to soak. Stir again before serving and loosen with milk as needed.", "Use diced pear instead of berries."],
  ["Frying pan and wide spatula", "Drain the beans and squeeze moisture from the spinach. Keep filling away from the edge to make flipping easier.", "Use cooked black beans or kidney beans."],
  ["Mixing bowl, frying pan and spatula", "Make small fritters and wait until the edges hold together before turning. Cook in batches rather than crowding the pan.", "Use thawed, drained peas instead of sweetcorn."],
];
function cookingGuide(i) {
  if (!cookingNotes[i]) return "<h3>Method</h3><p>" + safe(recipes[i][3]) + "</p>";
  const [equipment, tip, swap] = cookingNotes[i];
  const steps = recipes[i][3].split(/(?<=\.)\s+/);
  return "<h3>Equipment</h3><p>" + safe(equipment) + "</p><h3>Method</h3><ol>" +
    steps.map(step => "<li>" + safe(step) + "</li>").join("") +
    "</ol><h3>Cooking tip</h3><p>" + safe(tip) +
    "</p><h3>Ingredient swap</h3><p>" + safe(swap) + "</p>";
}
systemDark.addEventListener("change", applyDisplay);
applyDisplay();

function displaySettings() {
  show("Display and accessibility",
    '<label>Colour theme<select id="theme"><option value="system">Use device setting</option><option value="light">Light</option><option value="dark">Dark</option></select></label>' +
    accessibilityOptions.map(([key, , label]) =>
      '<label class="option"><input type="checkbox" name="' + key + '">' + label + '</label>'
    ).join("") + '<button id="reset-display">Restore display defaults</button>');
  const theme = $("#theme");
  theme.value = displayPrefs.theme || "system";
  function saveDisplay() {
    applyDisplay();
    localStorage.setItem("feedme-display", JSON.stringify(displayPrefs));
  }
  theme.onchange = () => {
    displayPrefs.theme = theme.value;
    saveDisplay();
  };
  for (const input of modal.querySelectorAll('input[type="checkbox"]')) {
    input.checked = !!displayPrefs[input.name];
    input.onchange = () => {
      displayPrefs[input.name] = input.checked;
      saveDisplay();
    };
  }
  $("#reset-display").onclick = () => {
    displayPrefs = {};
    saveDisplay();
    displaySettings();
  };
}

const barcodeIcon =
  '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M6 8v8m3-8v8m3-8v8m4-8v8m2-8v8"/></svg>';
function scan() {
  show(
    "Scan a barcode",
    '<div class="camera">' +
      barcodeIcon +
      '<p>Keep the whole barcode in focus, including the space at both ends.</p><button class="primary wide" id="photo">Take photo</button><button class="wide" id="upload">Choose a photo</button><input hidden style="display:none" type="file" accept="image/*" capture="environment" id="take"><input hidden style="display:none" type="file" accept="image/*" id="file"></div><p id="result" role="status"></p><form><label>Or type the barcode number<input name="code" required inputmode="numeric" placeholder="8, 12, 13 or 14 digits" pattern="[0-9]{8}|[0-9]{12,14}"></label><button class="scan wide">Look up product</button></form><button class="link wide" onclick="edit()">Enter food manually</button><small>Photos stay on this device. We send the number to <a href="https://world.openfoodfacts.org/" target="_blank" rel="noopener">Open Food Facts</a> for product details (ODbL).</small>',
  );
  let status = $("#result"),
    field = $("input[name=code]"),
    attempt = 0;
  $("#photo").onclick = () => $("#take").click();
  $("#upload").onclick = () => $("#file").click();
  $("form").onsubmit = (e) => {
    e.preventDefault();
    lookup(field.value, ++attempt);
  };
  async function lookup(code, n) {
    field.value = code;
    status.textContent = "Looking up " + code + "…";
    let known = [...foods, ...data.log].find((f) => f.barcode === code);
    let product = {
      code,
      name: known?.name || "",
      qty: known?.qty || "",
      source: known
        ? "From your pantry"
        : "No match. Fill in the details below.",
    };
    if (!known)
      try {
        const res = await fetch(
          "https://world.openfoodfacts.org/api/v2/product/" +
            code +
            ".json?fields=product_name,product_name_en,quantity",
          { signal: AbortSignal.timeout(6000) },
        );
        if (!res.ok && res.status !== 404) throw Error();
        let p = (await res.json()).product;
        if (p && (p.product_name_en || p.product_name))
          Object.assign(product, {
            name: p.product_name_en || p.product_name,
            qty: p.quantity || "",
            source: "Open Food Facts",
          });
      } catch {
        product.source = "Lookup unavailable. Enter the details below.";
      }
    if (n === attempt && status.isConnected && modal.open)
      edit(undefined, product);
  }
  $("#take").onchange = $("#file").onchange = async (e) => {
    let file = e.target.files[0];
    if (!file) return;
    let n = ++attempt;
    e.target.value = "";
    status.textContent = "Reading photo…";
    try {
      let img = await createImageBitmap(file),
        code;
      try {
        if (window.BarcodeDetector)
          code = (
            await new BarcodeDetector({
              formats: ["ean_13", "ean_8", "upc_a"],
            }).detect(img)
          )[0]?.rawValue;
      } catch {}
      if (!code) code = decodePhoto(img);
      img.close();
      if (!/^(?:\d{8}|\d{12,14})$/.test(code)) throw Error();
      if (n === attempt && status.isConnected && modal.open)
        await lookup(code, n);
    } catch {
      if (n === attempt)
        status.textContent =
          "Couldn’t read that photo. Try a closer shot in good light or type the number below.";
    }
  };
}
function readPixels(pixels, w, h) {
  const Z = ZXing,
    reader = new Z.MultiFormatReader(),
    hints = new Map();
  hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [
    Z.BarcodeFormat.EAN_13,
    Z.BarcodeFormat.EAN_8,
    Z.BarcodeFormat.UPC_A,
  ]);
  hints.set(Z.DecodeHintType.TRY_HARDER, true);
  const grey = new Uint8ClampedArray(w * h);
  for (let i = 0; i < grey.length; i++)
    grey[i] = (pixels[i * 4] + 2 * pixels[i * 4 + 1] + pixels[i * 4 + 2]) >> 2;
  return reader
    .decode(
      new Z.BinaryBitmap(
        new Z.HybridBinarizer(new Z.RGBLuminanceSource(grey, w, h)),
      ),
      hints,
    )
    .getText();
}
function decodePhoto(img) {
  let scale = Math.min(1, 1800 / Math.max(img.width, img.height)),
    w = Math.round(img.width * scale),
    h = Math.round(img.height * scale);
  for (let turn of [0, 1]) {
    let c = document.createElement("canvas");
    c.width = turn ? h : w;
    c.height = turn ? w : h;
    let ctx = c.getContext("2d");
    if (turn) {
      ctx.translate(h, 0);
      ctx.rotate(Math.PI / 2);
    }
    ctx.drawImage(img, 0, 0, w, h);
    try {
      return readPixels(
        ctx.getImageData(0, 0, c.width, c.height).data,
        c.width,
        c.height,
      );
    } catch {}
  }
}
const languages = [
  "English",
  "Deutsch",
  "العربية",
  "Español",
  "Русский",
  "Français",
  "Português",
];
const labels = [
  "Dashboard|My pantry|Recipes|Impact",
  "Übersicht|Vorrat|Rezepte|Bilanz",
  "الرئيسية|المخزن|وصفات|الأثر",
  "Inicio|Despensa|Recetas|Impacto",
  "Главная|Запасы|Рецепты|Итоги",
  "Accueil|Réserve|Recettes|Bilan",
  "Início|Despensa|Receitas|Impacto",
];
let draft;
function preference(i, ings, time) {
  let penalty = time > Number(profile.time) ? 40 : 0;
  if (
    profile.gear?.length &&
    recipes[i][5] &&
    !profile.gear.includes(recipes[i][5])
  )
    penalty += 35;
  if (
    profile.avoid?.some((x) =>
      [...ings, recipes[i][0]].join(" ").toLowerCase().includes(x),
    )
  )
    penalty += 100;
  return -penalty;
}
function setup(step = 0, resume = false) {
  if (!resume) draft = structuredClone(profile);
  const options = (key, list) =>
    '<div class="choices">' +
    list
      .map(
        (x) =>
          '<label class="option"><input name="' +
          key +
          '" type="checkbox" value="' +
          x +
          '" ' +
          (draft[key]?.includes(x) ? "checked" : "") +
          ">" +
          x +
          "</label>",
      )
      .join("") +
    "</div>";
  const select = (key, list) =>
    '<select name="' +
    key +
    '">' +
    list
      .map(
        (x) =>
          "<option " +
          (draft[key] === x ? "selected" : "") +
          ">" +
          x +
          "</option>",
      )
      .join("") +
    "</select>";
  const screens = [
    [
      "Your kitchen",
      "<p>Personalise Feedme on this device. You can change these settings any time.</p><label>Navigation language" +
        select("lang", languages) +
        '</label><small>Recipes and instructions are in English.</small><label>First name<input name="first" maxlength="24" placeholder="Your name" value="' +
        safe(draft.first || "") +
        '"></label><label>Last name (optional)<input name="last" maxlength="30" value="' +
        safe(draft.last || "") +
        '"></label><label>Age group (optional)' +
        select("age", [
          "Prefer not to say",
          "Under 18",
          "18–24",
          "25–34",
          "35–44",
          "45+",
        ]) +
        "</label>",
    ],
    [
      "Cooking for your household",
      "<label>People to feed · <output>" +
        (draft.people || 1) +
        '</output><input type="range" min="1" max="12" name="people" value="' +
        (draft.people || 1) +
        '" oninput="this.previousElementSibling.value=this.value"></label><label>Time available (minutes)' +
        select("time", ["15", "30", "45", "60", "90"]) +
        "</label><p>What do you prefer?</p>" +
        options("diet", ["Vegetarian", "Beef", "Pork", "Chicken", "Fish"]) +
        "<small>The recipe collection is vegetarian.</small>",
    ],
    [
      "Your preferences",
      '<label>Ingredients you dislike<input name="dislikes" placeholder="e.g. milk, tomato, eggs" value="' +
        safe(draft.dislikes || "") +
        '"></label><p>Common dislikes</p>' +
        options("skip", ["Coriander", "Spice", "Cream", "Eggs", "Milk"]) +
        "<p>What equipment do you have?</p>" +
       options("gear", [
    "Oven",
    "Air fryer",
    "Microwave",
    "Hob",
    "Pot",
    "Slow cooker",
]) +
"<small>Time, hob availability and dislikes affect recipe order. Always check ingredients yourself.</small>",
],

// Fourth setup screen – Nutrient goals
[
    "Your nutrient goals",

    "<p>What would you like to focus on in your meals?</p>" +

    "<small>You can select more than one option.</small>" +

    options("nutrients", [
        "Higher protein",
        "Higher fibre",
        "Lower sugar",
        "Lower salt",
        "Lower saturated fat",
        "More iron",
        "More calcium",
        "Balanced nutrition"
    ]) +

    "<small>You can change your nutrient goals at any time in Settings.</small>",
],

];
  show(
    screens[step][0],
    '<div class="step"><div style="width:' +
      ((step + 1) * 100) / screens.length +
      '%"></div></div><form>' +
      screens[step][1] +
      '<div class="flex actions">' +
      (step ? '<button type="button" id="back">Back</button>' : "") +
      '<button class="primary">' +
      (step === screens.length - 1
    ? "Save profile"
    : "Continue") +
      "</button></div></form>",
  );
 function collect() {

    // Collect information from the current form
    let f = new FormData($("form"));

    // Save normal input fields
    Object.assign(draft, Object.fromEntries(f));

    // Save dietary preferences
    if (step === 1) {
        draft.diet = f.getAll("diet");
    }

    // Save appliances and dislikes
    if (step === 2) {
        draft.gear = f.getAll("gear");
        draft.skip = f.getAll("skip");
    }

    // Save nutrient goals
    if (step === 3) {
        draft.nutrients = f.getAll("nutrients");
    }
}
  if (step)
    $("#back").onclick = () => {
      collect();
      setup(step - 1, true);
    };
  $("form").onsubmit = (e) => {
    e.preventDefault();
    collect();
   if (step < screens.length - 1) {
    return setup(step + 1, true);
}
    draft.avoid = [...draft.skip, ...draft.dislikes.split(",")]
      .map((x) =>
        x
          .trim()
          .toLowerCase()
          .replace(/^eggs$/, "egg"),
      )
      .filter(Boolean);
    profile = draft;
    localStorage.setItem("kitchen", JSON.stringify(profile));
    applyLanguage();
    save("Kitchen profile saved");
  };
}
function applyLanguage() {
  names.splice(
    0,
    4,
    ...labels[Math.max(0, languages.indexOf(profile.lang))].split("|"),
  );
}
const databaseMode = location.protocol !== "file:";
let writingPantry = false;
async function writePantry(action, item, before, message) {
  if (writingPantry) return;
  writingPantry = true;
  try {
    const response = await fetch("/api/pantry", {
      method: "POST", headers: {"Content-Type": "application/json"},
      body: JSON.stringify({action, item, before, when: date()}),
    });
    if (!response.ok) throw Error(await response.json());
    data = await response.json();
    foods = data.foods;
    save(message);
  } catch (error) {
    alert("Could not confirm the pantry change: " + error.message);
  } finally {
    writingPantry = false;
  }
}
async function startKitchen() {
  if (databaseMode) {
    try {
      const response = await fetch("/api/kitchen");
      if (!response.ok) throw Error();
      const kitchen = await response.json();
      data = { foods: kitchen.foods, log: kitchen.log };
      foods = data.foods;
      for (const row of kitchen.recipes) {
        const existing = recipes.findIndex(r => r[0] === row.name);
        const ingredients = row.ingredients.map(x => x.food);
        const entry = [row.name, row.minutes, ingredients, row.method,
          row.ingredients.map(x => x.per_person), recipes[existing]?.[5], row.ingredients.map(x => x.unit)];
        if (existing < 0) recipes.push(entry);
        else recipes[existing] = entry;
        for (const name of ingredients) if (!ingredientNames.has(name)) {
          ingredientNames.add(name);
          $("#ingredient-options").append(new Option(name));
        }
      }
    } catch {
      main.textContent = "The kitchen database is unavailable. Start the Feedme server and reload.";
      return;
    }
  }
  applyLanguage();
  render();
  if (!localStorage.getItem("kitchen")) setup(0);
}
startKitchen();

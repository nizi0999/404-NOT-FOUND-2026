
const barcodeIcon =
  '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M6 8v8m3-8v8m3-8v8m4-8v8m2-8v8"/></svg>';
function scan() {
  show(
    "Scan a barcode",
    '<div class="camera">' +
      barcodeIcon +
      '<p>Keep the whole barcode in focus, including the space at both ends.</p><button class="primary wide" id="photo">Take photo</button><button class="wide" style="background:white" id="upload">Choose a photo</button><input hidden style="display:none" type="file" accept="image/*" capture="environment" id="take"><input hidden style="display:none" type="file" accept="image/*" id="file"></div><p id="result" role="status"></p><form><label>Or type the barcode number<input name="code" required inputmode="numeric" placeholder="8, 12, 13 or 14 digits" pattern="[0-9]{8}|[0-9]{12,14}"></label><button class="scan wide">Look up product</button></form><button class="link wide" onclick="edit()">Enter food manually</button><small>Photos stay on this device. We send the number to <a href="https://world.openfoodfacts.org/" target="_blank" rel="noopener">Open Food Facts</a> for product details (ODbL).</small>',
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
    status.textContent = "Looking up " + code + "â€¦";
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
    status.textContent = "Reading photoâ€¦";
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
          "Couldnâ€™t read that photo. Try a closer shot in good light or type the number below.";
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
  "Ø§Ù„Ø¹Ø±Ø¨ÙŠØ©",
  "EspaÃ±ol",
  "Ð ÑƒÑÑÐºÐ¸Ð¹",
  "FranÃ§ais",
  "PortuguÃªs",
];
const labels = [
  "Dashboard|My pantry|Recipes|Impact",
  "Ãœbersicht|Vorrat|Rezepte|Bilanz",
  "Ø§Ù„Ø±Ø¦ÙŠØ³ÙŠØ©|Ø§Ù„Ù…Ø®Ø²Ù†|ÙˆØµÙØ§Øª|Ø§Ù„Ø£Ø«Ø±",
  "Inicio|Despensa|Recetas|Impacto",
  "Ð“Ð»Ð°Ð²Ð½Ð°Ñ|Ð—Ð°Ð¿Ð°ÑÑ‹|Ð ÐµÑ†ÐµÐ¿Ñ‚Ñ‹|Ð˜Ñ‚Ð¾Ð³Ð¸",
  "Accueil|RÃ©serve|Recettes|Bilan",
  "InÃ­cio|Despensa|Receitas|Impacto",
];
let draft;
function preference(i, ings, time) {
  let penalty = time > Number(profile.time) ? 40 : 0;
  if (
    profile.gear?.length &&
    !profile.gear.includes(["Hob", "Hob", "Hob", "No cooking"][i]) &&
    i !== 3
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
function setup(step) {
  if (!step) draft = structuredClone(profile);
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
      "<p>Personalise FoodSave on this device. You can change these settings any time.</p><label>Navigation language" +
        select("lang", languages) +
        '</label><small>Recipes and instructions are in English.</small><label>First name<input name="first" maxlength="24" placeholder="Your name" value="' +
        safe(draft.first || "") +
        '"></label><label>Last name (optional)<input name="last" maxlength="30" value="' +
        safe(draft.last || "") +
        '"></label><label>Age group (optional)' +
        select("age", [
          "Prefer not to say",
          "Under 18",
          "18â€“24",
          "25â€“34",
          "35â€“44",
          "45+",
        ]) +
        "</label>",
    ],
    [
      "Cooking for your household",
      "<label>People to feed Â· <output>" +
        (draft.people || 1) +
        '</output><input type="range" min="1" max="12" name="people" value="' +
        (draft.people || 1) +
        '" oninput="this.previousElementSibling.value=this.value"></label><label>Time available (minutes)' +
        select("time", ["15", "30", "45", "60", "90"]) +
        "</label><p>What do you prefer?</p>" +
        options("diet", ["Vegetarian", "Beef", "Pork", "Chicken", "Fish"]) +
        "<small>The four starter recipes are vegetarian.</small>",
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
      setup(step - 1);
    };
  $("form").onsubmit = (e) => {
    e.preventDefault();
    collect();
   if (step < screens.length - 1) {
    return setup(step + 1);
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
applyLanguage();
render();

if (!localStorage.getItem("kitchen")) {
   setup(0);
}
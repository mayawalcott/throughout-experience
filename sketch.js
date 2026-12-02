let imageButton;
let endingBg;
let art = [];
// #change: Word endings replace the collage ending.
let endingWords = ["Unfolding", "Becoming", "Remaining"];
let endingIndex = 0;
let returningSelection = null;

// each entry matches the image at the same position
// 0 = beginning 1 = change 2 = continuation

let cards = [];
let selectedCard = null;
let savedSelections = [];
let encounterNumber = 0;

// image filenames
let artFiles = [
  "applecore.jpg",
  "avocado.jpg",
  "blueflower.jpg",
  "eggplant.jpg",
  "pear.jpg",
  "peaseed.jpg",
  "pumpkin.jpg",
  "rulip.jpg",
  "sunflowerseed.jpg"
];

// which images can appear in each section
let sectionPool = [
  [1, 5, 8], // beginning: avocado seed, pea seed, sunflower seed
  [7, 4, 3], // change: tulip, pear, eggplant
  [2, 6, 0]  // continuation: blue flower, pumpkin, apple core
];

// phrases for each image

let phrases = [
  // 0: applecore.jpg
  [
    { text: "After the fullness.", word: 2 },
    { text: "Another beginning held inside.", word: 0 },
    { text: "A different form remains.", word: 1 }
  ],

  // 1: avocado.jpg — your seed drawing
  [
    { text: "Held within.", word: 0 },
    { text: "What came before carries on.", word: 2 },
    { text: "Before another form.", word: 1 }
  ],

  // 2: blueflower.jpg
  [
    { text: "A presence lingers.", word: 2 },
    { text: "An opening held in blue.", word: 0 },
    { text: "Never entirely still.", word: 1 }
  ],

  // 3: eggplant.jpg
  [
    { text: "Taking shape.", word: 1 },
    { text: "Holding another beginning.", word: 0 },
    { text: "Here, for this moment.", word: 2 }
  ],

  // 4: pear.jpg
  [
    { text: "Fullness, for a moment.", word: 1 },
    { text: "Possibility held inside.", word: 0 },
    { text: "A familiar shape remains.", word: 2 }
  ],

  // 5: peaseed.jpg
  [
    { text: "Not yet unfolded.", word: 0 },
    { text: "Smallness holds change.", word: 1 },
    { text: "Something carried forward.", word: 2 }
  ],

  // 6: pumpkin.jpg
  [
    { text: "Holding what comes next.", word: 0 },
    { text: "A season taking form.", word: 1 },
    { text: "Something of the season remains.", word: 2 }
  ],

  // 7: rulip.jpg
  [
    { text: "An opening.", word: 0 },
    { text: "Becoming visible.", word: 1 },
    { text: "A moment held here.", word: 2 }
  ],

  // 8: sunflowerseed.jpg
  [
    { text: "Still waiting.", word: 0 },
    { text: "Between one form and another.", word: 1 },
    { text: "What the flower leaves behind.", word: 2 }
  ]
];

let currRoom = 1;
let buttonxPos;
let buttonyPos;
let buttonHeight = 180;
let buttonWidth = 330;

async function setup() {
  createCanvas(900, 600);

  buttonxPos = width / 2 - buttonWidth / 2;
  buttonyPos = 220;

  imageButton = await loadImage("button.png");
  endingBg = await loadImage("background.jpeg");

  let loadedImages = {};

  for (let filename of artFiles) {
    if (!loadedImages[filename]) {
      loadedImages[filename] = await loadImage(filename);
    }

    art.push(loadedImages[filename]);
  }
}

function draw() {
  background(137, 207, 240);
  textAlign(CENTER, CENTER);
  textFont("Arial");

  if (currRoom == 1){
    textStyle(BOLD);
    textSize(64);
    fill(204, 85, 0);
    text("THROUGHOUT", width / 2, 75);

    textStyle(NORMAL);
    textSize(19);
    fill(255, 255, 255);
    text("Take a moment to look.", width / 2, 140);
text("Select the image-phrase pairing that holds your attention.", width / 2, 175);

    // draws the imageButton
    if (imageButton){
      image(imageButton, buttonxPos, buttonyPos, buttonWidth, buttonHeight);
    } // end of inner if

    // rounded rectangle w/ shadow!
    noStroke();
    fill(75, 130, 160);

    rect(
      width / 2 - 150,
      buttonyPos + buttonHeight + 21, 300, 50, 15);
    
    // 2d white rectangle
    fill(255, 255, 255);

    rect(
      width / 2 - 150,
      buttonyPos + buttonHeight + 15, 300, 50, 15);
    
      noStroke();
      fill(204, 85, 0);
      textStyle(NORMAL);
      textSize(18);
      textAlign(CENTER, CENTER);

      text(
      "Press SPACE to begin",
      width / 2,
      buttonyPos + buttonHeight + 40);
  }
  
  if (currRoom == 2){
    drawBeginning();
  }
  
  if (currRoom == 3) {
    drawChange();
}

  if (currRoom == 4) {
    drawContinuation();
}

  // word ending.
  if (currRoom == 5) {
    drawEnding();
  }
} //draw end

function keyPressed() {
  if (key !== " ") {
    return;
  }

  if (currRoom === 1) {
    // begin a new experience
    encounterNumber = 0;
    savedSelections = [];
    selectedCard = null;
    returningSelection = null;
    startEncounter();

  } else if (currRoom === 5) {
    // return home from the ending
    currRoom = 1;
    selectedCard = null;

  } else if (selectedCard !== null) {
    encounterNumber++;

    if (encounterNumber < 6) {
      startEncounter();

    } else {
      // randomly return to one saved selection
      returningSelection = random(savedSelections);

      // its image determines the ending word
      endingIndex = returningSelection.wordIndex;

      currRoom = 5;
      selectedCard = null;
    }
  }

  return false;
}

function startEncounter() {
  let chapter = floor(encounterNumber / 2);

  currRoom = chapter + 2;
  cards = [];
  selectedCard = null;

  let available = [...sectionPool[chapter]];

  for (let i = 0; i < 3; i++) {
    let position = floor(random(available.length));
    let imageID = available.splice(position, 1)[0];

    // choose the phrase and word association together
    let chosenPhrase = random(phrases[imageID]);

    cards.push({
      imageID: imageID,
      phrase: chosenPhrase.text,
      wordIndex: chosenPhrase.word
    });
  }
}

function drawFittedImage(img, x, y, w, h) {
  let scaleAmount = min(w / img.width, h / img.height);

  let photoWidth = img.width * scaleAmount;
  let photoHeight = img.height * scaleAmount;

  image(
    img,
    x + (w - photoWidth) / 2,
    y + (h - photoHeight) / 2,
    photoWidth,
    photoHeight
  );
}

function drawImageLayout(imageLayoutTitle) {
  noStroke();

  // Section title
  textStyle(BOLD);
  textSize(48);
  fill(204, 85, 0);
  text(imageLayoutTitle, width / 2, 75);

  textStyle(NORMAL);

  // show the selected image on its own
  if (selectedCard !== null) {
    fill(255);
    textSize(23);
    text(selectedCard.phrase, width / 2, 150);

    // shadow
    fill(75, 130, 160);
    rect(305, 206, 290, 250, 15);

    // white card
    fill(255);
    rect(305, 200, 290, 250, 15);

    drawFittedImage(
      art[selectedCard.imageID],
      315,
      210,
      270,
      230
    );

    textSize(18);
    fill(255);
    text("Press SPACE to continue", width / 2, 510);

    return;
  }

  // selection instructions
  fill(255);
  textSize(19);
  text("Take a moment to look.", width / 2, 140);

  text(
    "Select the image-phrase pairing that holds your attention.",
    width / 2,
    175
  );

  // three image cards
  for (let i = 0; i < cards.length; i++) {
    let x = 90 + i * 250;

    fill(255);
    textSize(17);
    textLeading(21);
    text(cards[i].phrase, x, 190, 220, 55);

    // shadow
    fill(75, 130, 160);
    rect(x, 256, 220, 200, 15);

    // white card
    fill(255);
    rect(x, 250, 220, 200, 15);

    drawFittedImage(
      art[cards[i].imageID],
      x + 10,
      260,
      200,
      180
    );
  }
}
function mousePressed() {
  if (
    currRoom < 2 ||
    currRoom > 4 ||
    selectedCard !== null
  ) {
    return;
  }

  for (let i = 0; i < cards.length; i++) {
    let x = 90 + i * 250;

    if (
      mouseX >= x &&
      mouseX <= x + 220 &&
      mouseY >= 250 &&
      mouseY <= 450
    ) {
      selectedCard = cards[i];
      savedSelections.push(selectedCard);
      break;
    }
  }
}

function drawBeginning(){
  drawImageLayout("BEGINNING");
}

function drawChange(){
  drawImageLayout("CHANGE");
}

function drawContinuation(){
  drawImageLayout("CONTINUATION");
}

function drawEnding() {
  background(255);
  //show the whole poster i created
  drawFittedImage(
    endingBg,
    0,
    0,
    width,
    height
  );

  noStroke();
  textAlign(CENTER, CENTER);
  textFont("Arial");
  textStyle(NORMAL);

  // ending heading
  fill(255);
  textSize(23);
  text("A word to sit with", width / 2, 100);

  // display the word over the background
  fill(204, 85, 0);
  textFont("Georgia");
  textStyle(ITALIC);
  textSize(62);
  text(endingWords[endingIndex], width / 2, height / 2);

  // phrase associated with the returning selection
  textFont("Arial");
  textStyle(NORMAL);
  textSize(20);
  fill(255);
  text(returningSelection.phrase, width / 2, 405);

  // shadow underneath the return instruction
  fill(75, 130, 160);
  rect(width / 2 - 150, 521, 300, 50, 15);

  // white instruction face
  fill(255);
  rect(width / 2 - 150, 515, 300, 50, 15);

  // orange instruction text
  fill(204, 85, 0);
  textSize(18);
  text("Press SPACE to return", width / 2, 540);
}
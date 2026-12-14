/* ==================================================
   BLOOM KEYS
   OPTION A — MAKE AN INSTRUMENT
================================================== */


/* ==================================================
   NOTE SYSTEM
================================================== */

const notes = [

  {
    key: "A",
    code: 65,
    note: "C4",
    hue: 330
  },

  {
    key: "S",
    code: 83,
    note: "D4",
    hue: 345
  },

  {
    key: "D",
    code: 68,
    note: "E4",
    hue: 5
  },

  {
    key: "F",
    code: 70,
    note: "G4",
    hue: 25
  },

  {
    key: "G",
    code: 71,
    note: "A4",
    hue: 50
  },

  {
    key: "H",
    code: 72,
    note: "C5",
    hue: 275
  },

  {
    key: "J",
    code: 74,
    note: "D5",
    hue: 295
  },

  {
    key: "K",
    code: 75,
    note: "E5",
    hue: 315
  }

];


/* ==================================================
   VARIABLES
================================================== */

let synth;

let audioReady = false;

let activeKeys = new Set();

let blooms = [];

let particles = [];

let shockwaves = [];

let mouseTrail = [];

let centerEnergy = 0;

let pulseRotation = 0;


/* ==================================================
   SETUP
================================================== */

function setup() {

  const canvas =
    createCanvas(
      windowWidth,
      windowHeight
    );


  canvas.parent(
    "canvas-container"
  );


  colorMode(
    HSB,
    360,
    100,
    100,
    100
  );


  angleMode(
    DEGREES
  );


  strokeCap(
    ROUND
  );


  textFont(
    "Arial"
  );


  /* ================================================
     P5 SOUND SYNTH
  ================================================ */

  synth =
    new p5.PolySynth();


  notes.forEach(
    note => {

      note.active =
        false;

      note.energy =
        0;

    }
  );


  /* ================================================
     SOUND BUTTON
  ================================================ */

  const gate =
    document.querySelector(
      "#audio-gate"
    );


  gate.addEventListener(
    "click",
    async () => {

      await unlockAudio();

      gate.classList.add(
        "hidden"
      );

    }
  );

}


/* ==================================================
   AUDIO UNLOCK
================================================== */

async function unlockAudio() {

  if (
    audioReady
  ) {
    return;
  }


  await userStartAudio();


  const context =
    getAudioContext();


  if (
    context.state !==
    "running"
  ) {

    await context.resume();

  }


  audioReady =
    true;


  console.log(
    "Bloom Keys audio enabled."
  );

}


/* ==================================================
   DRAW
================================================== */

function draw() {

  /* TRANSPARENT BLACK = TRAILS */

  background(
    0,
    0,
    2,
    17
  );


  drawBackgroundField();

  drawMouseTrail();

  updateNotePositions();

  drawConnections();

  drawCenterBloom();

  drawPads();

  updateBlooms();

  updateShockwaves();

  updateParticles();


  pulseRotation +=
    0.25;

}


/* ==================================================
   BACKGROUND
================================================== */

function drawBackgroundField() {

  const hue =
    map(
      mouseX,
      0,
      width,
      285,
      355
    );


  blendMode(
    ADD
  );


  noStroke();


  /* LARGE MOUSE GLOW */

  for (
    let i = 5;
    i > 0;
    i--
  ) {

    fill(
      hue,
      90,
      65,
      1.4
    );


    circle(
      mouseX,
      mouseY,
      i * 190
    );

  }


  /* CENTER GLOW */

  for (
    let i = 5;
    i > 0;
    i--
  ) {

    fill(
      325,
      90,
      90,
      1
      +
      centerEnergy * 2
    );


    circle(
      width / 2,
      height / 2,
      i
      *
      (
        90
        +
        centerEnergy * 25
      )
    );

  }


  blendMode(
    BLEND
  );

}


/* ==================================================
   NOTE POSITIONS
================================================== */

function updateNotePositions() {

  const centerX =
    width / 2;

  const centerY =
    height / 2 + 30;


  const radiusX =
    min(
      width * 0.34,
      410
    );


  const radiusY =
    min(
      height * 0.31,
      280
    );


  notes.forEach(
    (note, index) => {

      const angle =
        map(
          index,
          0,
          notes.length,
          -90,
          270
        )
        +
        pulseRotation * 0.05;


      const mouseInfluenceX =
        map(
          mouseX,
          0,
          width,
          -25,
          25
        );


      const mouseInfluenceY =
        map(
          mouseY,
          0,
          height,
          -18,
          18
        );


      note.x =
        centerX
        +
        cos(angle)
        *
        radiusX
        +
        mouseInfluenceX
        *
        sin(
          index * 45
        );


      note.y =
        centerY
        +
        sin(angle)
        *
        radiusY
        +
        mouseInfluenceY
        *
        cos(
          index * 45
        );


      if (
        note.active
      ) {

        note.energy =
          lerp(
            note.energy,
            1,
            0.14
          );

      }

      else {

        note.energy =
          lerp(
            note.energy,
            0,
            0.07
          );

      }

    }
  );

}


/* ==================================================
   CONNECTIONS BETWEEN ACTIVE NOTES
================================================== */

function drawConnections() {

  const active =
    notes.filter(
      note =>
        note.active
    );


  if (
    active.length <
    2
  ) {

    return;

  }


  blendMode(
    ADD
  );


  for (
    let i = 0;
    i < active.length;
    i++
  ) {

    for (
      let j = i + 1;
      j < active.length;
      j++
    ) {

      const a =
        active[i];

      const b =
        active[j];


      stroke(
        (
          a.hue
          +
          b.hue
        )
        /
        2,
        80,
        100,
        35
      );


      strokeWeight(
        2
      );


      line(
        a.x,
        a.y,
        b.x,
        b.y
      );


      /* INNER GLOW LINE */

      stroke(
        0,
        0,
        100,
        15
      );


      strokeWeight(
        5
      );


      line(
        a.x,
        a.y,
        b.x,
        b.y
      );

    }

  }


  blendMode(
    BLEND
  );

}


/* ==================================================
   CENTER BLOOM
================================================== */

function drawCenterBloom() {

  const activeCount =
    notes.filter(
      n =>
        n.active
    ).length;


  centerEnergy =
    lerp(
      centerEnergy,
      activeCount / 3,
      0.08
    );


  push();


  translate(
    width / 2,
    height / 2 + 30
  );


  rotate(
    pulseRotation
  );


  noFill();


  const layers =
    4;


  for (
    let layer = 0;
    layer < layers;
    layer++
  ) {

    const radius =
      55
      +
      layer * 22
      +
      centerEnergy * 35;


    const petals =
      8;


    stroke(
      320
      +
      layer * 8,
      70,
      100,
      18
      +
      centerEnergy * 12
    );


    strokeWeight(
      1.5
    );


    beginShape();


    for (
      let a = 0;
      a <= 360;
      a += 3
    ) {

      const wave =
        sin(
          a * petals
          +
          frameCount * 1.2
        );


      const r =
        radius
        +
        wave
        *
        (
          10
          +
          centerEnergy * 9
        );


      vertex(
        cos(a) * r,
        sin(a) * r
      );

    }


    endShape(
      CLOSE
    );

  }


  /* CORE */

  noStroke();


  fill(
    330,
    85,
    100,
    40
  );


  circle(
    0,
    0,
    14
    +
    centerEnergy * 20
  );


  pop();

}


/* ==================================================
   PADS
================================================== */

function drawPads() {

  notes.forEach(
    note => {

      const size =
        54
        +
        note.energy * 48;


      blendMode(
        ADD
      );


      /* OUTER HALOS */

      noStroke();


      for (
        let i = 4;
        i > 0;
        i--
      ) {

        fill(
          note.hue,
          90,
          100,
          note.active
            ?
            7
            :
            1.5
        );


        circle(
          note.x,
          note.y,
          size
          +
          i * 28
        );

      }


      blendMode(
        BLEND
      );


      /* OUTER RING */

      stroke(
        note.hue,
        80,
        100,
        note.active
          ?
          100
          :
          30
      );


      strokeWeight(
        note.active
          ?
          3
          :
          1
      );


      fill(
        note.active
          ?
          color(
            note.hue,
            90,
            100,
            90
          )
          :
          color(
            0,
            0,
            3,
            65
          )
      );


      circle(
        note.x,
        note.y,
        size
      );


      /* INNER ORBIT */

      noFill();


      stroke(
        0,
        0,
        100,
        note.active
          ?
          75
          :
          15
      );


      circle(
        note.x,
        note.y,
        size * 0.68
      );


      /* KEY */

      noStroke();


      fill(
        note.active
          ?
          0
          :
          100
      );


      textAlign(
        CENTER,
        CENTER
      );


      textStyle(
        BOLD
      );


      textSize(
        16
        +
        note.energy * 8
      );


      text(
        note.key,
        note.x,
        note.y
      );


      /* NOTE NAME */

      textStyle(
        NORMAL
      );


      textSize(
        8
      );


      fill(
        0,
        0,
        100,
        38
      );


      text(
        note.note,
        note.x,
        note.y
        +
        size / 2
        +
        14
      );

    }
  );

}


/* ==================================================
   BLOOMS
================================================== */

function createBloom(
  note
) {

  blooms.push({

    x:
      note.x,

    y:
      note.y,

    hue:
      note.hue,

    radius:
      8,

    life:
      100,

    rotation:
      random(
        360
      ),

    petals:
      floor(
        random(
          4,
          11
        )
      ),

    speed:
      random(
        2.2,
        5
      )

  });

}


/* ==================================================
   UPDATE BLOOMS
================================================== */

function updateBlooms() {

  blendMode(
    ADD
  );


  for (
    let i =
      blooms.length - 1;

    i >= 0;

    i--
  ) {

    const b =
      blooms[i];


    push();


    translate(
      b.x,
      b.y
    );


    rotate(
      b.rotation
    );


    noFill();


    stroke(
      b.hue,
      75,
      100,
      b.life * 0.65
    );


    strokeWeight(
      1.5
    );


    for (
      let p = 0;

      p < b.petals;

      p++
    ) {

      push();


      rotate(
        p
        *
        (
          360
          /
          b.petals
        )
      );


      ellipse(
        b.radius * 0.44,
        0,
        b.radius,
        b.radius * 0.42
      );


      pop();

    }


    pop();


    b.radius +=
      b.speed;


    b.rotation +=
      0.5;


    b.life -=
      1.7;


    if (
      b.life <= 0
    ) {

      blooms.splice(
        i,
        1
      );

    }

  }


  blendMode(
    BLEND
  );

}


/* ==================================================
   SHOCKWAVES
================================================== */

function createShockwave(
  note
) {

  shockwaves.push({

    x:
      note.x,

    y:
      note.y,

    hue:
      note.hue,

    size:
      20,

    life:
      100

  });

}


/* ==================================================
   UPDATE SHOCKWAVES
================================================== */

function updateShockwaves() {

  noFill();


  for (
    let i =
      shockwaves.length - 1;

    i >= 0;

    i--
  ) {

    const s =
      shockwaves[i];


    stroke(
      s.hue,
      70,
      100,
      s.life * 0.45
    );


    strokeWeight(
      1.5
    );


    circle(
      s.x,
      s.y,
      s.size
    );


    s.size +=
      8;


    s.life -=
      3;


    if (
      s.life <= 0
    ) {

      shockwaves.splice(
        i,
        1
      );

    }

  }

}


/* ==================================================
   PARTICLES
================================================== */

function createParticles(
  note
) {

  for (
    let i = 0;

    i < 28;

    i++
  ) {

    const angle =
      random(
        360
      );


    const speed =
      random(
        0.7,
        4
      );


    particles.push({

      x:
        note.x,

      y:
        note.y,

      vx:
        cos(angle) * speed,

      vy:
        sin(angle) * speed,

      hue:
        note.hue
        +
        random(
          -15,
          15
        ),

      life:
        100,

      size:
        random(
          1,
          7
        )

    });

  }

}


/* ==================================================
   UPDATE PARTICLES
================================================== */

function updateParticles() {

  blendMode(
    ADD
  );


  noStroke();


  for (
    let i =
      particles.length - 1;

    i >= 0;

    i--
  ) {

    const p =
      particles[i];


    fill(
      p.hue,
      80,
      100,
      p.life * 0.7
    );


    circle(
      p.x,
      p.y,
      p.size
    );


    p.x +=
      p.vx;


    p.y +=
      p.vy;


    p.vx *=
      0.985;


    p.vy *=
      0.985;


    p.life -=
      1.6;


    if (
      p.life <= 0
    ) {

      particles.splice(
        i,
        1
      );

    }

  }


  blendMode(
    BLEND
  );

}


/* ==================================================
   MOUSE TRAIL
================================================== */

function mouseMoved() {

  mouseTrail.push({

    x:
      mouseX,

    y:
      mouseY,

    life:
      100

  });


  if (
    mouseTrail.length >
    80
  ) {

    mouseTrail.shift();

  }

}


/* ==================================================
   DRAW MOUSE TRAIL
================================================== */

function drawMouseTrail() {

  noFill();


  if (
    mouseTrail.length <
    2
  ) {

    return;

  }


  beginShape();


  for (
    let i = 0;

    i < mouseTrail.length;

    i++
  ) {

    const p =
      mouseTrail[i];


    stroke(
      map(
        p.x,
        0,
        width,
        285,
        355
      ),
      80,
      100,
      p.life * 0.18
    );


    strokeWeight(
      map(
        i,
        0,
        mouseTrail.length,
        0.2,
        2.5
      )
    );


    vertex(
      p.x,
      p.y
    );


    p.life -=
      1.8;

  }


  endShape();


  mouseTrail =
    mouseTrail.filter(
      p =>
        p.life > 0
    );

}


/* ==================================================
   PLAY NOTE
================================================== */

function startNote(
  note
) {

  if (
    !audioReady
    ||
    note.active
  ) {

    return;

  }


  note.active =
    true;


  activeKeys.add(
    note.key
  );


  synth.noteAttack(
    note.note,
    0.55
  );


  createBloom(
    note
  );


  createShockwave(
    note
  );


  createParticles(
    note
  );


  console.log(
    "Triggered key:",
    note.key
  );

}


/* ==================================================
   RELEASE NOTE
================================================== */

function stopNote(
  note
) {

  if (
    !note.active
  ) {

    return;

  }


  note.active =
    false;


  activeKeys.delete(
    note.key
  );


  synth.noteRelease(
    note.note
  );


  createBloom(
    note
  );

}


/* ==================================================
   KEY PRESSED
================================================== */

function keyPressed() {

  const pressed =
    key.toUpperCase();


  const note =
    notes.find(
      n =>
        n.key === pressed
    );


  if (
    !note
  ) {

    return;

  }


  if (
    !audioReady
  ) {

    unlockAudio().then(
      () => {

        document
          .querySelector(
            "#audio-gate"
          )
          .classList
          .add(
            "hidden"
          );


        startNote(
          note
        );

      }
    );

  }

  else {

    startNote(
      note
    );

  }


  return false;

}


/* ==================================================
   KEY RELEASED
================================================== */

function keyReleased() {

  const released =
    key.toUpperCase();


  const note =
    notes.find(
      n =>
        n.key === released
    );


  if (
    note
  ) {

    stopNote(
      note
    );

  }


  return false;

}


/* ==================================================
   CLICKING PADS ALSO WORKS
================================================== */

function mousePressed() {

  if (
    !audioReady
  ) {

    return;

  }


  notes.forEach(
    note => {

      const d =
        dist(
          mouseX,
          mouseY,
          note.x,
          note.y
        );


      if (
        d < 50
      ) {

        synth.play(
          note.note,
          0.55,
          0,
          0.35
        );


        createBloom(
          note
        );


        createShockwave(
          note
        );


        createParticles(
          note
        );


        console.log(
          "Triggered tile:",
          note.key
        );

      }

    }
  );

}


/* ==================================================
   RESPONSIVE
================================================== */

function windowResized() {

  resizeCanvas(
    windowWidth,
    windowHeight
  );

}
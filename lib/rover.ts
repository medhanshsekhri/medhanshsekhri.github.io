import type { Project } from "./projects";

/**
 * The obstacle-avoiding rover. Kept out of projects.ts because of the code
 * snippets, which are copied from rover_v9_6.ino ("// ..." marks skipped lines).
 *
 * The title is a working name. To change it, edit `title` and `slug` here.
 */
export const ROVER: Project = {
  slug: "obstacle-avoiding-rover",
  title: "Obstacle-Avoiding Rover",
  date: "",
  summary:
    "Four-wheel rover that finds its own way with one ultrasonic sensor.",
  description:
    "A four-wheel rover that finds its own way with a single ultrasonic sensor. It drives straight until something is in the way, looks both ways, and takes the side with more room.",
  outcome:
    "Reached the end of a hallway, turned itself round and drove straight back.",
  headings: ["Challenge", "What I Did", "Result"],
  challenge:
    "One sensor, no map, and no way to measure how far it has turned. Every turn has to be checked against what the sensor can see.",
  approach:
    "Took the first build apart and rebuilt it. Did the wiring, soldering and power, ran the floor tests and decided how it should behave. The code was co-made with Claude.",
  result:
    "Drives a hallway to the door, turns round and comes straight back. Two weaknesses are still open and listed below.",
  tech: [
    "Arduino UNO",
    "C++",
    "HC-SR04",
    "SG90 Servo",
    "L298N",
    "3S LiPo",
    "Embedded Systems",
  ],
  photos: [],
  gaps: {
    photos: [
      "Photo 1: front, three-quarter view",
      "Photo 2: from above, wiring visible",
      "Photo 3: on the floor, mid-run",
    ],
    video: "Main video: all three scenarios stitched together",
    github: "GitHub link goes here once the rover repo exists",
  },
  scenarios: [
    {
      kind: "Navigating",
      title: "Hallway and back",
      body: "Drives straight to the door, turns itself round and drives back. Shows it can hold a line and get out of a dead end.",
      diagram: "hallway",
    },
    {
      kind: "Deciding",
      title: "Picks the open side",
      body: "Blocked in front, with a box on one side. It looks right, looks left and takes the side with more room.",
      diagram: "open-side",
    },
    {
      kind: "Reacting",
      title: "Surprise box",
      body: "A box goes down in its path mid-run. It stops about 50 cm short, turns away and drives on.",
      diagram: "surprise-box",
    },
  ],
  issues: [
    {
      title: "It drove into angled walls",
      problem:
        "Sound bounces straight back off a wall it faces square on, but skids away off one at an angle. No echo came back, so the rover read a wall as open road and once pushed against it for about 6 seconds.",
      fix:
        "“No echo” is no longer trusted on its own. After a turn it checks both front corners, and eases away if a wall is close on either side.",
      source: "turnToOpenRoad()",
      code: `if (ahead > OPEN_DIST) {
  rightCorner = lookAt(90 - PEEK_ANGLE);
  leftCorner  = lookAt(90 + PEEK_ANGLE);
  centreNeck();
}
// ...
} else if (leftCorner < CORNER_NEAR) {
  smallTurn(false);   // ease right
}`,
    },
    {
      title: "The same turn never came out the same",
      problem:
        "Turns were timed. The same 470 milliseconds turned it anywhere from about 75° to 130°, so a U-turn could finish facing a wall.",
      fix:
        "It stopped using the clock to decide when a turn is done. It spins until the sensor gets two readings in a row with nothing within 150 cm.",
      source: "spinToOpen()",
      code: `int d = pingOnce();
if (d == 0 || d > OPEN_DIST) {
  openCount++;
} else {
  openCount = 0;
}
if (openCount >= 2 &&
    millis() - start >= minMs) break;`,
    },
    {
      title: "It looked around too much",
      problem:
        "One version stopped and scanned nine directions before choosing where to go. In a hallway test it still hadn’t made it back after more than 30 seconds.",
      fix:
        "It drives straight and only looks when something is in the way: once right, once left, then it takes the side with more room. If they are about equal, it picks either.",
      source: "loop()",
      code: `int right = lookAt(20);
int left  = lookAt(160);
centreNeck();

bool goLeft = (left > right);
if (abs(left - right) < 10) {
  goLeft = (random(2) == 0);
}`,
    },
    {
      title: "A motor driver smoked",
      problem:
        "The left driver smoked and the battery wires got hot. The most likely cause was braking at full power, which pushes a large current through the driver. A power joint had failed too, so I can’t be certain.",
      fix:
        "I redid the power joint. In the code, braking is gentler, speed is capped at 150 out of 255, and the motors shut off after 60 seconds or if it stays stuck.",
      source: "setSides(), loop()",
      code: `left = constrain(left, 0, MAX_PWM);
right = constrain(right, 0, MAX_PWM);
// ...
if (millis() > MAX_RUN_MS) {
  shutDown("run time is up");
}`,
    },
  ],
  specs: [
    ["Controller", "Arduino UNO R3"],
    ["Drive", "4 geared DC motors, one per wheel"],
    ["Motor drivers", "2 × L298N, one per side"],
    ["Sensor", "1 × HC-SR04 ultrasonic on an SG90 servo"],
    ["Battery", "3S LiPo, 11.1 V, 2200 mAh"],
    ["Speed cap", "150 / 255 PWM, cruises at 85"],
    ["Slows, then stops", "90 cm, then 50 cm from a wall"],
    ["Safety cut-off", "60 s, or if it stays stuck"],
    ["Code", "C++ (Arduino)"],
    ["Size and weight", "[TO MEASURE]"],
  ],
  limits: [
    "It can miss thin objects or clip them with a corner, because the one sensor looks out from the middle. The next step is a small sensor on each front corner.",
    "After a left turn it can end up running along the skirting board, which slows it down.",
  ],
  credit:
    "Code co-made with Claude, Anthropic’s AI model. Build, wiring, testing and design decisions by Medhansh Sekhri.",
};

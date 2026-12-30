import type { Project } from "./projects";

/**
 * The obstacle-avoiding rover. Kept out of projects.ts because of the code
 * snippets, which are copied from rover_v9_7.ino ("// ..." marks skipped lines).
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
    "Worked in 5 out of 5 runs in each final test: the hallway, a box on the left, a box on the right, and a surprise box.",
  headings: ["Challenge", "What I Did", "Result"],
  challenge:
    "One sensor, no map, and no way to measure how far it has turned. Every turn has to be checked against what the sensor can see.",
  approach:
    "Took the first build apart and rebuilt it. Did the wiring, soldering and power, ran the floor tests and decided how it should behave. The code was co-made with Claude.",
  result:
    "Drives a hallway to the door, turns round and comes straight back. With clear space on the open side, it also turns away from boxes, including one put down mid-run. Three weaknesses are still open and listed below.",
  tech: [
    "Arduino UNO",
    "C++",
    "HC-SR04",
    "SG90 Servo",
    "L298N",
    "3S LiPo",
    "Embedded Systems",
  ],
  photos: [
    {
      src: "/rover_angle.webp",
      alt: "The rover from the front at an angle, with the ultrasonic sensor on its servo at the nose",
    },
    {
      src: "/rover_top.webp",
      alt: "The rover from above, showing the Arduino, the two motor drivers and the wiring",
    },
    {
      src: "/rover_left.webp",
      alt: "The rover from the side, with the sensor at the left end",
    },
  ],
  spin: {
    dir: "/rover-spin",
    count: 48,
    width: 925,
    height: 545,
    alt: "The rover on a turntable",
  },
  video: {
    src: "/rover_demo.mp4",
    poster: "/rover_demo_poster.webp",
    label: "all three problems, one after the other",
    caption:
      "The gold trail and the OPEN and BLOCKED areas were drawn on in editing to show what the rover is doing. They aren’t live sensor data. The video has no sound.",
  },
  github: "https://github.com/medhanshsekhri/obstacle-avoiding-rover",
  scenarios: [
    {
      kind: "Navigating",
      title: "Hallway and back",
      body: "Drives straight to the door, turns itself round and drives back. Shows it can hold a line and get out of a dead end.",
      result: "5 out of 5 runs worked",
      diagram: "hallway",
    },
    {
      kind: "Deciding",
      title: "Picks the open side",
      body: "Blocked in front, with a box on one side. It looks right, looks left and turns to the open side.",
      result: "5 out of 5 with the box on the left, 5 out of 5 on the right",
      diagram: "open-side",
    },
    {
      kind: "Reacting",
      title: "Surprise box",
      body: "A box goes down in its path mid-run. It stops about 50 cm short, turns away and drives on.",
      result: "5 out of 5 runs worked",
      diagram: "surprise-box",
    },
  ],
  issues: [
    {
      title: "It drove into angled walls",
      problem:
        "Sound bounces straight back off a wall it faces square on, but skids away off one at an angle. No echo came back, so the rover read a wall as open road and once pushed against it for about 6 seconds.",
      fix:
        "“No echo” is no longer trusted on its own. After a turn it checks both front corners, and turns away if there’s a wall across one of them.",
      source: "turnToOpenRoad()",
      code: `if (ahead > OPEN_DIST) {
  rightCorner = lookAt(90 - CHECK_ANGLE);
  leftCorner  = lookAt(90 + CHECK_ANGLE);
  centreNeck();
}
// ...
} else if (rightCorner < CORNER_NEAR) {
  turnAwayFrom(false);
} else if (leftCorner < CORNER_NEAR) {
  turnAwayFrom(true);
}`,
    },
    {
      title: "The same turn never came out the same",
      problem:
        "Turns were timed. The same 470 milliseconds turned it anywhere from about 75° to 130°. Later, with the battery at 11.5 V, a short 160 millisecond correction didn’t move the wheels at all, and about 5 out of 5 hallway runs failed.",
      fix:
        "The sensor now decides when a turn is done, with a time limit only as a backup. For a correction, it points the sensor at the wall and turns until the wall is out of view. On the next version, 5 out of 5 hallway runs worked.",
      source: "turnAwayFrom()",
      code: `startSpin(!wallOnLeft);
unsigned long start = millis();
while (millis() - start < MAX_ALIGN_MS) {
  delay(PING_GAP);
  int d = pingOnce();
  if (d == 0 || d > CORNER_NEAR) break;
}
// ...
brakeAll();`,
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
      source: "brakeAll(), setSides(), loop()",
      code: `// v9.1 forced the enable pins to 255 here:
// that dumped full shorting current through
// the L298N on every stop. removed.
void brakeAll() {
  brakeMotor(BL_A, BL_B);
  // ...
  delay(BRAKE_TIME);
  stopAll();
}
// ...
left = constrain(left, 0, MAX_PWM);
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
    ["Code", "C++ (Arduino), version 9.7"],
    ["Size (L × W × H)", "about 25 × 15 × 10 cm"],
    ["Weight, ready to drive", "805 g with both batteries"],
  ],
  limits: [
    "It needs clear space on the open side. In an earlier, tighter box layout, the same code backed up and spun instead of turning cleanly.",
    "It can miss thin objects or clip them with a corner, because the one sensor looks out from the middle. The next step is a small sensor on each front corner.",
    "It has no map, so once it turns away from something it carries on in the new direction. It doesn’t find its way back to its old path.",
  ],
  credit:
    "Code co-made with Claude, Anthropic’s AI model. Build, wiring, testing and design decisions by Medhansh Sekhri.",
};

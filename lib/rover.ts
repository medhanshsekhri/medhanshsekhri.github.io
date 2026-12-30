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
    "Autonomous four-wheel rover that navigates by ultrasonic time-of-flight ranging.",
  description:
    "An autonomous four-wheel rover that navigates by ultrasonic time-of-flight ranging. A servo-mounted HC-SR04 measures clearance on each side, and the control logic turns towards the side with more room.",
  outcome:
    "Navigates a hallway and back, and turns away from obstacles, including one introduced mid-run.",
  intro: [
    "An autonomous four-wheel rover that navigates by ultrasonic time-of-flight ranging. Its HC-SR04 sensor emits 40 kHz sound pulses, and an Arduino UNO converts each echo’s return time into a distance using the speed of sound. With no radio, GPS or camera, it needs no external signal and no light, which suits enclosed spaces where GPS is unreliable.",
    "A servo sweeps the sensor to compare clearance on each side. When an obstacle comes within 50 cm, the control logic brakes, selects the side with more clearance and turns under live sensor feedback until the path ahead reads clear.",
  ],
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
  },
  github: "https://github.com/medhanshsekhri/obstacle-avoiding-rover",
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
      body: "Blocked in front, with a box on one side. It looks right, looks left and turns to the open side.",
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
      title: "Angled walls returned no echo",
      problem:
        "Sound deflected off angled walls, so the rover read a missing echo as open space and drove into the wall.",
      fix: "After each turn it checks both front corners before it accepts the path as clear.",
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
      title: "Timed turns were inconsistent",
      problem:
        "The same 470 ms turn ranged from roughly 75° to 130°, and shorter corrections sometimes didn’t move the wheels at all.",
      fix: "Turns are now closed-loop: the rover rotates until the sensor reads clear, with a time limit as backup.",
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
      title: "Nine-point scanning was too slow",
      problem:
        "Scanning nine directions at each stop left a hallway run unfinished after 30 seconds.",
      fix: "It now compares two readings, one per side, and takes the side with more clearance.",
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
      title: "Motor driver overheated",
      problem:
        "The left L298N smoked. Full-power braking was the most likely cause, though a power joint had also failed.",
      fix: "Reworked the joint, softened the braking, capped motor PWM at 150/255 and added a 60-second cut-off.",
      source: "brakeAll(), setSides(), loop()",
      code: `// v9.1 forced the enable pins to 255 here:
// that dumped full shorting current through
// the L298N on every stop. removed.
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
    ["Size (L × W × H)", "25 × 15 × 10 cm"],
    ["Weight, ready to drive", "805 g with both batteries"],
  ],
  limits: [
    "It needs clear space on the open side. In an earlier, tighter box layout, the same code backed up and spun instead of turning cleanly.",
    "It can miss thin objects or clip them with a corner, because the one sensor looks out from the middle. The next step is a small sensor on each front corner.",
    "It has no map, so once it turns away from something it carries on in the new direction. It doesn’t find its way back to its old path.",
  ],
  credit: "Code co-made with Claude.",
};

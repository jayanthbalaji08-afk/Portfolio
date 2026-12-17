// ─────────────────────────────────────────────────────────────
//  Single place to edit all portfolio content.
//  Anything left empty ("" or []) is shown as "not added yet" in the UI —
//  nothing is invented. Fill these in and the site updates itself.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Jayanth Balaji',
  fullName: 'Jayanth Balaji M C',
  role: 'Electronics and Communication Engineering',
  intro:
    'Engineering student building hardware that works outside the datasheet — custom PCBs, robots and drones.',
  degree: 'B.E. Electronics and Communication Engineering',
  institution: 'Kumaraguru College of Technology',
  interests: [
    'Embedded Systems',
    'Robotics',
    'Internet of Things',
    'PCB Design',
    'Autonomous Systems',
    'Drone Technology',
  ],
  // Put your resume at  public/resume.pdf
  resume: `${import.meta.env.BASE_URL}resume.pdf`,
  email: 'jayanthbalaji08@gmail.com',
  linkedin: 'https://www.linkedin.com/in/jayanth-balaji-794049353/',
  github: 'https://github.com/jayanthbalaji08-afk',
}

export type Project = {
  id: string
  title: string
  short: string
  description: string
  tech: string[]
  hardware: string[]
  images: string[] // e.g. '/projects/aeroresq/1.jpg'
  github: string
  docs: string
  role?: string // your contribution
  tag?: string // short name shown on the pedestal
  features?: string[]
  howItWorks?: string[]
  hideMedia?: boolean // hide images/links blocks when there are none
  boards?: Project[] // a collection page: each entry opens as its own board page
}

// Only facts implied by each project title are pre-filled.
// Add real specifications, images and links here.
export const projects: Project[] = [
  {
    id: 'aeroresq',
    title: 'Autonomous VTOL',
    short: 'Autonomous VTOL Search and Rescue Drone',
    description: 'Autonomous VTOL drone built for search and rescue missions.',
    tech: [],
    hardware: [],
    images: [],
    github: '',
    docs: '',
  },
  {
    id: 'pid-line',
    title: 'PID Line Following Robot',
    short: 'Closed-loop line tracking',
    description: 'Line following robot that uses PID control to track the line.',
    tech: ['PID control'],
    hardware: [],
    images: [],
    github: '',
    docs: '',
  },
  {
    id: 'door-lock',
    title: 'IC-Based Digital Door Lock',
    short: 'A 4-digit door lock built from decade counter ICs, logic gates, JK flip-flops and a 555 timer alarm, designed and simulated in Falstad',
    description:
      'I designed a digital door lock using only logic ICs. It uses four decade counters, one for each digit of the code. The correct code is 7-7-7-7: each counter must be set to 7. The Q7 output of each counter feeds AND gates, so the door opens only when all four digits are correct. If even one digit is wrong, the door stays locked and a 555 timer circuit triggers the alarm. JK flip-flops hold the lock and alarm states. The circuit was designed in the Falstad Circuit Simulator.',
    howItWorks: [
      'Input switches advance each decade counter',
      'Q7 of all four counters is combined through AND gates',
      'All four digits correct (7-7-7-7) opens the door',
      'Any wrong digit keeps the door locked and sounds the alarm via the 555 timer',
      'JK flip-flops store the lock/alarm state',
    ],
    tech: ['Sequential digital logic', 'Falstad Circuit Simulator'],
    hardware: [
      'Decade counter ICs',
      'AND and NOT logic gates',
      'JK flip-flops',
      '555 timer (astable) used as the alarm',
      'Resistors, capacitors, switches and LED indicators',
    ],
    images: [],
    github: 'https://github.com/jayanthbalaji08-afk/IC-Based-Digital-Door-Lock',
    docs: '',
    hideMedia: true,
  },
  {
    id: 'rescue-quad',
    title: 'Autonomous Search-and-Rescue Quadcopter',
    short: 'Autonomous quadcopter that maps, avoids obstacles and detects humans',
    description:
      'A team project to build a fully autonomous quadcopter for search and rescue. The Cube Orange flight controller handles stable flight, while a Raspberry Pi 5 with a Hailo AI HAT runs the perception stack. The drone builds a map of its environment using LiDAR-based SLAM, avoids obstacles in real time, and uses an on-board machine learning model to detect humans. When a person is detected, the drone sends the location coordinates to the ground station.',
    role: 'I worked on the ROS part of the system, mainly obstacle avoidance: processing the YDLIDAR X4 scan data in ROS and making the drone detect and avoid obstacles autonomously during flight.',
    tech: ['ROS 2 Jazzy', 'RTAB-Map SLAM', 'LiDAR obstacle avoidance (VFH planner)', 'MAVROS', 'PX4 OFFBOARD mode', 'YOLOv8s person detection', 'Python'],
    hardware: [
      'Cube Orange+ (PX4) on an S500 frame',
      'Raspberry Pi 5',
      'Hailo-8L AI accelerator',
      'YDLIDAR X2 (X4 firmware)',
      'Logitech C310 camera',
    ],
    features: [
      'Fully autonomous flight',
      'LiDAR SLAM with RTAB-Map (ICP lidar odometry and loop closure)',
      '8 m lidar obstacle map with obstacle distances pinned in cm',
      'LiDAR-based obstacle avoidance (my contribution): VFH planner that re-plans within 300 cm and keeps a 150 cm gap at the propeller tips',
      'On-board person detection with tracking on the Hailo accelerator (YOLOv8s)',
      'Each detected person is geotagged with GPS and sent to QGroundControl',
      'Web control panel and live person dashboard',
    ],
    images: [
      `${import.meta.env.BASE_URL}projects/rescue-quad/drone.jpg`,
      `${import.meta.env.BASE_URL}projects/rescue-quad/dashboard.png`,
      `${import.meta.env.BASE_URL}projects/rescue-quad/control_panel.png`,
      `${import.meta.env.BASE_URL}projects/rescue-quad/camera_lidar_overlay.jpg`,
    ],
    github: 'https://github.com/jayanthbalaji08-afk/-Autonomous-quad-drone',
    docs: '',
    hideMedia: true,
  },
  {
    id: 'maze-robot',
    title: 'ROS 2 Maze Robot with SLAM',
    short: 'A two-wheel robot designed in CAD and simulated in Gazebo that maps a maze using LiDAR and SLAM Toolbox, with live visualization in RViz',
    description:
      'I designed a two-wheel robot in CAD and brought it into ROS 2 as a URDF/xacro model with a LiDAR and a camera. I built a 5 x 5 maze with start and end pads in Gazebo Sim and drive the robot with a custom keyboard control window (drive.py) that has obstacle-stop protection and shows live position and distance to the end pad. While the robot drives, SLAM Toolbox reads the LiDAR scans and wheel odometry to build a map, which I watch grow live in RViz and save as a map file and SLAM session.',
    role: 'I did the whole project myself: CAD design, URDF modelling, maze world, launch files, driving control and SLAM setup.',
    tech: ['ROS 2 Jazzy', 'Gazebo Sim (Harmonic)', 'SLAM Toolbox', 'RViz2', 'ros_gz_bridge', 'URDF/xacro', 'Python', 'Fusion 360'],
    hardware: [],
    features: [
      'Custom robot designed in Fusion 360 and converted to a URDF/xacro model',
      'Gazebo Sim maze with start and end markers',
      'LiDAR and camera simulated and bridged to ROS 2 with ros_gz_bridge',
      'SLAM Toolbox mapping with live view in RViz',
      'Custom arrow-key driving window with obstacle stop and live coordinates',
      'Map saving (occupancy grid and SLAM session files)',
    ],
    images: [],
    github: 'https://github.com/jayanthbalaji08-afk/ros2-maze-slam-robot',
    docs: '',
    hideMedia: true,
  },
  {
    id: 'pcb',
    title: 'Custom PCB Designs',
    short: 'My board designs, each with its own page',
    description:
      'All of the circuit boards I have designed, collected in one place. Open a board to see its renders, specifications, hardware and source files. New boards are added here as I finish them.',
    tech: ['KiCad'],
    hardware: [],
    images: [],
    github: '',
    docs: '',
    hideMedia: true,
    boards: [
      {
        id: 'stm32-fc',
        tag: 'Flight Controller',
        title: 'Custom STM32 Flight Controller PCB',
        short: 'A 50 x 50 mm, 4-layer flight controller built around the STM32H743, designed in KiCad',
        description:
          'I designed a custom flight controller board from scratch. It is built around the STM32H743VIT6 and carries its own MPU-6000 IMU, BMP280 barometer, microSD black box, USB-C and an on-board 5 V / 9 V BEC, so no separate power board is needed. I drew the schematics across eight sheets, laid out and routed the 4-layer board, and generated the fabrication files. The board has not been assembled or flight-tested yet.',
        role: 'I did the whole design myself: schematic, component selection, 4-layer PCB layout and routing, and fabrication outputs.',
        tech: ['KiCad 9', 'STM32H743 (Cortex-M7)', '4-layer PCB layout', 'SPI / I2C / UART / USB', 'Power design (buck BEC)'],
        hardware: [
          'STM32H743VIT6 (LQFP-100)',
          'MPU-6000 IMU',
          'BMP280 barometer',
          'microSD socket (black box logging)',
          'USB-C with USBLC6-2SC6 ESD protection',
          '2x AP63200 buck converters (5 V and 9 V BEC, 2 A)',
          'AP7361C-33E 3.3 V regulator',
          'JST-SH connectors: ESC, VTX, GPS, telemetry, receiver, lidar, SWD',
        ],
        features: [
          '50 x 50 mm, 4 layers, 130 components, 4 mounting holes',
          'UART 1, 3, 4, 6 and 8, I2C1 and SWD programming header',
          'Eight-pin ESC connector and three servo PWM outputs (S9-S11)',
          'GPS, telemetry, receiver, VTX and lidar / optical sensor ports',
          'Buzzer and addressable LED strip outputs',
          'Final DRC: 0 unconnected items (silkscreen warnings only)',
        ],
        images: [
          `${import.meta.env.BASE_URL}projects/pcb/fc-iso.jpg`,
          `${import.meta.env.BASE_URL}projects/pcb/fc-top.jpg`,
          `${import.meta.env.BASE_URL}projects/pcb/fc-bottom.jpg`,
        ],
        github: 'https://github.com/jayanthbalaji08-afk/STM32-Flight-Controller',
        docs: '',
        hideMedia: true,
      },
      {
        id: 'buck-5v',
        tag: '5V 3A Buck',
        title: '5 V 3 A Buck Converter PCB',
        short: 'A tiny 30.6 x 11.2 mm buck converter that steps 7-25 V down to 5 V at up to 3 A, designed in KiCad',
        description:
          'I designed a compact step-down power board around the AP63300 synchronous buck regulator. It takes 7-25 V on one JST-XH connector and delivers a regulated 5 V at up to 3 A on another. A 158 k / 30.1 k feedback divider sets the output voltage, and a 6.8 uH inductor with 10 uF input and 2x 22 uF output capacitors completes the power stage. I drew the schematic, laid out and routed the 2-layer board and generated the fabrication files. The board has not been assembled or tested yet.',
        role: 'I did the whole design myself: schematic, component selection, 2-layer PCB layout and routing, and fabrication outputs.',
        tech: ['KiCad 9', 'Buck converter design', '2-layer PCB layout', 'Power electronics'],
        hardware: [
          'AP63300WU-7 synchronous buck regulator',
          '6.8 uH power inductor (Sunlord SWPA5040S)',
          '10 uF input and 2x 22 uF output capacitors',
          '158 k / 30.1 k feedback divider (5 V output)',
          '2x JST-XH 2-pin connectors (input and output)',
        ],
        features: [
          '7-25 V input, regulated 5 V output at up to 3 A',
          '30.6 x 11.2 mm, 2 layers, 11 components',
          'Input and output on keyed JST-XH connectors',
          'Final DRC: 0 violations, 0 unconnected items',
        ],
        images: [
          `${import.meta.env.BASE_URL}projects/pcb/buck-iso.jpg`,
          `${import.meta.env.BASE_URL}projects/pcb/buck-top.jpg`,
          `${import.meta.env.BASE_URL}projects/pcb/buck-bottom.jpg`,
        ],
        github: 'https://github.com/jayanthbalaji08-afk/Buck-Converter-5V-3A',
        docs: '',
        hideMedia: true,
      },
    ],
  },
]

export const skillGroups = [
  { id: 'embedded', title: 'Embedded Systems', items: ['STM32', 'ESP32', 'Arduino'] },
  { id: 'prog', title: 'Programming', items: ['C', 'C++', 'Python'] },
  { id: 'pcb', title: 'PCB Design', items: ['KiCad', 'EasyEDA'] },
  { id: 'robotics', title: 'Robotics', items: ['ROS 2', 'Gazebo', 'Fusion 360'] },
  { id: 'design', title: 'Design', items: ['3D CAD', 'PCB Layout', 'Circuit Design'] },
]

export const sections = ['home', 'about', 'projects', 'skills', 'contact'] as const
export const sectionLabels = ['Home', 'About', 'Projects', 'Skills', 'Contact']

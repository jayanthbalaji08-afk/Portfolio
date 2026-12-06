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
    'Engineering student building hardware that works outside the datasheet — embedded firmware, custom PCBs, robots and drones.',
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
  features?: string[]
  howItWorks?: string[]
  hideMedia?: boolean // hide images/links blocks when there are none
}

// Only facts implied by each project title are pre-filled.
// Add real specifications, images and links here.
export const projects: Project[] = [
  {
    id: 'aeroresq',
    title: 'AeroResQ',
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
    tech: ['ROS 2', 'SLAM', 'LiDAR obstacle avoidance', 'Human-detection ML model'],
    hardware: ['Cube Orange (PX4)', 'Raspberry Pi 5 + Hailo AI HAT', 'YDLIDAR X4', 'Telemetry link to ground station'],
    features: [
      'Fully autonomous flight',
      'Real-time SLAM mapping',
      'LiDAR-based obstacle avoidance (my contribution)',
      'On-board human detection on the Hailo accelerator',
      'Automatic transmission of detected-human coordinates to the ground station',
    ],
    images: [],
    github: '',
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
    title: 'Custom Electronics and PCB Designs',
    short: 'Board design collection',
    description: 'Collection of custom electronics and PCB designs.',
    tech: ['PCB Layout'],
    hardware: [],
    images: [],
    github: '',
    docs: '',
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

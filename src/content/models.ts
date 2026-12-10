import type { PartInfo, ProjectModel } from '../types/model'

const part = (
  id: string,
  name: string,
  kind: string,
  description: string,
  specs: [string, string][] = [],
): PartInfo => ({ id, name, kind, description, specs })

const esp32Parts: PartInfo[] = [
  part(
    'module',
    'ESP32-WROOM-32',
    'module',
    'The Wi-Fi + Bluetooth system-on-module that runs the firmware.',
    [
      ['size', '18 × 25.5 × 3.1 mm'],
      ['cpu', 'dual-core Xtensa LX6'],
      ['clock', 'up to 240 MHz'],
      ['flash', '4 MB (typical)'],
    ],
  ),
  part(
    'shield',
    'RF shield',
    'module',
    'Metal can over the ESP32 chip and its SPI flash.',
    [['job', 'blocks RF interference']],
  ),
  part(
    'antenna',
    'PCB antenna',
    'module',
    'A meandered trace printed on the module itself.',
    [
      ['band', '2.4 GHz'],
      ['type', 'meandered inverted-F'],
    ],
  ),
  part(
    'uart',
    'CP2102',
    'chip',
    'USB-to-UART bridge: how the laptop talks to the ESP32.',
    [
      ['package', 'QFN-28, 5 × 5 mm'],
      ['job', 'flashing + serial logs'],
    ],
  ),
  part(
    'ldo',
    'AMS1117-3.3',
    'chip',
    'Linear regulator that turns 5 V USB into 3.3 V.',
    [
      ['output', '3.3 V, up to 1 A'],
      ['package', 'SOT-223'],
    ],
  ),
  part('usb', 'micro-USB', 'connector', 'Power in and serial data.', [
    ['carries', '5 V + USB data'],
  ]),
  part(
    'buttons',
    'EN / BOOT',
    'input',
    'Two tactile switches beside the USB port.',
    [
      ['EN', 'resets the chip'],
      ['BOOT', 'holds GPIO0 low to flash'],
    ],
  ),
  part(
    'leds',
    'status LEDs',
    'indicator',
    'Small SMD LEDs next to the USB-UART chip.',
    [
      ['red', 'power'],
      ['blue', 'GPIO2'],
    ],
  ),
  part(
    'passives',
    'capacitors',
    'passive',
    'SMD ceramic capacitors that keep the supply clean.',
    [['job', 'decoupling']],
  ),
  part(
    'headers',
    'pin headers',
    'connector',
    'Breadboard-friendly pins along both long edges.',
    [
      ['pins', '2 × 15'],
      ['pitch', '2.54 mm'],
    ],
  ),
  part(
    'pcb',
    'DevKit board',
    'board',
    'Carrier board that routes everything together.',
    [
      ['size', '≈ 51 × 28 mm'],
      ['thickness', '1.6 mm'],
    ],
  ),
]

/** One 3D model per project, opened as `<project id>.3d`. Geometry lives in lib/three-d/models. */
/** The detailed front-left wheel of the Quantis car. */
const wheelParts: PartInfo[] = [
  part(
    'tyre',
    'slick tyre',
    'rubber',
    'No tread: grip comes from the rubber compound.',
    [
      ['tread', 'none (slick)'],
      ['diameter', '720 mm (2022+)'],
      ['stripe', 'shows the compound'],
    ],
  ),
  part(
    'rim',
    '18-inch rim',
    'wheel',
    'Low-profile wheel introduced with the 2022 rules.',
    [
      ['size', '18 in'],
      ['spokes', '10 in this model'],
    ],
  ),
  part(
    'nut',
    'centre-lock nut',
    'fastener',
    'One nut holds the wheel, so a stop takes seconds.',
    [['nuts per wheel', '1']],
  ),
  part(
    'brake',
    'brake disc',
    'brakes',
    'Carbon-carbon disc behind the spokes.',
    [
      ['material', 'carbon-carbon'],
      ['diameter', '328 mm (front, 2022+)'],
    ],
  ),
  part(
    'caliper',
    'brake caliper',
    'brakes',
    'Clamps the disc to slow the car.',
    [['pistons', 'up to 6 (rule limit)']],
  ),
  part(
    'hub',
    'hub / upright',
    'suspension',
    'Connects the wheel to the suspension.',
    [['job', 'carries the wheel bearing']],
  ),
]

export const projectModels: ProjectModel[] = [
  {
    projectId: 'ecobench',
    subtitle:
      'Solar and hand-crank charging bench. Explode it to pull out the ESP32.',
    view: { yaw: 0.75, pitch: 0.32 },
    parts: [
      part(
        'solar',
        'solar panel',
        'energy in',
        'Primary power: harvests clean energy during the day.',
        [
          ['rating', '300 W'],
          ['where', 'right half of the roof'],
        ],
      ),
      part(
        'roof',
        'roof sheet',
        'shelter',
        'Corrugated sheet that shades the seat.',
      ),
      part(
        'crank',
        'hand crank',
        'energy in',
        'Backup generator for cloudy days or night.',
        [
          ['makes', 'kinetic → electric'],
          ['gearing', 'custom'],
        ],
      ),
      part(
        'battery',
        'battery pack',
        'storage',
        'Stores energy from both sources.',
        [
          ['capacity', '1280 Wh'],
          ['chemistry', 'LiFePO4'],
        ],
      ),
      part(
        'controller',
        'IoT controller',
        'brain',
        'Enclosure for the ESP32 that logs both power sources.',
        [['logs', 'battery level + generation']],
      ),
      part(
        'dashboard',
        'web dashboard',
        'software',
        'Live data from both power sources, in real time.',
        [['stack', 'React, FastAPI, Supabase']],
      ),
      part(
        'ports',
        'charging ports',
        'energy out',
        'Where people plug in their phones.',
        [['use', 'public mobile charging']],
      ),
      part(
        'cabinet',
        'cabinet',
        'structure',
        'Holds the electronics and doubles as a desk.',
      ),
      part('seat', 'seat', 'structure', 'Slatted metal seat.'),
      part(
        'frame',
        'frame',
        'structure',
        'Steel posts that carry the roof and solar panel.',
      ),
      ...esp32Parts,
    ],
    kit: {
      title: 'esp32 board, explode to see',
      partIds: esp32Parts.map((p) => p.id),
    },
  },
  {
    projectId: 'quantis-f1',
    subtitle: 'Predicting the 2026 championship',
    view: { yaw: -2.35, pitch: 0.3 },
    parts: [
      part(
        'floor',
        'floor + plank',
        'aero',
        'The flat underside. Most of the downforce comes from air sped up beneath it.',
        [['plank', 'wears away if the car runs too low']],
      ),
      part(
        'chassis',
        'monocoque + nose',
        'structure',
        'Carbon survival cell the driver sits in, with the nose bolted to the front.',
        [['material', 'carbon fibre composite']],
      ),
      part(
        'sidepods',
        'sidepods',
        'cooling',
        'Hold the radiators; their shape steers air to the back of the car.',
        [['inlets', 'one each side']],
      ),
      part(
        'power-unit',
        'power unit',
        'engine',
        'A 1.6 L V6 turbo hybrid. From 2026, close to half its power is electric.',
        [
          ['engine', '1.6 L V6 turbo'],
          ['2026 split', 'about 50% electric'],
          ['fuel', '100% sustainable'],
        ],
      ),
      part(
        'driver',
        'driver',
        'cockpit',
        'Helmet and visor. The predictor weighs driver form race by race.',
        [['in the model', 'driver form feature']],
      ),
      part(
        'halo',
        'halo + mirrors',
        'safety',
        "Titanium hoop over the cockpit that protects the driver's head.",
        [['required', 'since 2018']],
      ),
      part(
        'front-wing',
        'front wing',
        'aero',
        'Main plane and flaps; sets how air flows over the rest of the car.',
        [['elements', '3 in this model']],
      ),
      part(
        'rear-wing',
        'rear wing',
        'aero',
        'Main plane, flap and beam wing. The flap opens on straights to cut drag.',
        [['elements', 'main, flap, beam']],
      ),
      part(
        'suspension',
        'suspension',
        'chassis',
        'Wishbones and pushrods that link each wheel to the chassis.',
        [['layout', 'double wishbone, pushrod']],
      ),
      part(
        'wheels',
        'other wheels',
        'rubber',
        'The three plain wheels. The front-left one comes apart when you explode the car.',
        [['rims', '18 in']],
      ),
      ...wheelParts,
    ],
    kit: {
      title: 'front-left wheel, explode to see',
      partIds: wheelParts.map((p) => p.id),
    },
  },
  {
    projectId: 'hackathons-ph',
    subtitle: 'Hackathons across the Philippines',
    view: { yaw: 0.3, pitch: 0.95 },
    parts: [
      part(
        'sea',
        'archipelago',
        'map',
        '7,641 islands; this model keeps the main ones.',
        [['outlines', 'simplified by hand']],
      ),
      part('luzon', 'Luzon', 'region', 'Browse events by region, then city.', [
        ['filter', 'region → city'],
      ]),
      part(
        'visayas',
        'Visayas',
        'region',
        'Browse events by region, then city.',
        [['filter', 'region → city']],
      ),
      part(
        'mindanao',
        'Mindanao',
        'region',
        'Browse events by region, then city.',
        [['filter', 'region → city']],
      ),
      part(
        'pins',
        'event pins',
        'events',
        'Each pin stands for a hackathon listing.',
        [
          ['data', 'Supabase, PostgreSQL'],
          ['note', 'pin spots are illustrative'],
        ],
      ),
      part(
        'teams',
        'team finder',
        'feature',
        'Find teammates or join an existing team.',
        [['ui', 'Next.js, React']],
      ),
      part(
        'digest',
        'weekly digest',
        'feature',
        'A weekly email of nearby events.',
        [
          ['email', 'Resend'],
          ['automation', 'n8n'],
        ],
      ),
    ],
  },
  {
    projectId: 'budget-tracker',
    subtitle: 'Expenses in, AI insights out',
    view: { yaw: 0.45, pitch: 0.18 },
    parts: [
      part(
        'wallet',
        'wallet',
        'web app',
        'The app itself: log and review spending.',
        [
          ['ui', 'React'],
          ['api', 'Python, Flask'],
        ],
      ),
      part('cards', 'expenses', 'data', 'Weekly and monthly expenses.', [
        ['tracks', 'weekly + monthly'],
        ['store', 'PostgreSQL'],
      ]),
      part('report', 'PDF report', 'export', 'The exported spending report.', [
        ['format', 'PDF'],
      ]),
      part(
        'insights',
        'AI insights',
        'ai',
        'Spending insights written into the PDF.',
        [['model', 'Gemini API']],
      ),
    ],
  },
  {
    projectId: 'portfolio-website',
    subtitle: 'This site, its own layout, exploded',
    view: { yaw: 0.5, pitch: 0.28 },
    parts: [
      part('shell', 'app shell', 'layout', 'The grid that holds every pane.', [
        ['stack', 'React, TypeScript, Vite'],
      ]),
      part(
        'topbar',
        'top bar',
        'layout',
        'Launcher, file path, clock and plain-view toggle.',
      ),
      part('explorer', 'explorer', 'pane', 'File tree that opens tabs.'),
      part('editor', 'editor', 'pane', 'Tabs and page views.', [
        ['motion', 'Framer Motion'],
      ]),
      part(
        'terminal',
        'terminal',
        'pane',
        'Commands, history and the landing banner.',
      ),
      part('profile', 'profile', 'pane', 'Photo, socials and theme switcher.', [
        ['styling', 'Tailwind CSS'],
      ]),
      part(
        'launcher',
        'launcher',
        'overlay',
        'Ctrl+Space fuzzy search over files, themes and actions.',
      ),
      part('byte', 'Byte', 'assistant', 'The mascot that answers questions.', [
        ['brain', 'Gemini API + approved facts'],
      ]),
    ],
  },
]

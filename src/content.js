/*
  Everything you will want to edit lives in this file.

  ── Images ──────────────────────────────────────────────
  Every image slot below has `src: null`, which draws an empty frame.
  Put a file next to index.html (for example assets/brand-01.jpg) and set
  src: 'assets/brand-01.jpg'. Frames: 'arch', 'cameo', 'heart', 'doily',
  'taped', 'plain'. ratio is width/height of the picture, e.g. '4/5'.

  ── 3D keys ─────────────────────────────────────────────
  Each key is modelled in code. To swap in your own model, export a .glb with:
    origin at the collar (where the bow meets the shaft),
    the shaft pointing down -Y, the bit sticking out toward +X,
    about 1.9 units from the top of the bow to the tip.
  Then set model: 'assets/keys/my-key.glb' (and modelScale if needed).

  ── Doors ───────────────────────────────────────────────
  SCENE.doorArt can point at a square image to engrave onto the heart's doors.
*/

export const SITE = {
  owner: 'HYEIN CHOI',
  role: 'Graphic & digital designer', // sample
  year: '2026',
  email: 'hello@yourname.com',        // sample
  instagram: '@yourname'              // sample
};

export const SCENE = {
  doorArt: null, // e.g. 'assets/door-art.png' (3D heart only)
  // Centre heart as an image (2.5D). Use a PNG with a transparent background and a transparent opening;
  // the doors, hinges and keyhole are fitted to the opening automatically. Set to null for the 3D heart.
  heartImage: null,     // e.g. 'assets/heart-frame.png' for the image heart
  heartWidth: 4.25,     // width of the image in scene units
  heartCenterY: -0.05,  // vertical position of the image centre
  heartTint: 0.28       // pink-silver tint over the image, 0 for the image's own colour
};

const img = (frame, ratio, caption) => ({ src: null, alt: '', frame, ratio, caption });
const body = 'Two or three sentences about the brief, how you approached it and what came out of it. Keep it short and let the images carry the rest.';

export const KEYS = [
  {
    id: 'brand-design',
    numeral: 'I',
    title: 'Brand Design',
    keyName: 'Couronne',
    model: null,
    modelScale: 1,
    statement: 'Identity systems, logotypes, packaging and the guidelines that hold them together.',
    projects: [
      { title: 'Project title', meta: [['Client', 'Client name'], ['Year', '2026'], ['Role', 'Brand identity']], text: body,
        images: [img('arch', '4/5', 'Key visual'), img('cameo', '4/5', 'Logotype detail'), img('taped', '3/2', 'Packaging')] },
      { title: 'Project title', meta: [['Client', 'Client name'], ['Year', '2025'], ['Role', 'Packaging']], text: body,
        images: [img('plain', '16/10', 'System overview'), img('heart', null, 'Seal or monogram'), img('doily', '1/1', 'Material close-up')] },
      { title: 'Project title', meta: [['Client', 'Client name'], ['Year', '2024'], ['Role', 'Guidelines']], text: body,
        images: [img('taped', '4/5', 'Guideline spread'), img('arch', '3/4', 'Application'), img('cameo', '1/1', 'Detail')] }
    ]
  },
  {
    id: 'visual-design',
    numeral: 'II',
    title: 'Visual Design',
    keyName: 'Atelier',
    model: null,
    modelScale: 1,
    statement: 'Posters, editorial layouts, campaign imagery and art direction for print and screen.',
    projects: [
      { title: 'Project title', meta: [['Client', 'Client name'], ['Year', '2026'], ['Role', 'Art direction']], text: body,
        images: [img('plain', '3/4', 'Campaign visual'), img('doily', '1/1', 'Detail'), img('arch', '4/5', 'Alternate')] },
      { title: 'Project title', meta: [['Client', 'Client name'], ['Year', '2025'], ['Role', 'Editorial design']], text: body,
        images: [img('taped', '3/2', 'Spread'), img('heart', null, 'Cover detail'), img('taped', '4/5', 'Page')] },
      { title: 'Project title', meta: [['Client', 'Client name'], ['Year', '2024'], ['Role', 'Poster']], text: body,
        images: [img('arch', '2/3', 'Poster'), img('cameo', '4/5', 'Type detail'), img('plain', '1/1', 'In situ')] }
    ]
  },
  {
    id: 'digital-experience',
    numeral: 'III',
    title: 'Digital Experience',
    keyName: 'Filigrane',
    model: null,
    modelScale: 1,
    statement: 'Websites, app interfaces, motion and interactive pieces, from first sketch to shipped screen.',
    projects: [
      { title: 'Project title', meta: [['Client', 'Client name'], ['Year', '2026'], ['Role', 'Web design']], text: body,
        images: [img('plain', '16/10', 'Desktop screen'), img('arch', '9/16', 'Mobile screen'), img('cameo', '1/1', 'Interaction detail')] },
      { title: 'Project title', meta: [['Client', 'Client name'], ['Year', '2025'], ['Role', 'App UI']], text: body,
        images: [img('taped', '9/16', 'Onboarding'), img('heart', null, 'Icon'), img('taped', '9/16', 'Main screen')] },
      { title: 'Project title', meta: [['Client', 'Client name'], ['Year', '2024'], ['Role', 'Motion']], text: body,
        images: [img('doily', '1/1', 'Still frame'), img('plain', '16/9', 'Sequence'), img('arch', '4/5', 'Storyboard')] }
    ]
  },
  {
    id: 'about-me',
    numeral: 'IV',
    title: 'About Me',
    keyName: 'Signature',
    type: 'about',   // opens the About Me page below instead of a work page
    model: null,
    modelScale: 1
  }
];

// About Me page. Everything here is a placeholder to replace with your own details.
export const ABOUT = {
  photo: null,                  // e.g. 'assets/profile.jpg'
  signature: 'Hyein Choi',
  intro: "Hello, I'm Hyein Choi. Write three or four sentences here: where you're based, how long you've been designing, what kind of work you love, and what people can expect when they work with you.", // sample
  skills: [
    { short: 'Ps', name: 'Photoshop', level: 0.9 },
    { short: 'Ai', name: 'Illustrator', level: 0.85 },
    { short: 'Ae', name: 'After Effects', level: 0.7 },
    { short: 'Fg', name: 'Figma', level: 0.85 }
  ],
  education: [ // sample
    { from: '2020.03', to: '2024.02', title: 'University name', detail: 'Major, degree' },
    { from: '2017.03', to: '2020.02', title: 'School or course name', detail: 'Programme' }
  ],
  experience: [ // sample
    { from: '2025.01', to: 'Present', title: 'Role title', org: 'Studio or company name', text: 'One line about what you designed and for whom.' },
    { from: '2024.03', to: '2024.12', title: 'Role title', org: 'Studio or company name', text: 'One line about what you designed and for whom.' },
    { from: '2023.06', to: '2023.12', title: 'Internship', org: 'Studio or company name', text: 'One line about what you designed and for whom.' }
  ],
  interests: ['Fashion', 'Beauty', 'BX Design'],
  contact: [ // sample
    ['Email', SITE.email],
    ['Phone', '+82 10-0000-0000'],
    ['Instagram', SITE.instagram],
    ['Based in', 'City, Country']
  ]
};

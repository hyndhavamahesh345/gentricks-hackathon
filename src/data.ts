export const EVENT = {
  name: 'Gentricks Online Hackathon',
  date: '22 Jan 2027',
  startsAt: '2027-01-22T00:00:00+05:30',
  endsAt: '2027-01-23T00:00:00+05:30',
  /** New registrations stop at this moment. Anyone already on the payment step can still finish. */
  registrationClosesAt: '2027-01-22T00:00:00+05:30',
  /** The same moment in words, for the page. Change both together. */
  registrationLastDay: '21 Jan',
  registrationDeadline: '21 Jan 2027 at 11:59 pm IST',
  fee: 99,
};

export const isRegistrationOpen = () => Date.now() < Date.parse(EVENT.registrationClosesAt);

export const WHATSAPP_URL = 'https://chat.whatsapp.com/F6F4Z2NukhG52S7xP9on9J';
export const MAIN_SITE = 'https://gentricks.in';
export const SUPPORT_EMAIL = 'support@gentricks.in';
export const INSTAGRAM_URL = 'https://www.instagram.com/gentricks__/';
export const LINKEDIN_URL = 'https://www.linkedin.com/company/gentricks/';

export const navLinks = [
  { label: 'About', href: '#about' },
  { label: 'Tracks', href: '#tracks' },
  { label: 'Schedule', href: '#schedule' },
  { label: 'Challenges', href: '#challenges' },
  { label: 'Prizes', href: '#prizes' },
  { label: 'FAQ', href: '#faq' },
];

export const sponsors = [
  { name: 'CodeCrafters', href: 'https://codecrafters.io', logo: '/codecrafters-logo.png' },
  { name: 'Graphify', href: 'https://graphify.com/', logo: '' },
];

export const audience = [
  { title: 'Students', copy: 'College students who want to build a real project and ship it with peers.' },
  { title: 'Developers', copy: 'Frontend, backend, AI and full-stack engineers turning ideas into working code.' },
  { title: 'Entrepreneurs', copy: 'Early founders testing a product idea and looking for co-builders.' },
];

export const tracks = [
  {
    label: 'Track 1',
    name: 'Build your own system',
    copy: 'Any original software product: web or mobile apps, AI/ML tools, developer utilities, SaaS or automation that solves a real problem.',
    tags: ['Web & mobile', 'AI / ML', 'Dev tools', 'Automation'],
  },
  {
    label: 'Track 2 · Sponsor track',
    name: 'Graphify track',
    copy: 'Build a software product or system powered by Graphify. Software only; hardware and physical prototypes aren’t included.',
    tags: ['Graphify', 'Software only'],
  },
];

/** Each challenge runs from `opens` until `closes`, both in IST. */
export const challenges = [
  {
    name: 'Fix an app you use',
    platform: 'Instagram',
    dates: '21–27 Dec',
    opensOn: '21 Dec',
    opens: '2026-12-21T00:00:00+05:30',
    closes: '2026-12-28T00:00:00+05:30',
    copy: 'Pick an app you use every day and post one thing you’d change about it. A sketch, screenshot or short reel all work.',
  },
  {
    name: 'Meet the team',
    platform: 'LinkedIn',
    dates: '28 Dec – 3 Jan',
    opensOn: '28 Dec',
    opens: '2026-12-28T00:00:00+05:30',
    closes: '2027-01-04T00:00:00+05:30',
    copy: 'Introduce yourself or your team, and the kind of software you like building.',
  },
  {
    name: 'A problem worth solving',
    platform: 'LinkedIn',
    dates: '4–10 Jan',
    opensOn: '4 Jan',
    opens: '2027-01-04T00:00:00+05:30',
    closes: '2027-01-11T00:00:00+05:30',
    copy: 'Share a real problem you’ve noticed and how software could help fix it.',
  },
  {
    name: '30-second build',
    platform: 'Instagram',
    dates: '11–17 Jan',
    opensOn: '11 Jan',
    opens: '2027-01-11T00:00:00+05:30',
    closes: '2027-01-18T00:00:00+05:30',
    copy: 'Post a short reel of something you’ve built, or the setup you’ll build on.',
  },
];

/** "How it runs": the timeline lights up each stage once its `from` time passes. */
export const schedule = [
  { title: 'Register', when: `Until ${EVENT.registrationLastDay}`, from: '2026-12-15T00:00:00+05:30', copy: 'Claim a pass for your team of 1 to 5 members.' },
  { title: 'Warm up', when: '21 Dec – 17 Jan', from: challenges[0].opens, copy: 'Take on optional weekly challenges on Instagram and LinkedIn.' },
  { title: 'Build and submit', when: EVENT.date, from: EVENT.startsAt, copy: 'Ship your product online, then send a public GitHub repo and a working demo video.' },
  { title: 'Results', when: 'After judging', from: EVENT.endsAt, copy: 'Single-round judging, winners and certificates.' },
];

export const areChallengesOver = () => Date.now() >= Date.parse(challenges[challenges.length - 1].closes);

export const prizes = [
  { place: '1st', title: '2-year VIP CodeCrafters membership', copy: 'For every member of the winning team. Unlocks all CodeCrafters challenges.' },
  { place: '2nd', title: '1-year VIP CodeCrafters membership', copy: 'For every member of the second-place team.' },
  { place: '3rd', title: '6-month VIP CodeCrafters membership', copy: 'For every member of the third-place team.' },
];

export const recognition = [
  { title: 'Certificates for every valid submission', copy: 'Everyone who completes and submits a valid project gets an official certificate.' },
  { title: 'Top team certificates', copy: 'Standout teams picked after demos and judging get top-team recognition.' },
];

export const rules = [
  { title: 'Software only', copy: 'Only software systems and digital products are eligible. No hardware or physical prototypes.' },
  { title: 'Original work', copy: 'All code, designs and assets must be your team’s own, made for this hackathon.' },
  { title: 'Repo and demo video', copy: 'Every submission needs a public GitHub repository and a short working demo video.' },
  { title: 'Teams of 1–5 members', copy: 'Each team can have 1 to 5 members from anywhere in India.' },
  { title: 'One deadline', copy: `Projects must be submitted before the official deadline on ${EVENT.date}.` },
  { title: 'Code of conduct', copy: 'Respect participants, mentors and organisers. Harassment or plagiarism means disqualification.' },
];

export const faq = [
  { q: 'Who can take part?', a: 'Students, developers and early founders from anywhere in India. You don’t need to be from a particular college or city.' },
  { q: 'Can I take part alone?', a: 'Yes. Teams can have 1 to 5 members, so a team of 1 is fine.' },
  { q: 'How much does it cost?', a: '₹99 per person, paid by UPI when you register on this page.' },
  { q: 'When does registration close?', a: `On ${EVENT.registrationDeadline}, just before the hackathon day begins. You can’t register on ${EVENT.date}.` },
  { q: 'What do I need to submit?', a: 'A public GitHub repository and a short video showing your product working.' },
  { q: 'Can I build hardware?', a: 'No. Both tracks are for software systems and digital products only.' },
  { q: 'Will I get a certificate?', a: 'Yes, if you complete and submit a valid project. Top teams get an additional recognition certificate.' },
];

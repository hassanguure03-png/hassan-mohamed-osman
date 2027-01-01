/**
 * Everything about Hassan that appears on the site lives in this file.
 * `null` means "not supplied yet".
 */
export const site = {
  name: "Hassan Mohamed Osman",
  shortName: "Hassan Mohamed",
  role: "FullStack AI Engineer",
  description:
    "Portfolio of Hassan Mohamed Osman, a FullStack AI Engineer building intelligent, scalable and modern digital products.",
  statement:
    "I design and build intelligent, scalable digital products, bringing artificial intelligence, fullstack engineering and product development together.",
  availability: "Available for selected projects" as string | null,
  email: "hassanmohamedosman90@gmail.com",
  phone: "+252 61 9832898",

  /** The logo in the brand colours. The original file is /brand/logo.webp. */
  logo: { src: "/brand/logo-brand.webp", width: 600, height: 195 } as ImageAsset | null,
  /** The same logo for dark backgrounds, in the footer. */
  logoOnDark: { src: "/brand/logo-brand-dark.webp", width: 600, height: 195 } as ImageAsset | null,
  /** Shown in the About section. */
  portrait: { src: "/brand/portrait.jpg", width: 1024, height: 1280 } as ImageAsset | null,
  /** The same photo with its background removed, for the hero. */
  heroPortrait: { src: "/brand/portrait-cutout.webp", width: 1024, height: 1536 } as ImageAsset | null,

  social: {
    github: null as string | null,
    linkedin: null as string | null,
  },

  /**
   * True shows every piece of missing information as a labelled slot, which helps while filling the
   * site in. Keep it false on the live site, so visitors never meet an empty box or a dead button.
   */
  showPlaceholders: false,

  /** The invented projects, each badged "Sample project". Set to false once there are real ones. */
  showSampleProjects: true,
};

export type ImageAsset = { src: string; width: number; height: number };

export const navigation = [
  { label: "Home", href: "/", section: "home" },
  { label: "Work", href: "/#work", section: "work" },
  { label: "Projects", href: "/#projects", section: "projects" },
  { label: "About Me", href: "/#about", section: "about" },
  { label: "Contact", href: "/#contact", section: "contact" },
] as const;

/** From hassanmoha.netlify.app. Keep these true: update them as they change. */
export const stats = [
  { value: 6, label: "Years of experience" },
  { value: 50, label: "Projects completed" },
  { value: 35, label: "Clients served" },
];

/** From hassanmoha.netlify.app. Logos sit in /public/clients. */
export const clients: (ImageAsset & { name: string })[] = [
  { name: "Ogaal Solutions", src: "/clients/ogaal.webp", width: 437, height: 128 },
  { name: "Somali Surgical Society", src: "/clients/surgical.webp", width: 321, height: 320 },
  { name: "SICPA", src: "/clients/sicpa.webp", width: 460, height: 125 },
  { name: "Lunavita Hair Clinic", src: "/clients/lunavita.webp", width: 415, height: 320 },
  { name: "Somali Orthopaedic Association", src: "/clients/orthopaedic.webp", width: 396, height: 134 },
  { name: "SIDDO Bags", src: "/clients/siddo.webp", width: 92, height: 146 },
  { name: "Somali Life Savers Organization", src: "/clients/lifesavers.webp", width: 320, height: 320 },
  { name: "Bone Medical & Instrument Supplies", src: "/clients/bone.webp", width: 302, height: 65 },
  { name: "Dr. Ibrahim Garas", src: "/clients/garas.webp", width: 171, height: 78 },
];

export type Service = { title: string; description: string };

/** The "What I do" list, in order. Each one has an icon in src/components/work-section.tsx. */
export const services: Service[] = [
  {
    title: "Graphic Design",
    description: "Logos, brand visuals, posters and social media graphics that stay consistent everywhere.",
  },
  {
    title: "Video Editing",
    description: "Raw footage cut into clear, well-paced videos, with sound, colour and captions taken care of.",
  },
  {
    title: "Motion Graphics",
    description: "Animated logos, titles and explainers that make an idea easier to follow.",
  },
  {
    title: "Digital Marketing",
    description: "Campaigns and content planned for the people you want to reach, on the channels they use.",
  },
  {
    title: "UI/UX Design",
    description: "Interfaces for websites and apps, from first wireframe to finished screens, that are easy to use.",
  },
  {
    title: "Web Development",
    description: "Fast, responsive websites and web applications, built with modern tools and ready to grow.",
  },
  {
    title: "Multimedia Training",
    description: "Hands-on lessons in design, video and motion, for individuals and teams.",
  },
];

export const about = {
  heading: "Engineering, AI and product thinking, working as one",
  bio: [
    "I'm Hassan, a FullStack AI Engineer. I combine software engineering, artificial intelligence and product thinking to create digital products that are useful.",
    "I work across the whole product: the interface people touch, the systems behind it, and the intelligence in between.",
  ],
  expertise: [
    "LLM integrations and AI workflows",
    "Fullstack web applications",
    "API and database design",
    "Product design and delivery",
  ],
  /** Drafted from the brief. Edit so they sound like you. */
  philosophy: [
    {
      title: "Start from the problem",
      body: "The useful version of a product comes from understanding who it is for, before choosing how to build it.",
    },
    {
      title: "Use AI where it earns its place",
      body: "A model belongs in a feature when it makes that feature better for the person using it.",
    },
    {
      title: "Keep it simple enough to change",
      body: "Clear, typed, well-structured code lets a product keep improving after launch.",
    },
  ],
  /** From hassanmoha.netlify.app. */
  education: "Bachelor of Information Technology, with a focus on web development.",
  /** e.g. { period: "2024 to now", title: "Role", place: "Company" } */
  experience: [] as { period: string; title: string; place: string }[],
  /** e.g. "Shipped X, used by Y" */
  achievements: [] as string[],
};

export type Technology = { name: string; use: string; icon?: string };

/** Add a technology by adding a line; add a tab by adding a block. Icons sit in /public/tools. */
export const stack: { category: string; items: Technology[] }[] = [
  {
    category: "Adobe",
    items: [
      { name: "Photoshop", use: "Images and graphics", icon: "photoshop" },
      { name: "Illustrator", use: "Logos and illustration", icon: "illustrator" },
      { name: "Premiere Pro", use: "Video editing", icon: "premierepro" },
      { name: "After Effects", use: "Motion graphics", icon: "aftereffects" },
    ],
  },
  {
    category: "Frontend",
    items: [
      { name: "Next.js", use: "Application framework", icon: "nextjs" },
      { name: "React", use: "Interactive interfaces", icon: "react" },
      { name: "TypeScript", use: "Types, end to end", icon: "typescript" },
      { name: "Tailwind CSS", use: "Styling", icon: "tailwind" },
      { name: "shadcn/ui", use: "Component foundation" },
    ],
  },
  {
    category: "Backend",
    items: [
      { name: "Node.js", use: "Server-side JavaScript", icon: "nodejs" },
      { name: "Express.js", use: "REST APIs", icon: "express" },
      { name: "Server Components", use: "Rendering and data access", icon: "react" },
      { name: "Server Actions", use: "Mutations", icon: "nextjs" },
      { name: "Git", use: "Version control", icon: "git" },
    ],
  },
  {
    category: "Data",
    items: [
      { name: "Neon PostgreSQL", use: "Relational database" },
      { name: "Prisma ORM", use: "Schema and queries" },
      { name: "MongoDB", use: "Document database", icon: "mongodb" },
    ],
  },
];

/** The services that have projects. The dashboard and the site both group by these. */
export const projectServices = [
  {
    id: "graphic-design",
    title: "Graphic Design",
    description: "Logos, brand visuals, posters and social media graphics.",
  },
  {
    id: "motion-graphics",
    title: "Motion Graphics",
    description: "Animated logos, titles and explainers.",
  },
  {
    id: "video-editing",
    title: "Video Editing",
    description: "Clear, well-paced edits, with sound, colour and captions.",
  },
] as const;

export type ServiceId = (typeof projectServices)[number]["id"];
export const serviceIds = projectServices.map(({ id }) => id) as [ServiceId, ...ServiceId[]];
export const serviceTitle = (id: string | null) =>
  projectServices.find((service) => service.id === id)?.title ?? null;

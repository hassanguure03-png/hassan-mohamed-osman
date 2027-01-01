import { site } from "@/content/site";

const greeting = "Hello Hassan, I saw your portfolio and would like to talk about a project.";

/** Both links open with a first line already written, so the visitor only has to add to it. */
export const whatsappUrl = `https://wa.me/${site.phone.replace(/\D/g, "")}?text=${encodeURIComponent(greeting)}`;
export const emailUrl = `mailto:${site.email}?subject=${encodeURIComponent("A project to discuss")}`;
export const phoneUrl = `tel:${site.phone.replace(/\s/g, "")}`;

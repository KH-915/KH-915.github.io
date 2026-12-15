// Contact details and links. Replace the TODO values before deploying.
export const site = {
  name: "Khoi Cao",
  email: "kh915.dev@gmail.com",
  github: "https://github.com/KH-915",
  // Empty values hide their links. Fill them in to show them.
  linkedin: "https://linkedin.com/in/kh%C3%B4i-cao-anh-87a069448",
  cv: `${import.meta.env.BASE_URL}Khoi-Cao-CV.pdf`,
  timeZone: "Asia/Ho_Chi_Minh",
  // Formspree (or similar) endpoint. Leave empty to hide the form.
  formEndpoint: "",
};

export const sections = ["intro", "work", "about", "capabilities", "education", "services", "contact"] as const;
export type SectionId = (typeof sections)[number];

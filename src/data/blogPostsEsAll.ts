import { spanishInsightPosts, type SpanishBlogPost } from "./blogPostsEs";
import { b2bEditorialImages } from "./b2bEditorialImages";

const approvalWorkflowImage = b2bEditorialImages.find(
  (entry) => entry.placement === 8,
);

if (!approvalWorkflowImage) {
  throw new Error("Missing B2B editorial image placement 8");
}

const approvalWorkflowSourceSlug = approvalWorkflowImage.route.replace(
  /^\/blog\/|\/$/g,
  "",
);

export const approvalWorkflowPostEs: SpanishBlogPost = {
  slug: "flujo-de-aprobacion-de-contenido-y-memoria-de-marca",
  sourceSlug: approvalWorkflowSourceSlug,
  title:
    "Cómo un flujo de aprobación de contenido construye una memoria de marca más sólida",
  seoTitle:
    "Flujo de aprobación de contenido y memoria de marca con IA | Markethink",
  description:
    "Aprende cómo un flujo de aprobación de contenido convierte comentarios y revisiones en memoria de marca reutilizable para lograr mejores borradores y campañas consistentes.",
  excerpt:
    "La memoria de marca ayuda a tu empresa a dejar de repetir las mismas correcciones y usar cada revisión como una ventaja que mejora la siguiente campaña.",
  category: "Inteligencia de marca",
  publishedDate: "2026-08-12",
  updatedDate: "2026-12-15",
  readingTime: "7 min de lectura",
  author: {
    name: "Santiago Sosa",
    title: "Fundador de Markethink.ai",
  },
  image: approvalWorkflowImage.desktop,
  imageMobile: approvalWorkflowImage.mobile,
  imageThumbnail: approvalWorkflowImage.thumbnail,
  imageSharing: approvalWorkflowImage.sharing,
  imageAlt:
    "Escena editorial conceptual de una persona de marketing aprobando la dirección de una campaña durante un ensayo de lanzamiento.",
  keywords: [
    "flujo de aprobación de contenido",
    "memoria de marca",
    "inteligencia de marca",
    "marketing con IA",
    "aprobaciones de marketing",
    "retroalimentación de campañas",
  ],
  intro: [
    "La mayoría de los equipos de marketing no se frenan porque les falten opiniones. Se frenan porque esas opiniones nunca se convierten en memoria.",
  ],
  seoHubLink: {
    copy: "La memoria de marca es una de las razones por las que el marketing con IA funciona mejor dentro de un sistema:",
    anchor: "marketing con IA para pequeñas empresas y pymes",
    href: "/es/marketing-con-ia-para-pequenas-empresas/",
  },
  recommendedGuide: {
    copy: "Revisa cómo encajan las aprobaciones dentro del flujo completo de trabajo:",
    anchor: "guía práctica de marketing con IA para pequeñas empresas",
    href: "/es/blog/como-usar-la-ia-para-marketing-en-pequenas-empresas/",
  },
  sections: [],
  faq: [],
};

const retiredSpanishSlugs = new Set([
  "alternativas-a-una-agencia-de-marketing",
  "por-que-el-marketing-de-pequenas-empresas-se-detiene-en-la-tercera-semana",
  "como-ganar-mas-clientes-con-resenas-en-linea",
  "por-que-la-constancia-en-marketing-supera-perseguir-cada-nueva-herramienta-de-ia",
  "flujo-de-aprobacion-de-contenido-y-memoria-de-marca",
]);

export const allSpanishInsightPosts: SpanishBlogPost[] = [
  ...spanishInsightPosts.slice(0, 11),
  approvalWorkflowPostEs,
  ...spanishInsightPosts.slice(11),
].filter((post) => !retiredSpanishSlugs.has(post.slug));

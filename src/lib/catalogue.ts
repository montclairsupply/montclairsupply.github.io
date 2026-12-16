import catDrawing from "@/assets/cat-drawing.jpg";
import catOffice from "@/assets/cat-office.jpg";
import catSchool from "@/assets/cat-school.jpg";
import catStationery from "@/assets/cat-stationery.jpg";
import catStudy from "@/assets/cat-study.jpg";

export type Category = {
  slug: string;
  name: string;
  navLabel: string;
  blurb: string;
  image: string;
};

export const categories: Category[] = [
  {
    slug: "stationery",
    name: "Stationery & Writing",
    navLabel: "Stationery",
    blurb: "Pens, pencils, notebooks and paper chosen for how well they write and how long they last.",
    image: catStationery,
  },
  {
    slug: "drawing-technical",
    name: "Drawing & Technical Equipment",
    navLabel: "Drawing & Technical",
    blurb: "Drawing boards, instruments and accessories for precise technical and creative work.",
    image: catDrawing,
  },
  {
    slug: "school-education",
    name: "School & Education",
    navLabel: "School & Education",
    blurb: "Dependable essentials for the classroom, lecture hall and study desk.",
    image: catSchool,
  },
  {
    slug: "office-essentials",
    name: "Office Essentials",
    navLabel: "Office Essentials",
    blurb: "The everyday tools that keep a desk, a team and a workday in good order.",
    image: catOffice,
  },
  {
    slug: "study-organisation",
    name: "Study & Organisation",
    navLabel: "Study & Organisation",
    blurb: "Files, planners and storage to keep notes, projects and paperwork organised.",
    image: catStudy,
  },
];

export function findCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

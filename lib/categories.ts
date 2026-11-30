import type { DoodleName } from "@/lib/doodles";

export interface Category {
  /** Used in the URL: /shop?category=bicycles */
  slug: string;
  name: string;
  /** One short line under the name on the Home cards. */
  tagline: string;
  /**
   * Photo in public/images/categories.
   * Leave null until the photo exists: the card shows a drawn icon instead of a broken image.
   */
  image: string | null;
  /** Line icon (from the decor library) shown when there is no photo. */
  icon: DoodleName;
}

// The five main categories. Home, the footer, and (later) the shop filter all read this list.
// When the database exists, this becomes a Category table with the same fields.
export const categories: Category[] = [
  {
    slug: "bicycles",
    name: "Bicycles",
    tagline: "Road, mountain & city",
    image: "/images/categories/bikes.jpg",
    icon: "icon-bike",
  },
  {
    slug: "bicycle-parts",
    name: "Bicycle Parts",
    tagline: "Spare parts & components",
    image: "/images/categories/groupsets.jpg",
    icon: "icon-chain",
  },
  {
    slug: "accessories",
    name: "Accessories",
    tagline: "Lights, locks & bags",
    image: "/images/categories/accessories.jpg",
    icon: "icon-bottle",
  },
  {
    slug: "cycling-apparel",
    name: "Cycling Apparel",
    tagline: "Jerseys, shorts & gloves",
    image: null,
    icon: "icon-mountain",
  },
  {
    slug: "maintenance-tools",
    name: "Maintenance & Tools",
    tagline: "Care, lube & workshop tools",
    image: null,
    icon: "icon-gear",
  },
];

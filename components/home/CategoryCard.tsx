import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Doodle } from "@/components/shared/Doodle";
import { cn } from "@/lib/utils";
import { shopCategoryHref } from "@/lib/routes";
import type { Category } from "@/lib/categories";

interface CategoryCardProps {
  category: Category;
  className?: string;
}

export function CategoryCard({ category, className }: CategoryCardProps) {
  return (
    <Link
      href={shopCategoryHref(category.slug)}
      className={cn(
        "group flex flex-col overflow-hidden rounded-3xl border border-ink/5 bg-paper shadow-md transition-all duration-200 hover:-translate-y-1 hover:shadow-xl",
        className,
      )}
    >
      <div className="relative aspect-5/4 w-full overflow-hidden bg-ink-soft">
        {category.image ? (
          <Image
            src={category.image}
            alt={`${category.name} category`}
            fill
            sizes="(min-width: 1440px) 20vw, (min-width: 1024px) 352px, (min-width: 768px) 53vw, (min-width: 640px) 58vw, 74vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          // No photo yet: a dark scratched panel with the category's drawn icon.
          <div className="grain-ink flex h-full w-full items-center justify-center">
            <Doodle
              name={category.icon}
              className="relative z-10 w-2/5 text-brand-amber/70"
            />
          </div>
        )}
      </div>

      <div className="mt-auto flex flex-1 items-center justify-between gap-3 p-5 sm:p-6">
        <div className="min-w-0">
          <span className="block font-heading text-2xl font-bold uppercase leading-tight tracking-wide text-ink transition-colors group-hover:text-brand-amber">
            {category.name}
          </span>
          <span className="mt-1 block font-sans text-sm text-ink/60">
            {category.tagline}
          </span>
        </div>
        <ArrowRight className="h-6 w-6 shrink-0 text-brand-amber transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  );
}

import { Container } from "@/components/shared/Container";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Doodle } from "@/components/shared/Doodle";
import { InkSplatter } from "@/components/shared/InkSplatter";
import { CategoryCard } from "@/components/home/CategoryCard";
import { CategoryCarousel } from "@/components/home/CategoryCarousel";
import { categories } from "@/lib/categories";

export function FeaturedCategories() {
  return (
    <section className="grain-cream relative overflow-hidden bg-cream pb-28 pt-16 text-ink sm:pb-36 sm:pt-20">
      {/* Ink in the corners and margins. */}
      <InkSplatter
        tone="ink"
        variant={9}
        className="-left-12 top-4 w-72 opacity-60"
      />
      <InkSplatter
        tone="ink"
        variant={14}
        flip
        className="-right-16 bottom-24 w-72 opacity-60"
      />
      <InkSplatter
        tone="ink"
        variant={12}
        className="right-[30%] top-6 hidden w-20 opacity-80 lg:block"
      />

      {/* Doodles in the top and bottom bands, away from the cards. */}
      <Doodle
        name="crown-3"
        className="absolute right-[7%] top-10 hidden w-24 rotate-12 text-brand-amber lg:block"
      />
      <Doodle
        name="sparkle-1"
        className="absolute left-[46%] top-12 hidden w-8 text-brand-amber lg:block"
      />
      <Doodle
        name="tangle-1"
        className="absolute bottom-10 left-[5%] hidden w-44 lg:block"
      />
      <Doodle
        name="zigzag-3"
        className="absolute bottom-16 left-[42%] hidden w-44 text-brand-amber/80 lg:block"
      />
      <Doodle
        name="arrow-3"
        className="absolute bottom-12 right-10 hidden w-24 -rotate-12 lg:block"
      />
      <Doodle
        name="spiral-1"
        className="absolute left-[1%] top-[40%] hidden w-24 2xl:block"
      />

      <Container className="relative z-10">
        <div className="relative inline-block">
          <SectionHeading title="Featured Categories" color="amber" />
          <Doodle
            name="star-4"
            className="absolute -right-14 -top-5 w-12 rotate-12 text-brand-amber sm:-right-20 sm:w-16"
          />
          <Doodle
            name="sparkle-4"
            className="absolute -right-28 top-4 hidden w-8 text-brand-amber sm:block"
          />
        </div>

        <CategoryCarousel labels={categories.map((category) => category.name)}>
          {categories.map((category) => (
            <CategoryCard
              key={category.slug}
              category={category}
              className="w-full"
            />
          ))}
        </CategoryCarousel>
      </Container>
    </section>
  );
}

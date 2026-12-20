import Link from "next/link";
import type { CSSProperties } from "react";
import type { Category } from "@/lib/types";
import { CategoryGlyph } from "./category-glyph";
import { ArrowLeftIcon } from "./icons";

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/play?category=${category.id}`}
      className="category-card"
      style={{ "--accent": category.accent } as CSSProperties}
    >
      <span className="category-icon" aria-hidden="true">
        <CategoryGlyph categoryId={category.id} />
      </span>
      <span className="category-body">
        <span className="category-name">{category.name}</span>
        <span className="category-desc">{category.description}</span>
      </span>
      <span className="category-meta">
        <span className="category-count">{category.questionCount} سؤالًا</span>
        <ArrowLeftIcon className="category-arrow" />
      </span>
    </Link>
  );
}

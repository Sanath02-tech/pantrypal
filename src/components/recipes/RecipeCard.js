import Link from "next/link";
import Image from "next/image";

/** Card for a recipe from TheMealDB (has an image and an id). */
export default function RecipeCard({ recipe }) {
  return (
    <Link
      href={`/recipes/${recipe.idMeal}`}
      className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-stone-200 transition hover:-translate-y-0.5 hover:shadow-md dark:bg-stone-900 dark:ring-stone-800"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={recipe.strMealThumb}
          alt={recipe.strMeal}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition group-hover:scale-105"
        />
      </div>
      <p className="p-4 font-semibold leading-snug">{recipe.strMeal}</p>
    </Link>
  );
}

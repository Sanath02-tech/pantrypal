import { Suspense } from "react";
import Spinner from "@/components/ui/Spinner";
import RecipeDetail from "./RecipeDetail";

export default function RecipeDetailPage() {
  return (
    <Suspense fallback={<Spinner label="Loading recipe..." />}>
      <RecipeDetail />
    </Suspense>
  );
}

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { RecipeForm } from "@/components/recipe-form";
import { getCatalog } from "@/lib/data";
export default async function NewRecipe() {
  return (
    <>
      <Link href="/recettes" className="back-link">
        <ArrowLeft size={17} /> Nos recettes
      </Link>
      <div className="page-header">
        <h1>Nouvelle recette</h1>
      </div>
      <RecipeForm catalog={await getCatalog()} />
    </>
  );
}

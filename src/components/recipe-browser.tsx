"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { BookOpen, ChevronRight, CookingPot, Plus, Search } from "lucide-react";
import type { Recipe } from "@/lib/domain";
import { EmptyState } from "./ui";

function searchKey(value: string) {
  return value
    .trim()
    .toLocaleLowerCase("fr")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function RecipeBrowser({ recipes }: { recipes: Recipe[] }) {
  const [query, setQuery] = useState("");
  const search = searchKey(query);
  const visible = search
    ? recipes.filter((recipe) => searchKey(recipe.title).includes(search))
    : recipes;
  return (
    <>
      <div className="page-header">
        <h1>Nos recettes</h1>
        {recipes.length > 0 && (
          <Link href="/recettes/nouvelle" className="button button-primary">
            <Plus size={19} aria-hidden="true" /> Nouvelle recette
          </Link>
        )}
      </div>
      {recipes.length > 0 && (
        <div className="collection-toolbar">
          <label className="search-field">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              name="recette"
              autoComplete="off"
              aria-label="Rechercher une recette"
              placeholder="Titre de la recette…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <span className="collection-count" role="status" aria-atomic="true">
            {visible.length} recette{visible.length !== 1 ? "s" : ""}
          </span>
        </div>
      )}
      {!recipes.length ? (
        <EmptyState
          icon={BookOpen}
          title="Votre carnet est vide"
          action={
            <Link href="/recettes/nouvelle" className="button button-primary">
              <Plus size={18} aria-hidden="true" /> Nouvelle recette
            </Link>
          }
        >
          Ajoutez un plat pour garder ses ingrédients et les étapes de préparation.
        </EmptyState>
      ) : !visible.length ? (
        <EmptyState icon={Search} title="Aucune recette trouvée">
          Essayez une autre recherche.
        </EmptyState>
      ) : (
        <ul className="recipe-grid" role="list">
          {visible.map((recipe) => (
            <li key={recipe.id}>
              <Link className="recipe-card" href={`/recettes/${recipe.id}`}>
                <div className="recipe-cover" aria-hidden="true">
                  {recipe.photo_url ? (
                    <Image
                      unoptimized
                      src={recipe.photo_url}
                      alt=""
                      fill
                      sizes="(max-width: 400px) 64px, (max-width: 700px) 76px, 96px"
                    />
                  ) : (
                    <CookingPot size={27} strokeWidth={1.5} />
                  )}
                </div>
                <div className="recipe-card-body">
                  <h2>{recipe.title}</h2>
                  <p className="recipe-meta">
                    <span>
                      {recipe.servings} portion{recipe.servings !== 1 ? "s" : ""}
                    </span>
                    <span>
                      {recipe.ingredients.length} ingrédient
                      {recipe.ingredients.length !== 1 ? "s" : ""}
                    </span>
                  </p>
                  {recipe.ingredients.length > 0 && (
                    <p className="recipe-ingredients">
                      {recipe.ingredients
                        .slice(0, 3)
                        .map((ingredient) => ingredient.name)
                        .join(", ")}
                      {recipe.ingredients.length > 3 && "…"}
                    </p>
                  )}
                </div>
                <ChevronRight className="recipe-card-chevron" size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

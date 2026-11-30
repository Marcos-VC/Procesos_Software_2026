import { useEffect, useState } from "react";
import { api } from "../api";
import type { PantryItem, RecipeSuggestion } from "../types";
import { CheckIcon } from "./icons";

interface RecipeSuggestionsProps {
  userId: string;
  /** Existencias actuales: cuando cambian se vuelven a pedir las sugerencias (HU 4.2). */
  items: PantryItem[];
}

// Recetas que se pueden preparar (total o parcialmente) con la despensa y que respetan alergias y dieta (HU 4.2).
function RecipeSuggestions({ userId, items }: RecipeSuggestionsProps) {
  const [recipes, setRecipes] = useState<RecipeSuggestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Evita que una respuesta antigua pise a otra más reciente si se añade o quita algo seguido.
    let cancelled = false;
    api
      .getRecipeSuggestions(userId)
      .then((data) => {
        if (cancelled) return;
        setRecipes(data);
        setError(null);
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason instanceof Error ? reason.message : "Error inesperado");
      });
    return () => {
      cancelled = true;
    };
  }, [userId, items]);

  return (
    <section className="card p-4 sm:p-6" aria-label="Recetas sugeridas">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold tracking-wider text-muted uppercase">
            Ideas para cocinar
          </p>
          <h3 className="text-2xl font-bold text-secondary">Recetas con lo que tienes</h3>
        </div>
        {recipes && (
          <span className="rounded-full bg-primary-soft px-3.5 py-1 text-xs font-bold text-primary-dark">
            {recipes.length} {recipes.length === 1 ? "receta" : "recetas"}
          </span>
        )}
      </div>

      {error && (
        <p className="rounded-xl bg-primary-soft px-4 py-3 text-primary-dark" role="alert">
          {error}
        </p>
      )}

      {!error && recipes === null && <p className="text-sm text-muted">Buscando recetas...</p>}

      {!error && recipes?.length === 0 && (
        <p className="rounded-xl bg-surface px-4 py-6 text-center text-sm text-muted">
          No hay recetas con tus productos. Añade más ingredientes a tu despensa.
        </p>
      )}

      {!error && recipes && recipes.length > 0 && (
        <ul className="grid gap-3 lg:grid-cols-2">
          {recipes.map((recipe) => (
            <li key={recipe.id}>
              <article
                aria-label={recipe.name}
                className="grid h-full content-start gap-3 rounded-xl border border-line bg-surface/60 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <h4 className="font-display text-lg font-bold text-secondary">{recipe.name}</h4>
                  <span className="shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold text-secondary ring-1 ring-line">
                    {recipe.minutes} min
                  </span>
                </div>

                <div className="grid gap-1.5">
                  <p className="text-sm font-semibold text-ok">
                    Tienes {recipe.availableCount} de {recipe.totalCount} ingredientes
                  </p>
                  <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-ok"
                      style={{ width: `${(recipe.availableCount / recipe.totalCount) * 100}%` }}
                    />
                  </div>
                </div>

                <ul className="flex flex-wrap gap-2" aria-label={`Ingredientes de ${recipe.name}`}>
                  {recipe.ingredients.map((ingredient) =>
                    ingredient.available ? (
                      <li
                        key={ingredient.name}
                        className="inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-1 text-xs font-semibold text-ok"
                      >
                        <CheckIcon className="size-3.5 shrink-0" />
                        {ingredient.name}
                        <span className="sr-only"> (lo tienes)</span>
                      </li>
                    ) : (
                      <li
                        key={ingredient.name}
                        className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-xs text-muted ring-1 ring-line"
                      >
                        {ingredient.name}
                        <span className="font-semibold uppercase tracking-wide">Falta</span>
                      </li>
                    ),
                  )}
                </ul>

                <p className="text-sm leading-6 text-muted">{recipe.steps}</p>
              </article>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default RecipeSuggestions;

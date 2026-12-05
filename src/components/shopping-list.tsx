"use client";
import Link from "next/link";
import { useOptimistic, useState, useTransition } from "react";
import { CalendarPlus, Check, ShoppingBasket } from "lucide-react";
import { AISLES, formatAmount, type ShoppingItem, type ShoppingList } from "@/lib/domain";
import { setChecked } from "@/app/actions";
import { EmptyState, ErrorMessage } from "./ui";

function ShoppingRow({ item }: { item: ShoppingItem }) {
  const [checked, optimisticCheck] = useOptimistic(item.checked);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  return (
    <li className={`shopping-row ${checked ? "checked" : ""}`}>
      <label className="shopping-label">
        <input
          type="checkbox"
          checked={checked}
          disabled={pending}
          aria-label={`${item.name}, ${formatAmount(item.quantity, item.unit)}`}
          onChange={(event) => {
            const target = event.target.checked;
            setError("");
            startTransition(async () => {
              optimisticCheck(target);
              try {
                const result = await setChecked({
                  id: item.id,
                  listId: item.list_id,
                  checked: target,
                });
                if (!result.ok) setError(result.error);
              } catch {
                setError(
                  "Cet article n’a pas été enregistré. Vérifiez votre connexion et réessayez.",
                );
              }
            });
          }}
        />
        <span className="custom-checkbox" aria-hidden="true">
          {checked && <Check size={16} strokeWidth={3} />}
        </span>
        <span className="shopping-name">{item.name}</span>
        <span className="shopping-amount">{formatAmount(item.quantity, item.unit)}</span>
      </label>
      {error && <ErrorMessage>{error}</ErrorMessage>}
    </li>
  );
}
export function ShoppingListView({ list }: { list: ShoppingList | null }) {
  const checkedCount = list?.items.filter((item) => item.checked).length ?? 0;
  const total = list?.items.length ?? 0;
  const finished = total > 0 && checkedCount === total;
  return (
    <>
      <div className="page-header">
        <div>
          <h1>Les courses</h1>
          {list && (
            <p>
              {list.dish_count} plat{list.dish_count !== 1 ? "s" : ""} au menu
            </p>
          )}
        </div>
        {list && (
          <Link href="/preparer" className="button button-secondary">
            <CalendarPlus size={18} /> Préparer une nouvelle liste
          </Link>
        )}
      </div>
      {!list ? (
        <EmptyState
          icon={ShoppingBasket}
          title="Aucune liste de courses"
          action={
            <Link href="/preparer" className="button button-primary">
              <CalendarPlus size={18} /> Choisir les plats
            </Link>
          }
        >
          Ajoutez des recettes au menu pour préparer votre liste.
        </EmptyState>
      ) : total === 0 ? (
        <EmptyState icon={ShoppingBasket} title="Aucun article à acheter">
          La liste générée ne contient aucun ingrédient.
        </EmptyState>
      ) : (
        <>
          <div className={`shopping-progress ${finished ? "finished" : ""}`}>
            <div className="progress-copy">
              <span role="status" aria-atomic="true">
                {checkedCount} sur {total} articles cochés
              </span>
              {finished && <strong>Courses terminées</strong>}
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-label="Articles dans le caddie"
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={checkedCount}
            >
              <span style={{ transform: `scaleX(${checkedCount / total})` }} />
            </div>
          </div>
          <div className="aisle-grid">
            {AISLES.map((aisle) => {
              const items = list.items.filter((item) => item.aisle === aisle.id);
              if (!items.length) return null;
              const complete = items.filter((item) => item.checked).length;
              return (
                <section className="aisle-panel" key={aisle.id}>
                  <div className="aisle-header">
                    <h2>{aisle.name}</h2>
                    <span
                      className={complete === items.length ? "aisle-count complete" : "aisle-count"}
                    >
                      {complete}/{items.length}
                    </span>
                  </div>
                  <ul>
                    {items.map((item) => (
                      <ShoppingRow key={item.id} item={item} />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

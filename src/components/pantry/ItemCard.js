"use client";

import Link from "next/link";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { getCategory } from "@/lib/constants";
import { expiryText, getStatus } from "@/lib/utils";

const STATUS_TONE = { expired: "red", soon: "amber", fresh: "green" };
const STATUS_LABEL = { expired: "Expired", soon: "Use soon", fresh: "Fresh" };
const STATUS_BORDER = {
  expired: "border-l-red-500",
  soon: "border-l-amber-500",
  fresh: "border-l-emerald-500",
};

/** One pantry item. Actions are passed in as props so the parent decides what happens. */
export default function ItemCard({ item, onUsed, onWasted, compact = false }) {
  const { id, name, quantity, unit, category, storage, expiryDate, note } = item;
  const status = getStatus(item);
  const cat = getCategory(category);

  return (
    <Card className={`flex flex-col gap-3 border-l-4 ${STATUS_BORDER[status]}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="text-3xl" aria-hidden>
            {cat.icon}
          </span>
          <div>
            <h3 className="font-semibold leading-tight">{name}</h3>
            <p className="text-sm text-stone-500">
              {quantity} {unit} · {storage}
            </p>
          </div>
        </div>
        <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
      </div>

      <p className={`text-sm font-medium ${status === "expired" ? "text-red-600" : status === "soon" ? "text-amber-600" : "text-stone-600 dark:text-stone-400"}`}>
        ⏰ {expiryText(expiryDate)}
      </p>
      {!compact && note && <p className="text-sm italic text-stone-500">“{note}”</p>}

      {!compact && (
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          <Button size="sm" onClick={() => onUsed(id)} title="Mark as used up">
            ✅ Used
          </Button>
          <Button size="sm" variant="secondary" href={`/pantry/${id}`}>
            ✏️ Edit
          </Button>
          <Button size="sm" variant="ghost" onClick={() => onWasted(id)} title="Threw it away">
            🗑️ Wasted
          </Button>
        </div>
      )}
      {compact && (
        <Link href={`/pantry/${id}`} className="text-sm font-medium text-brand-600 hover:underline">
          Edit item →
        </Link>
      )}
    </Card>
  );
}

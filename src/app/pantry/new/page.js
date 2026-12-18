"use client";

import { useRouter } from "next/navigation";
import { usePantry } from "@/context/PantryContext";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Spinner from "@/components/ui/Spinner";
import ItemForm from "@/components/pantry/ItemForm";

export default function NewItemPage() {
  const router = useRouter();
  const { addItem, loaded } = usePantry();

  function handleSubmit(values) {
    addItem(values);
    router.push("/pantry");
  }

  // Render the form only in the browser, so date defaults use the visitor's "today".
  if (!loaded) return <Spinner />;

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Add item" subtitle="Tip: type a name and press “AI fill details” to auto-fill category and expiry." />
      <Card>
        <ItemForm onSubmit={handleSubmit} submitLabel="Add to pantry" onCancel={() => router.back()} />
      </Card>
    </div>
  );
}

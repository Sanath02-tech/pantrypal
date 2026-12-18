"use client";

import { useParams, useRouter } from "next/navigation";
import { usePantry } from "@/context/PantryContext";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import EmptyState from "@/components/ui/EmptyState";
import ItemForm from "@/components/pantry/ItemForm";

export default function EditItem() {
  const { id } = useParams();
  const router = useRouter();
  const { getItem, updateItem, removeItem, loaded } = usePantry();
  const item = getItem(id);

  if (!loaded) return <Spinner />;
  if (!item)
    return (
      <EmptyState icon="🤷" title="Item not found" description="It may have been used up or deleted.">
        <Button href="/pantry">Back to pantry</Button>
      </EmptyState>
    );

  function handleDelete() {
    if (window.confirm(`Delete ${item.name}?`)) {
      removeItem(item.id);
      router.push("/pantry");
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title={`Edit ${item.name}`}
        action={
          <Button variant="danger" size="sm" onClick={handleDelete}>
            Delete
          </Button>
        }
      />
      <Card>
        <ItemForm
          key={item.id}
          initialValues={{ ...item, quantity: String(item.quantity) }}
          submitLabel="Save changes"
          onCancel={() => router.back()}
          onSubmit={(values) => {
            updateItem(item.id, values);
            router.push("/pantry");
          }}
        />
      </Card>
    </div>
  );
}

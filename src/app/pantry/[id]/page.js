import { Suspense } from "react";
import Spinner from "@/components/ui/Spinner";
import EditItem from "./EditItem";

export default function EditItemPage() {
  return (
    <Suspense fallback={<Spinner />}>
      <EditItem />
    </Suspense>
  );
}

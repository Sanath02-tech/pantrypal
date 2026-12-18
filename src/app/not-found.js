import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";

export default function NotFound() {
  return (
    <EmptyState icon="🥲" title="Page not found" description="That page doesn't exist.">
      <Button href="/">Go home</Button>
    </EmptyState>
  );
}

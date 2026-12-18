import Card from "./Card";

const ACCENTS = {
  green: "text-emerald-600 dark:text-emerald-400",
  amber: "text-amber-600 dark:text-amber-400",
  red: "text-red-600 dark:text-red-400",
  violet: "text-violet-600 dark:text-violet-400",
};

export default function StatCard({ icon, label, value, accent = "green" }) {
  return (
    <Card className="flex items-center gap-4">
      <span className="text-3xl">{icon}</span>
      <div>
        <p className={`text-2xl font-bold ${ACCENTS[accent]}`}>{value}</p>
        <p className="text-sm text-stone-500">{label}</p>
      </div>
    </Card>
  );
}

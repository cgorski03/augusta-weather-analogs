import { Card, CardContent } from "#/components/ui/card";

export function StatCard({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <Card className="rounded-md border-border bg-card/95 shadow-[0_16px_40px_rgba(15,77,50,0.04)]">
      <CardContent className="px-4 py-4">
        <dt className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          {label}
        </dt>
        <dd className="mt-2 break-words text-sm leading-6 text-foreground">
          {value}
        </dd>
      </CardContent>
    </Card>
  );
}

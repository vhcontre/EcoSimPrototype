import React from "react";
import { Card, CardContent } from "./ui/card.jsx";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export default function KPIStat({ title, value, unit = "", delta, goodIsUp = true }) {
  const up = (delta || 0) >= 0;
  const good = goodIsUp ? up : !up;
  const DeltaIcon = up ? ArrowUpRight : ArrowDownRight;
  const deltaColor = good ? "text-emerald-600" : "text-rose-600";
  const bgTint = good ? "bg-emerald-50" : "bg-rose-50";

  return (
    <Card className="shadow-sm">
      <CardContent className="p-4">
        <div className="text-sm text-muted-foreground">{title}</div>
        <div className="flex items-baseline gap-2 mt-1">
          <div className="text-2xl font-semibold">
            {value}
            {unit && <span className="text-base font-normal text-muted-foreground ml-1">{unit}</span>}
          </div>
          {delta !== undefined && (
            <div className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded ${bgTint} ${deltaColor}`}>
              <DeltaIcon size={14} />
              <span>{delta > 0 ? "+" : ""}{delta}%</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
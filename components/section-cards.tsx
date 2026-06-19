import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";

export type StatCard = {
  label: string;
  value: string | number;
  footer: string;
  hint?: string;
  trend?: "up" | "down";
  trendLabel?: string;
  icon?: React.ComponentType<{ className?: string }>;
  accent?: "primary" | "accent" | "warning" | "neutral";
};

const ACCENT_STYLES = {
  primary: {
    icon: "bg-primary/12 text-primary ring-primary/20",
    card: "from-primary/8",
  },
  accent: {
    icon: "bg-accent/15 text-accent ring-accent/25",
    card: "from-accent/10",
  },
  warning: {
    icon: "bg-amber-500/12 text-amber-700 ring-amber-500/20 dark:text-amber-400",
    card: "from-amber-500/8",
  },
  neutral: {
    icon: "bg-muted text-muted-foreground ring-border/60",
    card: "from-muted/50",
  },
} as const;

type SectionCardsProps = {
  cards: StatCard[];
};

export function SectionCards({ cards }: SectionCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      {cards.map((card) => {
        const accent = ACCENT_STYLES[card.accent ?? "primary"];
        const Icon = card.icon;

        return (
          <Card
            key={card.label}
            className={cn(
              "@container/card border-border/70 bg-gradient-to-br to-card shadow-sm ring-1 ring-foreground/5",
              accent.card
            )}
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <CardDescription className="text-xs font-medium uppercase tracking-wide">
                    {card.label}
                  </CardDescription>
                  <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
                    {card.value}
                  </CardTitle>
                </div>
                {Icon ? (
                  <div
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-xl ring-1",
                      accent.icon
                    )}
                  >
                    <Icon className="size-5" />
                  </div>
                ) : null}
              </div>
              {card.trendLabel && (
                <CardAction>
                  <Badge
                    variant="outline"
                    className={cn(
                      "gap-1 border-border/70 bg-background/60",
                      card.trend === "down" && "text-amber-700 dark:text-amber-400"
                    )}
                  >
                    {card.trend === "down" ? <TrendingDownIcon /> : <TrendingUpIcon />}
                    {card.trendLabel}
                  </Badge>
                </CardAction>
              )}
            </CardHeader>
            <CardFooter className="flex-col items-start gap-1.5 border-t border-border/50 pt-4 text-sm">
              <div className="line-clamp-1 font-medium">{card.footer}</div>
              {card.hint && <div className="text-muted-foreground">{card.hint}</div>}
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}

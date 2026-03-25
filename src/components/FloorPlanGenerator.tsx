import { motion } from "framer-motion";
import { HousingRecommendation } from "@/lib/recommendations";

interface Props {
  result: HousingRecommendation;
  familySize: number;
  isElevated: boolean;
  isCompact: boolean;
}

interface Room {
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

function generateRooms(familySize: number, isElevated: boolean, isCompact: boolean): { rooms: Room[]; width: number; height: number; totalArea: number } {
  const sleepingCount = Math.ceil(familySize / 2);
  const baseUnit = isCompact ? 55 : 65;

  // Layout dimensions
  const totalW = isCompact ? 320 : 380;
  const totalH = isCompact ? 260 : 300;
  const margin = 8;
  const wallThick = 3;

  const rooms: Room[] = [];

  if (isElevated) {
    // Elevated layout: veranda at bottom
    const verandaH = 45;
    const mainH = totalH - verandaH - margin;

    // Living area - left side
    const livingW = totalW * 0.45;
    rooms.push({ label: "Living / Multi-purpose", x: margin, y: margin, w: livingW - wallThick, h: mainH * 0.6, color: "hsl(var(--primary) / 0.15)" });

    // Kitchen
    rooms.push({ label: "Kitchen", x: margin, y: margin + mainH * 0.6 + wallThick, w: livingW - wallThick, h: mainH * 0.4 - wallThick, color: "hsl(var(--secondary) / 0.2)" });

    // Sleeping areas - right side
    const sleepX = margin + livingW;
    const sleepW = totalW - livingW - margin * 2;
    const sleepH = (mainH - wallThick * (sleepingCount - 1)) / sleepingCount;
    for (let i = 0; i < sleepingCount; i++) {
      rooms.push({
        label: `Bedroom ${i + 1}`,
        x: sleepX,
        y: margin + i * (sleepH + wallThick),
        w: sleepW * 0.65,
        h: sleepH,
        color: "hsl(var(--primary) / 0.1)",
      });
    }

    // Toilet/utility
    rooms.push({ label: "Toilet / Utility", x: sleepX + sleepW * 0.65 + wallThick, y: margin, w: sleepW * 0.35 - wallThick, h: mainH, color: "hsl(var(--muted))" });

    // Veranda
    rooms.push({ label: "Veranda / Entry (Elevated)", x: margin, y: mainH + margin + wallThick, w: totalW - margin * 2, h: verandaH - wallThick, color: "hsl(var(--secondary) / 0.1)" });
  } else {
    // Standard layout
    const leftW = totalW * 0.5;
    const rightW = totalW - leftW - margin * 2;

    // Living area
    rooms.push({ label: "Living / Multi-purpose", x: margin, y: margin, w: leftW - wallThick, h: totalH * 0.55, color: "hsl(var(--primary) / 0.15)" });

    // Kitchen
    rooms.push({ label: "Kitchen", x: margin, y: margin + totalH * 0.55 + wallThick, w: leftW * 0.6, h: totalH * 0.45 - margin - wallThick, color: "hsl(var(--secondary) / 0.2)" });

    // Utility
    rooms.push({ label: "Toilet / Utility", x: margin + leftW * 0.6 + wallThick, y: margin + totalH * 0.55 + wallThick, w: leftW * 0.4 - wallThick * 2, h: totalH * 0.45 - margin - wallThick, color: "hsl(var(--muted))" });

    // Bedrooms
    const sleepH = (totalH - margin * 2 - wallThick * (sleepingCount)) / sleepingCount;
    for (let i = 0; i < sleepingCount; i++) {
      rooms.push({
        label: `Bedroom ${i + 1}`,
        x: margin + leftW,
        y: margin + i * (sleepH + wallThick),
        w: rightW,
        h: sleepH,
        color: "hsl(var(--primary) / 0.1)",
      });
    }
  }

  const totalArea = 200 + (familySize - 1) * 120;
  return { rooms, width: totalW, height: totalH, totalArea };
}

export default function FloorPlanGenerator({ result, familySize, isElevated, isCompact }: Props) {
  const { rooms, width, height, totalArea } = generateRooms(familySize, isElevated, isCompact);

  return (
    <div className="space-y-4">
      {/* SVG Floor Plan */}
      <div className="bg-card rounded-xl border border-border p-4 overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-lg mx-auto" style={{ minWidth: 300 }}>
          {/* Background */}
          <rect x="0" y="0" width={width} height={height} rx="6" fill="hsl(var(--background))" stroke="hsl(var(--border))" strokeWidth="2" />

          {/* Rooms */}
          {rooms.map((room, i) => (
            <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.08, duration: 0.4 }}>
              <rect x={room.x} y={room.y} width={room.w} height={room.h} rx="3" fill={room.color} stroke="hsl(var(--border))" strokeWidth="1.5" strokeDasharray={room.label.includes("Veranda") ? "4,3" : "none"} />
              <text x={room.x + room.w / 2} y={room.y + room.h / 2} textAnchor="middle" dominantBaseline="middle" className="text-[8px] font-medium" fill="hsl(var(--foreground))">{room.label}</text>
              {/* Dimension line */}
              <text x={room.x + room.w / 2} y={room.y + room.h / 2 + 11} textAnchor="middle" className="text-[6px]" fill="hsl(var(--muted-foreground))">{Math.round(room.w * totalArea / (width * 3))} sq ft</text>
            </motion.g>
          ))}

          {/* Door indicators */}
          <rect x={width / 2 - 12} y={height - 4} width="24" height="4" rx="1" fill="hsl(var(--primary))" opacity={0.6} />
          <text x={width / 2} y={height + 12} textAnchor="middle" className="text-[6px]" fill="hsl(var(--muted-foreground))">Entry</text>

          {/* North arrow */}
          <g transform={`translate(${width - 25}, 20)`}>
            <polygon points="0,12 5,0 10,12" fill="hsl(var(--primary))" opacity={0.5} />
            <text x="5" y="20" textAnchor="middle" className="text-[7px] font-bold" fill="hsl(var(--foreground))">N</text>
          </g>

          {/* Title */}
          <text x={width / 2} y={height + 26} textAnchor="middle" className="text-[7px]" fill="hsl(var(--muted-foreground))">Total Area: ~{totalArea} sq ft | {result.designType}</text>
        </svg>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-3 justify-center">
        {[
          { color: "bg-primary/15", label: "Living / Bedrooms" },
          { color: "bg-secondary/20", label: "Kitchen" },
          { color: "bg-muted", label: "Utility / Toilet" },
        ].map(item => (
          <div key={item.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <div className={`w-3 h-3 rounded-sm ${item.color} border border-border`} />
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}

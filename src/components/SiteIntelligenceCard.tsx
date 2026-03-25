import { motion } from "framer-motion";
import { MapPin, Mountain, Cloud, AlertTriangle, Lightbulb, Truck } from "lucide-react";
import { LocationData } from "@/lib/locationIntelligence";

interface Props {
  location: LocationData;
}

export default function SiteIntelligenceCard({ location }: Props) {
  const items = [
    { icon: MapPin, label: "Region", value: location.name, color: "primary" },
    { icon: Mountain, label: "Terrain", value: location.terrain, color: "secondary" },
    { icon: Cloud, label: "Climate", value: location.climate, color: "primary" },
    { icon: AlertTriangle, label: "Deployment Challenge", value: location.deploymentChallenge, color: "secondary" },
    { icon: Truck, label: "Transport Access", value: location.transportAccess, color: "primary" },
    { icon: Lightbulb, label: "Key Design Need", value: location.keyDesignNeed, color: "secondary" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-card rounded-xl p-5 shadow-card border border-border"
    >
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg gradient-hero flex items-center justify-center">
          <MapPin className="w-4 h-4 text-primary-foreground" />
        </div>
        <h3 className="font-display text-lg text-foreground">Selected Location Analysis</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 * i, duration: 0.3 }}
            className="flex items-start gap-3 bg-muted/50 rounded-lg p-3"
          >
            <div className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${item.color === "secondary" ? "gradient-sage" : "gradient-hero"}`}>
              <item.icon className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">{item.label}</div>
              <div className="text-sm font-medium text-foreground">{item.value}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-4 p-3 rounded-lg bg-primary/5 border border-primary/20"
      >
        <div className="flex items-center gap-2 mb-1">
          <Lightbulb className="w-4 h-4 text-primary" />
          <span className="text-sm font-medium text-foreground">Recommended Strategy</span>
        </div>
        <p className="text-sm text-muted-foreground">{location.designStrategy}</p>
      </motion.div>
    </motion.div>
  );
}

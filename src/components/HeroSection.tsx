import { motion } from "framer-motion";
import { Sparkles, MapPin, Leaf, IndianRupee, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  onStart: () => void;
}

const features = [
  { icon: MapPin, title: "Map-Based Intelligence", desc: "Select a location and auto-detect terrain, climate, and deployment challenges" },
  { icon: Leaf, title: "Sustainability Scoring", desc: "Evaluate environmental impact with local material optimization" },
  { icon: IndianRupee, title: "Cost Estimation", desc: "Detailed budget breakdowns for informed decision making" },
  { icon: Truck, title: "2D Floor Plans", desc: "Auto-generated modular housing layouts tailored to your site" },
];

export default function HeroSection({ onStart }: Props) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-hero flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-card" />
          </div>
          <span className="font-display text-xl text-foreground">AwaasAI</span>
        </div>
        <Button variant="outline" size="sm" onClick={onStart}>Get Started</Button>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-3xl text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              <Sparkles className="w-3.5 h-3.5" /> AI-Powered Housing Intelligence
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display leading-tight mb-6 text-foreground">
              Smart Housing for{" "}
              <span className="text-primary">Remote Communities</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-8">
              A location-aware AI housing planner that analyzes terrain, climate, and site conditions
              to recommend and visualize optimal prefabricated housing for tribal communities.
            </p>
            <Button size="lg" className="gradient-hero text-primary-foreground px-8 py-6 text-lg" onClick={onStart}>
              Start Assessment <Sparkles className="w-5 h-5 ml-2" />
            </Button>
          </motion.div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-6 pb-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <motion.div key={f.title}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
              className="bg-card rounded-xl p-5 shadow-card border border-border">
              <div className="w-10 h-10 rounded-lg gradient-sage flex items-center justify-center mb-3">
                <f.icon className="w-5 h-5 text-card" />
              </div>
              <h3 className="font-display text-foreground mb-1">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

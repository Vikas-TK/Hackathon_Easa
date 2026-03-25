import { motion } from "framer-motion";
import { Home, Layers, IndianRupee, Leaf, Truck, ArrowLeft, Download, MapPin, CheckCircle, Grid3X3, BarChart3, Zap, Shield, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HousingRecommendation, HousingInput } from "@/lib/recommendations";
import { LocationData } from "@/lib/locationIntelligence";
import FloorPlanGenerator from "@/components/FloorPlanGenerator";

interface Props {
  result: HousingRecommendation;
  input: HousingInput;
  location: LocationData | null;
  onReset: () => void;
  aiInsight?: string;
  aiLoading?: boolean;
}

const fadeIn = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.5 },
});

function ScoreRing({ score, label, size = 80 }: { score: number; label: string; size?: number }) {
  const r = size * 0.35;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="-rotate-90" viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="hsl(var(--secondary))" strokeWidth="6"
            strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
            className="transition-all duration-1000" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold text-foreground">{score}</span>
        </div>
      </div>
      <span className="text-xs text-muted-foreground text-center">{label}</span>
    </div>
  );
}

export default function RecommendationResults({ result, input, location, onReset, aiInsight, aiLoading }: Props) {
  const familySize = parseInt(input.familySize) || 4;
  const isElevated = result.designType.toLowerCase().includes("elevated") || result.designType.toLowerCase().includes("bamboo") || !!input.needFloodProtection;
  const isCompact = result.designType.toLowerCase().includes("steel") || result.designType.toLowerCase().includes("insulated") || !!input.needThermalInsulation;

  const sections = [
    // A. Location Summary
    location ? {
      icon: MapPin, title: "Selected Location Summary", color: "primary",
      content: (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: "Site", value: location.name },
            { label: "Terrain", value: location.terrain },
            { label: "Climate", value: location.climate },
            { label: "Elevation", value: location.elevation },
            { label: "Deploy Challenge", value: location.deploymentChallenge },
            { label: "Transport", value: location.transportAccess },
          ].map(item => (
            <div key={item.label} className="bg-muted/50 rounded-lg p-3">
              <div className="text-xs text-muted-foreground">{item.label}</div>
              <div className="text-sm font-medium text-foreground">{item.value}</div>
            </div>
          ))}
        </div>
      ),
    } : null,

    // B. Recommended Model
    {
      icon: Home, title: "Recommended Housing Model", color: "primary",
      content: (
        <div>
          <h3 className="text-xl font-display text-foreground mb-1">{result.designType}</h3>
          <p className="text-sm text-muted-foreground italic mb-4">
            Optimized for {location?.terrain?.toLowerCase() || "selected"} terrain, {location?.climate?.toLowerCase() || "detected"} climate, and durable modular deployment.
          </p>
          <p className="text-muted-foreground mb-4">{result.designDescription}</p>
          <div className="grid grid-cols-2 gap-3">
            {result.modules.map(m => (
              <div key={m.name} className="bg-muted/50 rounded-lg p-3">
                <div className="font-medium text-sm text-foreground">{m.name}</div>
                <div className="text-xs text-muted-foreground">{m.area}</div>
                <div className="text-xs text-muted-foreground mt-1">{m.purpose}</div>
              </div>
            ))}
          </div>
        </div>
      ),
    },

    // C. Why This Design
    {
      icon: CheckCircle, title: "Why This Design Fits This Location", color: "secondary",
      content: (
        <div className="space-y-2">
          {result.whyThisDesign.map((reason, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
              className="flex items-start gap-3 p-2">
              <CheckCircle className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
              <span className="text-sm text-foreground">{reason}</span>
            </motion.div>
          ))}
        </div>
      ),
    },

    // D. AI Insight (Gemini)
    {
      icon: Zap, title: "AI Site Intelligence (Gemini)", color: "secondary",
      content: (
        <div>
          {aiLoading ? (
            <div className="flex items-center gap-3 text-muted-foreground">
              <div className="w-4 h-4 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
              <span className="text-sm">Gemini is analyzing your site conditions...</span>
            </div>
          ) : aiInsight ? (
            <p className="text-sm text-foreground leading-relaxed">{aiInsight}</p>
          ) : (
            <p className="text-sm text-muted-foreground italic">AI insight not available.</p>
          )}
        </div>
      ),
    },

    // E. Materials
    {
      icon: Layers, title: "Recommended Materials", color: "secondary",
      content: (
        <div className="space-y-3">
          {result.materials.map(m => (
            <div key={m.name} className="flex items-center gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-foreground">{m.name}</span>
                  {m.local && <span className="text-xs bg-secondary/20 text-secondary px-2 py-0.5 rounded-full">Local</span>}
                </div>
                <div className="text-xs text-muted-foreground">{m.reason}</div>
              </div>
              <div className="w-20">
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-secondary rounded-full transition-all duration-700" style={{ width: `${m.percentage}%` }} />
                </div>
                <div className="text-xs text-muted-foreground text-right mt-0.5">{m.percentage}%</div>
              </div>
            </div>
          ))}
        </div>
      ),
    },

    // E. Cost
    {
      icon: IndianRupee, title: "Cost Estimation", color: "primary",
      content: (
        <div>
          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-3xl font-display text-foreground">{result.costEstimate.total}</span>
            <span className="text-sm text-muted-foreground">({result.costEstimate.perSqFt}/sq ft)</span>
          </div>
          <div className="space-y-2">
            {result.costEstimate.breakdown.map(b => (
              <div key={b.item} className="flex items-center gap-3">
                <span className="text-sm text-foreground w-36">{b.item}</span>
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary/70 rounded-full" style={{ width: `${b.percentage}%` }} />
                </div>
                <span className="text-sm text-muted-foreground w-28 text-right">{b.cost}</span>
              </div>
            ))}
          </div>
        </div>
      ),
    },

    // F. Deployment
    {
      icon: Truck, title: "Deployment Feasibility", color: "primary",
      content: (
        <div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {[
              { label: "Assembly Time", value: result.deployment.assemblyTime, icon: Zap },
              { label: "Workers Required", value: result.deployment.workersRequired, icon: Shield },
              { label: "Transport", value: input.transportDifficulty === "extreme" ? "Helicopter / Mule" : input.transportDifficulty === "difficult" ? "Off-road" : "Road", icon: Truck },
              { label: "Expandable", value: result.deployment.expandable ? "Yes" : "No", icon: TrendingUp },
            ].map(item => (
              <div key={item.label} className="bg-muted/50 rounded-lg p-3 text-center">
                <item.icon className="w-4 h-4 text-primary mx-auto mb-1" />
                <div className="text-xs text-muted-foreground">{item.label}</div>
                <div className="text-sm font-medium text-foreground">{item.value}</div>
              </div>
            ))}
          </div>
          <div className="text-lg font-display text-foreground mb-4">Timeline: {result.deployment.timeline}</div>
          <div className="space-y-4">
            {result.deployment.phases.map((p, i) => (
              <div key={p.phase} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">{i + 1}</div>
                  {i < result.deployment.phases.length - 1 && <div className="w-0.5 flex-1 bg-border mt-1" />}
                </div>
                <div className="pb-4">
                  <div className="font-medium text-foreground">{p.phase} <span className="text-sm text-muted-foreground">({p.duration})</span></div>
                  <p className="text-sm text-muted-foreground">{p.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ),
    },

    // G. Score Cards
    {
      icon: BarChart3, title: "Suitability & Sustainability Scores", color: "secondary",
      content: (
        <div className="flex flex-wrap justify-center gap-6">
          <ScoreRing score={result.sustainability.score} label="Sustainability" />
          <ScoreRing score={result.scores.climateSuitability} label="Climate Suitability" />
          <ScoreRing score={result.scores.affordability} label="Affordability" />
          <ScoreRing score={result.scores.deploymentEase} label="Deployment Ease" />
        </div>
      ),
    },

    // H. 2D Floor Plan
    {
      icon: Grid3X3, title: "Generated 2D Housing Layout", color: "primary",
      content: (
        <div className="space-y-4">
          <FloorPlanGenerator result={result} familySize={familySize} isElevated={isElevated} isCompact={isCompact} />
          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
            <p className="text-sm text-muted-foreground italic">
              This layout is optimized for a family of {familySize} in a {location?.climate?.toLowerCase() || "detected"} {location?.terrain?.toLowerCase() || ""} region.
              {isCompact && " The compact arrangement helps thermal efficiency."}
              {isElevated && " The elevated design provides flood protection and ventilation."}
              {result.deployment.expandable && " The modular design allows easy phased expansion."}
            </p>
          </div>
        </div>
      ),
    },
  ];

  const filteredSections = sections.filter(Boolean) as NonNullable<typeof sections[0]>[];

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      <motion.div {...fadeIn(0)} className="flex items-center justify-between">
        <Button variant="outline" onClick={onReset}><ArrowLeft className="w-4 h-4 mr-2" /> New Assessment</Button>
        <Button variant="outline" onClick={() => window.print()}><Download className="w-4 h-4 mr-2" /> Export</Button>
      </motion.div>

      {filteredSections.map((section, i) => (
        <motion.div key={section.title} {...fadeIn(0.1 * (i + 1))}
          className="bg-card rounded-xl p-6 shadow-card border border-border">
          <div className="flex items-center gap-3 mb-4">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${section.color === "secondary" ? "gradient-sage" : "gradient-hero"}`}>
              <section.icon className="w-5 h-5 text-primary-foreground" />
            </div>
            <h3 className="text-lg font-display text-foreground">{section.title}</h3>
          </div>
          {section.content}
        </motion.div>
      ))}
    </div>
  );
}

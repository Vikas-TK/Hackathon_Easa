import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, ArrowLeft, Sparkles, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HousingInput } from "@/lib/recommendations";
import { LocationData, analyzeLocation, locationToClimate, locationToTerrain, locationToTransport } from "@/lib/locationIntelligence";
import MapLocationPicker from "@/components/MapLocationPicker";
import SiteIntelligenceCard from "@/components/SiteIntelligenceCard";

const budgetOptions = [
  { value: "low", label: "Low", desc: "Under ₹3 Lakh" },
  { value: "medium", label: "Medium", desc: "₹3-6 Lakh" },
  { value: "high", label: "High", desc: "₹6-10 Lakh" },
];
const transportOptions = [
  { value: "easy", label: "Easy", desc: "Road accessible" },
  { value: "difficult", label: "Difficult", desc: "Off-road / limited access" },
  { value: "extreme", label: "Extreme", desc: "No road access" },
];
const laborOptions = [
  { value: "available", label: "Available", desc: "Skilled workers nearby" },
  { value: "limited", label: "Limited", desc: "Some skill availability" },
  { value: "none", label: "None", desc: "No skilled labor nearby" },
];
const materialOptions = ["Bamboo", "Timber", "Stone", "Clay / Mud", "Thatch", "Laterite", "Steel", "Insulated Panels"];
const toggleFeatures = [
  { key: "needExpandable", label: "Expandable Design", desc: "Allow future room additions" },
  { key: "needSolar", label: "Solar Support", desc: "Integrated solar roof panels" },
  { key: "needFloodProtection", label: "Rain / Flood Protection", desc: "Elevated floor, drainage systems" },
  { key: "needThermalInsulation", label: "Thermal Insulation", desc: "Double-wall insulation" },
  { key: "needFastAssembly", label: "Fast Assembly", desc: "Rapid deployment priority" },
];

interface Props {
  onComplete: (input: HousingInput) => void;
}

export default function RecommendationWizard({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [location, setLocation] = useState<LocationData | null>(null);
  const [input, setInput] = useState<HousingInput>({
    climate: "", terrain: "", budget: "medium", familySize: "4",
    transportDifficulty: "difficult", localMaterials: [], offGridNeeds: [],
    disasterRisk: "moderate", culturalPreference: "",
    skilledLabor: "limited", electricityAvailable: false,
    needExpandable: false, needSolar: false, needFloodProtection: false,
    needThermalInsulation: false, needFastAssembly: false,
  });

  const handleLocationSelect = useCallback((lat: number, lng: number, name: string) => {
    const loc = analyzeLocation(lat, lng, name);
    setLocation(loc);
    setInput(prev => ({
      ...prev,
      climate: locationToClimate(loc),
      terrain: locationToTerrain(loc),
      transportDifficulty: locationToTransport(loc),
      locationName: loc.name,
      lat, lng,
      localMaterials: (loc as any).suggestedMaterials ?? prev.localMaterials,
    }));
  }, []);

  const toggleArray = (key: "localMaterials" | "offGridNeeds", val: string) => {
    setInput(prev => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter(v => v !== val) : [...prev[key], val],
    }));
  };

  const toggleFeature = (key: string) => {
    setInput(prev => ({ ...prev, [key]: !(prev as any)[key] }));
  };

  const steps = [
    {
      title: "Select Location",
      subtitle: "Click on the map or search for the deployment site",
      content: (
        <div className="space-y-4">
          <MapLocationPicker
            onLocationSelect={handleLocationSelect}
            selectedLat={input.lat}
            selectedLng={input.lng}
          />
          {location && <SiteIntelligenceCard location={location} />}
        </div>
      ),
      valid: !!location,
    },
    {
      title: "Family & Budget",
      subtitle: "Set the household size and budget range",
      content: (
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">Family Size: {input.familySize} members</label>
            <input type="range" min="1" max="12" value={input.familySize}
              onChange={e => setInput(p => ({ ...p, familySize: e.target.value }))}
              className="w-full accent-primary" />
            <div className="flex justify-between text-xs text-muted-foreground"><span>1</span><span>12</span></div>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">Budget Range</label>
            <div className="grid grid-cols-3 gap-3">
              {budgetOptions.map(b => (
                <button key={b.value} onClick={() => setInput(p => ({ ...p, budget: b.value }))}
                  className={`p-4 rounded-lg border-2 text-center transition-all ${input.budget === b.value ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}>
                  <div className="font-medium text-foreground">{b.label}</div>
                  <div className="text-xs text-muted-foreground mt-1">{b.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
      valid: true,
    },
    {
      title: "Site Conditions",
      subtitle: "Override detected values or confirm transport & labor availability",
      content: (
        <div className="space-y-6">
          {location && (
            <div className="bg-muted/50 rounded-lg p-3 flex items-center gap-3 text-sm">
              <MapPin className="w-4 h-4 text-primary shrink-0" />
              <span className="text-muted-foreground">Auto-detected from <strong className="text-foreground">{location.name}</strong>: {location.terrain} terrain, {location.climate} climate</span>
            </div>
          )}
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">Transport Accessibility</label>
            <div className="grid grid-cols-3 gap-3">
              {transportOptions.map(t => (
                <button key={t.value} onClick={() => setInput(p => ({ ...p, transportDifficulty: t.value }))}
                  className={`p-4 rounded-lg border-2 text-center transition-all ${input.transportDifficulty === t.value ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}>
                  <div className="font-medium text-foreground">{t.label}</div>
                  <div className="text-xs text-muted-foreground mt-1">{t.desc}</div>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">Skilled Labor Availability</label>
            <div className="grid grid-cols-3 gap-3">
              {laborOptions.map(l => (
                <button key={l.value} onClick={() => setInput(p => ({ ...p, skilledLabor: l.value }))}
                  className={`p-4 rounded-lg border-2 text-center transition-all ${input.skilledLabor === l.value ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}>
                  <div className="font-medium text-foreground">{l.label}</div>
                  <div className="text-xs text-muted-foreground mt-1">{l.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
      valid: true,
    },
    {
      title: "Materials & Preferences",
      subtitle: "Select locally available materials and housing features",
      content: (
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">Available Local Materials</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {materialOptions.map(m => (
                <button key={m} onClick={() => toggleArray("localMaterials", m.toLowerCase())}
                  className={`p-3 rounded-lg border-2 text-sm text-center transition-all ${input.localMaterials.includes(m.toLowerCase()) ? "border-secondary bg-secondary/10" : "border-border hover:border-secondary/40"}`}>
                  <span className="font-medium text-foreground">{m}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground mb-2 block">Housing Features Needed</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {toggleFeatures.map(f => (
                <button key={f.key} onClick={() => toggleFeature(f.key)}
                  className={`p-3 rounded-lg border-2 text-left transition-all ${(input as any)[f.key] ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}>
                  <div className="font-medium text-sm text-foreground">{f.label}</div>
                  <div className="text-xs text-muted-foreground">{f.desc}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ),
      valid: true,
    },
  ];

  const currentStep = steps[step];

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Progress */}
      <div className="flex gap-1 mb-8">
        {steps.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${i <= step ? "bg-primary" : "bg-muted"}`} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={step}
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}>
          <div className="mb-2 text-sm font-medium text-primary">Step {step + 1} of {steps.length}</div>
          <h2 className="text-2xl font-display mb-1">{currentStep.title}</h2>
          <p className="text-muted-foreground mb-6">{currentStep.subtitle}</p>
          {currentStep.content}
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between mt-8">
        <Button variant="outline" onClick={() => setStep(s => s - 1)} disabled={step === 0}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        {step < steps.length - 1 ? (
          <Button onClick={() => setStep(s => s + 1)} disabled={!currentStep.valid}>
            Next <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        ) : (
          <Button onClick={() => onComplete(input)} className="gradient-hero">
            <Sparkles className="w-4 h-4 mr-2" /> Generate Recommendation
          </Button>
        )}
      </div>
    </div>
  );
}
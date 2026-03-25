import { useState } from "react";
import HeroSection from "@/components/HeroSection";
import RecommendationWizard from "@/components/RecommendationWizard";
import RecommendationResults from "@/components/RecommendationResults";
import { HousingInput, HousingRecommendation, generateRecommendation } from "@/lib/recommendations";
import { LocationData, analyzeLocation } from "@/lib/locationIntelligence";

type View = "hero" | "wizard" | "results";

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "AIzaSyAvlcaCS_gnRwjASiwzGPap91Gi-yrG8yE";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

async function getAIEnhancement(input: HousingInput, baseResult: HousingRecommendation): Promise<string> {
  const prompt = `You are an expert housing advisor for rural and disaster-relief housing in India.

Given these site conditions:
- Location: ${input.locationName || "Unknown"}
- Climate: ${input.climate}
- Terrain: ${input.terrain}
- Budget: ${input.budget} (${input.budget === "low" ? "Under ₹3 Lakh" : input.budget === "medium" ? "₹3–6 Lakh" : "₹6–10 Lakh"})
- Family Size: ${input.familySize} members
- Transport Access: ${input.transportDifficulty}
- Skilled Labor: ${input.skilledLabor || "limited"}
- Local Materials: ${input.localMaterials.join(", ") || "none specified"}
- Special Needs: ${[
    input.needSolar && "Solar power",
    input.needExpandable && "Expandable design",
    input.needFloodProtection && "Flood protection",
    input.needThermalInsulation && "Thermal insulation",
    input.needFastAssembly && "Fast assembly",
  ].filter(Boolean).join(", ") || "none"}

The system has recommended: ${baseResult.designType}
Cost estimate: ${baseResult.costEstimate.total}

Write a concise, practical AI insight (3–5 sentences) that:
1. Validates or refines the recommendation for this specific location
2. Highlights 1–2 smart local adaptations or cost-saving tips
3. Flags any critical risks to watch out for

Be direct and practical. No markdown, no bullet points. Plain paragraph.`;

  const response = await fetch(GEMINI_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
    }),
  });

  if (!response.ok) throw new Error("Gemini API error");

  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

export default function Index() {
  const [view, setView] = useState<View>("hero");
  const [result, setResult] = useState<HousingRecommendation | null>(null);
  const [lastInput, setLastInput] = useState<HousingInput | null>(null);
  const [location, setLocation] = useState<LocationData | null>(null);
  const [aiInsight, setAiInsight] = useState<string>("");
  const [aiLoading, setAiLoading] = useState(false);

  const handleComplete = async (input: HousingInput) => {
    // Generate base recommendation immediately (fast, local)
    const rec = generateRecommendation(input);
    setResult(rec);
    setLastInput(input);
    if (input.lat && input.lng) {
      setLocation(analyzeLocation(input.lat, input.lng, input.locationName));
    }
    setView("results");

    // Then enhance with Gemini AI asynchronously
    setAiLoading(true);
    setAiInsight("");
    try {
      const insight = await getAIEnhancement(input, rec);
      setAiInsight(insight);
    } catch (err) {
      console.error("Gemini AI insight failed:", err);
      setAiInsight("AI enhancement unavailable. The recommendation above is based on your inputs.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {view === "hero" && <HeroSection onStart={() => setView("wizard")} />}
      {view === "wizard" && (
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
          <RecommendationWizard onComplete={handleComplete} />
        </div>
      )}
      {view === "results" && result && lastInput && (
        <div className="px-4 py-12">
          <RecommendationResults
            result={result}
            input={lastInput}
            location={location}
            aiInsight={aiInsight}
            aiLoading={aiLoading}
            onReset={() => {
              setView("hero");
              setResult(null);
              setLastInput(null);
              setLocation(null);
              setAiInsight("");
            }}
          />
        </div>
      )}
    </div>
  );
}
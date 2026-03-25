from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from models import UserInput
from ai_service import get_ai_decision

app = FastAPI(title="AwaaS AI Housing Advisor")

# Allow requests from the frontend dev server and production
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"status": "AwaaS AI backend is running"}


@app.post("/ai-decision")
async def ai_decision(data: UserInput):
    features = []
    if data.need_solar:            features.append("Solar power integration")
    if data.need_expandable:       features.append("Expandable/modular design")
    if data.need_flood_protection: features.append("Flood and rain protection")
    if data.need_thermal_insulation: features.append("Thermal insulation")
    if data.need_fast_assembly:    features.append("Fast/rapid assembly")

    budget_label = {"low": "Under ₹3 Lakh", "medium": "₹3–6 Lakh", "high": "₹6–10 Lakh"}.get(data.budget, data.budget)

    prompt = f"""You are an expert affordable housing advisor specializing in rural India and disaster-relief scenarios.

Analyze the following site conditions and provide a detailed housing recommendation:

Site Details:
- Location: {data.location}
- Climate: {data.climate or "not specified"}
- Terrain: {data.terrain or "not specified"}
- Budget: {budget_label}
- Family Size: {data.family_size} members
- Transport Difficulty: {data.transport_difficulty}
- Skilled Labor Availability: {data.skilled_labor}
- Locally Available Materials: {", ".join(data.local_materials) if data.local_materials else "not specified"}
- Special Requirements: {", ".join(features) if features else "none"}
- Additional Preferences: {data.preferences or "none"}

Provide:
1. **Recommended House Type** — name and brief description
2. **Why This Design** — 3 key reasons suited to this location
3. **Cost Optimization Tips** — 2–3 practical ways to reduce cost within the budget
4. **Key Risks & Mitigations** — 1–2 site-specific challenges and how to address them
5. **Local Material Strategy** — how to best use locally available materials

Keep the response concise, practical, and specific to the location and family's needs.
"""

    result = await get_ai_decision(prompt)
    return {"result": result, "location": data.location, "budget": budget_label, "family_size": data.family_size}
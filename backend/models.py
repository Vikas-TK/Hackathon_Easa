from pydantic import BaseModel
from typing import List, Optional


class UserInput(BaseModel):
    budget: str                          # "low" | "medium" | "high"
    location: str                        # human-readable location name
    family_size: int
    climate: Optional[str] = ""
    terrain: Optional[str] = ""
    transport_difficulty: Optional[str] = "difficult"
    local_materials: Optional[List[str]] = []
    skilled_labor: Optional[str] = "limited"
    need_expandable: Optional[bool] = False
    need_solar: Optional[bool] = False
    need_flood_protection: Optional[bool] = False
    need_thermal_insulation: Optional[bool] = False
    need_fast_assembly: Optional[bool] = False
    preferences: Optional[str] = ""
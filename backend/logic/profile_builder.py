"""
Shadow profile builder for Yoru Majo.
Constructs structured shadow interpretation from vector scores.
"""
from typing import Dict, List
from models.session_state import ShadowProfile


# Factor labels from yorumajo_interpretation_omen_spec.json
FACTOR_LABELS = {
    "F1": "Cold Authority / Severe Control",
    "F2": "Comfort / Dependency",
    "F3": "Exhibition / Manic Trickster",
    "F4": "Vigilant Caregiver",
    "F5": "Detached Dreamer",
    "F6": "Cold Rationality",
    "F7": "Fearful Guilt / Old Mother",
    "F8": "Naive Purity / Clean Youth"
}


def build_shadow_profile(
    derived_flags: Dict[str, any],
    light_scores: Dict[str, float],
    dark_scores: Dict[str, float],
    mode: str
) -> ShadowProfile:
    """
    Build a structured shadow profile from scoring data.
    
    Args:
        derived_flags: Flags from derive_flags()
        light_scores: Scores from light decks
        dark_scores: Scores from dark decks
        mode: "normal" or "deep"
    
    Returns:
        ShadowProfile object
    """
    profile = ShadowProfile(
        dominantFactors=derived_flags.get("dominantFactors", []),
        rejectedFactors=derived_flags.get("rejectedFactors", []),
        contradictions=derived_flags.get("contradictions", []),
        compensations=derived_flags.get("compensations", [])
    )
    
    # Build surface vs shadow tension description for deep mode
    if mode == "deep":
        tension_parts = []
        
        # Dominant patterns
        if profile.dominantFactors:
            labels = [FACTOR_LABELS.get(f, f) for f in profile.dominantFactors[:2]]
            tension_parts.append(f"Surface: {', '.join(labels)}")
        
        # Shadow pulls (compensations)
        if profile.compensations:
            labels = [FACTOR_LABELS.get(f, f) for f in profile.compensations[:2]]
            tension_parts.append(f"Shadow: {', '.join(labels)}")
        
        # Contradictions
        if profile.contradictions:
            labels = [FACTOR_LABELS.get(f, f) for f in profile.contradictions[:2]]
            tension_parts.append(f"Conflict: {', '.join(labels)}")
        
        if tension_parts:
            profile.surfaceVsShadowTension = " | ".join(tension_parts)
    
    return profile

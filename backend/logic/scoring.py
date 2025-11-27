"""
Scoring logic for Yoru Majo.
Implements Szondi-inspired vector scoring based on yorumajo_game_core_spec.json
and yorumajo_interpretation_omen_spec.json.
"""
from typing import Dict, List, Tuple
from models.session_state import RoundData, VectorScores


# Card to vector mapping from yorumajo_interpretation_omen_spec.json
CARD_TO_FACTOR: Dict[str, str] = {
    # Deck A
    "A1": "F1", "A2": "F2", "A3": "F3", "A4": "F4",
    "A5": "F5", "A6": "F6", "A7": "F7", "A8": "F8",
    # Deck B
    "B1": "F3", "B2": "F1", "B3": "F3", "B4": "F4",
    "B5": "F7", "B6": "F2", "B7": "F3", "B8": "F5",
    # Deck C
    "C1": "F5", "C2": "F6", "C3": "F3", "C4": "F7",
    "C5": "F4", "C6": "F6", "C7": "F1", "C8": "F5",
    # Deck D
    "D1": "F1", "D2": "F2", "D3": "F3", "D4": "F4",
    "D5": "F5", "D6": "F6", "D7": "F7", "D8": "F8",
    # Deck E
    "E1": "F3", "E2": "F1", "E3": "F3", "E4": "F4",
    "E5": "F7", "E6": "F2", "E7": "F3", "E8": "F5",
    # Deck F
    "F1": "F5", "F2": "F6", "F3": "F3", "F4": "F7",
    "F5": "F4", "F6": "F6", "F7": "F1", "F8": "F5",
}

# Deck polarity
LIGHT_DECKS = ["A", "B", "C"]
DARK_DECKS = ["D", "E", "F"]


def compute_vector_scores(
    rounds: List[RoundData],
    mode: str
) -> Tuple[VectorScores, Dict[str, float], Dict[str, float]]:
    """
    Compute vector scores V1-V8 based on selections across all rounds.
    
    Args:
        rounds: List of completed rounds with selections
        mode: "normal" or "deep"
    
    Returns:
        Tuple of (total_scores, light_scores, dark_scores)
    """
    # Initialize scores
    light_scores = {f"F{i}": 0.0 for i in range(1, 9)}
    dark_scores = {f"F{i}": 0.0 for i in range(1, 9)}
    
    # Weights from spec
    if mode == "normal":
        like_weight = 1
        dislike_weight = -1
    else:  # deep mode
        light_like = 1
        light_dislike = -1
        dark_like = 3
        dark_dislike = -3
    
    for round_data in rounds:
        deck_id = round_data.deckId
        is_light = deck_id in LIGHT_DECKS
        
        # Process fear selections (dislike)
        for card_id in round_data.fearSelections:
            factor = CARD_TO_FACTOR.get(card_id)
            if not factor:
                continue
            
            if mode == "normal":
                weight = dislike_weight
            else:
                weight = light_dislike if is_light else dark_dislike
            
            if is_light:
                light_scores[factor] += weight
            else:
                dark_scores[factor] += weight
        
        # Process closer selections (like)
        for card_id in round_data.closerSelections:
            factor = CARD_TO_FACTOR.get(card_id)
            if not factor:
                continue
            
            if mode == "normal":
                weight = like_weight
            else:
                weight = light_like if is_light else dark_like
            
            if is_light:
                light_scores[factor] += weight
            else:
                dark_scores[factor] += weight
    
    # Combine scores with weighted average
    total_scores = VectorScores()
    for i in range(1, 9):
        factor = f"F{i}"
        light_score = light_scores[factor]
        dark_score = dark_scores[factor]
        
        if mode == "deep":
            # Deep mode: weighted average (shadow 2x more important)
            # Light weight: 1, Dark weight: 2
            weighted_total = (light_score * 1 + dark_score * 2) / 3
        else:
            # Normal mode: just light score (no dark rounds)
            weighted_total = light_score
        
        # Clamp to -6 to +6 range (max possible in Szondi)
        clamped_total = max(-6.0, min(6.0, weighted_total))
        
        setattr(total_scores, f"V{i}", clamped_total)
    
    # Store breakdown for analysis
    total_scores.light_scores = light_scores
    total_scores.dark_scores = dark_scores
    
    return total_scores, light_scores, dark_scores


def normalize_scores(scores: Dict[str, float]) -> Dict[str, float]:
    """
    Normalize scores to [-1.0, 1.0] range.
    
    Args:
        scores: Raw factor scores
    
    Returns:
        Normalized scores
    """
    values = list(scores.values())
    if not values:
        return scores
    
    max_abs = max(abs(v) for v in values)
    if max_abs == 0:
        return scores
    
    return {k: v / max_abs for k, v in scores.items()}


def derive_flags(
    light_scores: Dict[str, float],
    dark_scores: Dict[str, float],
    mode: str
) -> Dict[str, any]:
    """
    Derive psychological flags from score patterns.
    
    Args:
        light_scores: Scores from light decks (A, B, C)
        dark_scores: Scores from dark decks (D, E, F)
        mode: "normal" or "deep"
    
    Returns:
        Dictionary of derived flags
    """
    # Normalize for comparison
    norm_light = normalize_scores(light_scores)
    norm_dark = normalize_scores(dark_scores) if mode == "deep" else {}
    
    # Combine for total
    total_scores = {k: light_scores[k] + dark_scores.get(k, 0) for k in light_scores}
    norm_total = normalize_scores(total_scores)
    
    # Thresholds from spec
    HIGH_THRESHOLD = 0.65
    LOW_THRESHOLD = -0.65
    AMBIVALENT_BAND = 0.2
    
    # Dominant factors (top 2-3 positive)
    dominant = sorted(
        [(k, v) for k, v in norm_total.items() if v > HIGH_THRESHOLD],
        key=lambda x: x[1],
        reverse=True
    )[:3]
    
    # Rejected factors (top 2-3 negative)
    rejected = sorted(
        [(k, v) for k, v in norm_total.items() if v < LOW_THRESHOLD],
        key=lambda x: x[1]
    )[:3]
    
    # Contradictions (liked in light, feared in dark, or vice versa)
    contradictions = []
    if mode == "deep":
        for factor in light_scores:
            light_val = norm_light.get(factor, 0)
            dark_val = norm_dark.get(factor, 0)
            
            if abs(light_val) > AMBIVALENT_BAND and abs(dark_val) > AMBIVALENT_BAND:
                if (light_val > 0 and dark_val < 0) or (light_val < 0 and dark_val > 0):
                    contradictions.append(factor)
    
    # Compensations (rejected in light, chosen in dark)
    compensations = []
    if mode == "deep":
        for factor in light_scores:
            light_val = norm_light.get(factor, 0)
            dark_val = norm_dark.get(factor, 0)
            
            if light_val < -AMBIVALENT_BAND and dark_val > AMBIVALENT_BAND:
                compensations.append(factor)
    
    return {
        "dominantFactors": [f[0] for f in dominant],
        "rejectedFactors": [f[0] for f in rejected],
        "contradictions": contradictions,
        "compensations": compensations,
        "highlyAttractedThreshold": HIGH_THRESHOLD,
        "strongRejectionThreshold": LOW_THRESHOLD,
        "ambivalentBand": AMBIVALENT_BAND
    }

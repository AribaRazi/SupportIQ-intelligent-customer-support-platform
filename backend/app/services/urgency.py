def rule_based_urgency(text: str):

    text = str(text).lower()

    high_urgency_keywords = [
        "urgent",
        "immediately",
        "asap",
        "locked",
        "fraud",
        "charged twice",
        "cancel",
        "broken",
        "error",
        "not working"
    ]

    matched_keywords = [
        keyword
        for keyword in high_urgency_keywords
        if keyword in text
    ]

    if matched_keywords:
        return {
            "urgency": "High",
            "matched_keywords": matched_keywords,
            "reason": "High urgency keyword detected"
        }

    return {
        "urgency": "Normal",
        "matched_keywords": [],
        "reason": "No high urgency keyword detected"
    }
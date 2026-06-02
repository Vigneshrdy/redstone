from datetime import datetime

_history: list = []
_MAX = 50


def save_prediction(profile_snapshot: dict, result: dict) -> dict:
    entry = {
        "id": len(_history) + 1,
        "timestamp": datetime.now().isoformat(),
        "inputs": {
            "cash": profile_snapshot.get("cashPosition", 0),
            "totalRevenue": profile_snapshot.get("totalRevenue", 0),
            "totalOperatingExpenses": profile_snapshot.get("totalOperatingExpenses", 0),
            "netIncome": profile_snapshot.get("netIncome", 0),
            "currentAssets": profile_snapshot.get("currentAssets", 0),
            "currentLiabilities": profile_snapshot.get("currentLiabilities", 0),
        },
        "result": result,
    }
    _history.insert(0, entry)
    if len(_history) > _MAX:
        _history.pop()
    return entry


def get_history() -> list:
    return _history

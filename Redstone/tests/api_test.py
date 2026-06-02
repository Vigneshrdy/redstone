import requests
import json
import sys

BASE = "http://localhost:3000"

endpoints = [
    {"method": "GET", "path": "/api/healthz"},
    {"method": "GET", "path": "/api/dashboard/metrics"},
    {"method": "GET", "path": "/api/dashboard/cashflow"},
    {"method": "GET", "path": "/api/dashboard/revenue-expenses"},
    {"method": "GET", "path": "/api/dashboard/runway-projection"},
    {"method": "GET", "path": "/api/dashboard/summary"},
    {"method": "GET", "path": "/api/financial-profile"},
    {"method": "POST", "path": "/api/financial-profile", "json": {"totalRevenue": 130000}},
    {"method": "GET", "path": "/api/scenarios"},
    {"method": "POST", "path": "/api/scenarios", "json": {"name": "Test Scenario", "type": "testing", "monthlyImpact": 5000, "description": "automated test"}},
    {"method": "GET", "path": "/api/recommendations"},
    {"method": "GET", "path": "/api/risk/score"},
    {"method": "GET", "path": "/api/health-center"},
    {"method": "GET", "path": "/api/pricing/plans"},
]

session = requests.Session()
results = []
created_scenario_id = None

for ep in endpoints:
    url = BASE + ep["path"]
    try:
        if ep["method"] == "GET":
            r = session.get(url, timeout=5)
        else:
            r = session.post(url, json=ep.get("json", {}), timeout=5)
    except Exception as e:
        print(f"ERROR calling {ep['path']}: {e}")
        results.append((ep['path'], 'ERR', str(e)))
        continue

    status = r.status_code
    ct = r.headers.get('content-type','')
    payload = None
    if 'application/json' in ct:
        try:
            payload = r.json()
        except Exception as e:
            payload = f"INVALID JSON: {e}"
    else:
        payload = r.text[:200]

    print(f"{ep['method']} {ep['path']} -> {status}")
    if isinstance(payload, dict):
        print("  keys:", list(payload.keys())[:10])
    elif isinstance(payload, list):
        print("  len:", len(payload))
    else:
        print("  payload:", str(payload)[:200])

    results.append((ep['path'], status, payload))

    # capture created scenario id
    if ep['path'] == '/api/scenarios' and ep['method'] == 'POST' and isinstance(payload, dict):
        created_scenario_id = payload.get('id')

# if we created a scenario, test simulate and delete
if created_scenario_id:
    try:
        sim_url = f"{BASE}/api/scenarios/{created_scenario_id}/simulate"
        r = session.get(sim_url, timeout=5)
        print(f"GET /api/scenarios/{created_scenario_id}/simulate -> {r.status_code}")
        results.append((f"/api/scenarios/{created_scenario_id}/simulate", r.status_code, r.json() if 'application/json' in r.headers.get('content-type','') else r.text))

        del_url = f"{BASE}/api/scenarios/{created_scenario_id}"
        rdel = session.delete(del_url, timeout=5)
        print(f"DELETE /api/scenarios/{created_scenario_id} -> {rdel.status_code}")
        results.append((f"/api/scenarios/{created_scenario_id}", rdel.status_code, rdel.json() if 'application/json' in rdel.headers.get('content-type','') else rdel.text))
    except Exception as e:
        print(f"ERROR testing scenario simulate/delete: {e}")
        results.append(("simulate/delete", 'ERR', str(e)))

# Simple assertions
failures = []
for path, status, payload in results:
    if isinstance(status, int) and status >= 400:
        failures.append((path, status))

print('\nSUMMARY')
print('Total endpoints checked:', len(results))
if failures:
    print('Failures:')
    for f in failures:
        print(' -', f)
    sys.exit(2)
else:
    print('All endpoints returned <400 status codes')
    sys.exit(0)

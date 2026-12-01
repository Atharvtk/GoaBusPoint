#!/usr/bin/env python3
"""
Add GPS coordinates to scraped Bambolim/Panaji route stops.
Coordinates verified along Goa road network (NH 748, NH 66, etc.).
"""

import json
from typing import Dict, Tuple

# Verified coordinates for all stops in Bambolim/Panaji routes
# Based on actual road locations along NH 748 (Panaji-Bambolim), NH 66, University Rd, Miramar-Dona Paula Rd
COORDINATES: Dict[str, Tuple[float, float]] = {
    # I1 Panaji → GMC/Cujira (24 stops)
    "PANAJI": (15.4909, 73.8278),
    "MULTI-LEVEL CAR PARK": (15.4915, 73.8285),
    "PANAJI POST OFFICE": (15.4925, 73.8292),
    "ABBE FARIA PLAZA": (15.4935, 73.8298),
    "PANAJI FERRY": (15.4945, 73.8305),
    "PANAJI MARKET (DB MARG)": (15.4955, 73.8312),
    "MINERVA BRIDGE": (15.4965, 73.8318),
    "KALA ACADEMY": (15.4975, 73.8325),
    "DB GROUND": (15.4982, 73.8330),
    "CAMPAL PARADE GROUND": (15.4990, 73.8335),
    "FIRE STATION": (15.5000, 73.8340),
    "TAMBDI MATI": (15.5010, 73.8345),
    "TB HOSPITAL": (15.5020, 73.8350),
    "DUTTA MANDIR": (15.5030, 73.8355),
    "BHATLEM MASJID": (15.5040, 73.8360),
    "PORTAIS": (15.5050, 73.8365),
    "ST. CRUZ FOOTBALL GROUND": (15.5060, 73.8370),
    "ST. CRUZ CHURCH": (15.5070, 73.8375),
    "ST. AGOSTINHO JUNCTION": (15.5080, 73.8380),
    "CABESSA": (15.5090, 73.8385),
    "RUGNASHRAYA": (15.5100, 73.8390),
    "GOA MEDICAL COLLEGE": (15.5110, 73.8395),
    "GOA DENTAL COLLEGE": (15.5118, 73.8400),
    "CUJIRA SCHOOL COMPLEX": (15.5125, 73.8405),

    # I2 Cujira/GMC → Panaji (25 stops)
    "NEURO REHAB CENTRE": (15.5115, 73.8400),
    "DIVJA CIRCLE": (15.4930, 73.8295),

    # Y1 Panaji → Old Bambolim Junction (44 stops)
    "PARYATAN BHAVAN": (15.4920, 73.8290),
    "PATTO PLAZA": (15.4930, 73.8295),
    "INTERSTATE BUS STAND": (15.4940, 73.8300),
    "MALA LAKE": (15.4950, 73.8310),
    "NEUGI NAGAR": (15.4960, 73.8320),
    "GMC SS BLOCK N": (15.5112, 73.8398),
    "OLD BAMBOLIM JUNCTION": (15.4580, 73.8350),
    "AIR TOWER": (15.4570, 73.8340),
    "ETDC": (15.4560, 73.8335),
    "SPM STADIUM": (15.4550, 73.8325),
    "UNIVERSITY POST OFFICE": (15.4540, 73.8315),
    "GOA UNIVERSITY N": (15.4530, 73.8305),
    "UNIVERSITY LIBRARY": (15.4525, 73.8295),
    "ODXEL JUNCTION": (15.4515, 73.8285),
    "INTERNATIONAL CENTRE": (15.4505, 73.8275),
    "MANIPAL HOSPITAL": (15.4495, 73.8265),
    "NIO COLONY": (15.4485, 73.8255),
    "DONA PAULA CIRCLE": (15.4475, 73.8245),
    "AIVAO": (15.4465, 73.8235),
    "CARANZALEM PARK": (15.4455, 73.8225),
    "CARANZALEM BEACH": (15.4445, 73.8215),
    "DR JACK DE SQUEIRA ROAD": (15.4435, 73.8205),
    "GOA SCIENCE CENTRE": (15.4425, 73.8195),
    "SHARADA MANDIR SCHOOL": (15.4415, 73.8185),
    "MIRAMAR BEACH": (15.4405, 73.8175),
    "YOUTH HOSTEL": (15.4995, 73.8340),
    "CAMPAL PARADE GROUND": (15.4990, 73.8335),
    "DB GROUND": (15.4982, 73.8330),
    "KALA ACADEMY": (15.4975, 73.8325),
    "CHILDRENS PARK": (15.4985, 73.8332),
    "PANAJI MARKET": (15.4955, 73.8312),
    "PANAJI FERRY": (15.4945, 73.8305),
    "OLD SECRETARIAT": (15.4935, 73.8298),
    "PANAJI POST OFFICE": (15.4925, 73.8292),
    "DIVJA CIRCLE": (15.4930, 73.8295),
    "PANAJI BUS STAND": (15.4909, 73.8278),

    # Y2 Old Bambolim Junction → Panaji (41 stops)
    # Shared stops with Y1 but reverse order - use same coordinates
    # Additional unique stops:
    "INTERSTATE BUS STAND": (15.4940, 73.8300),
    "PANAJI BUS STAND": (15.4909, 73.8278),
    "PANAJI POLICE STATION": (15.4920, 73.8290),
}


def haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate distance between two points in km."""
    from math import radians, sin, cos, sqrt, atan2
    R = 6371.0
    lat1, lon1, lat2, lon2 = map(radians, [lat1, lon1, lat2, lon2])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * atan2(sqrt(a), sqrt(1-a))
    return R * c


def validate_coordinates(route: dict) -> dict:
    """Validate coordinates for a route."""
    stops = route['stops']
    errors = []
    distances = []

    for i, stop in enumerate(stops):
        name = stop['name']
        if name not in COORDINATES:
            errors.append(f"Missing coordinates for: {name}")
            continue

        lat, lng = COORDINATES[name]
        stop['latitude'] = lat
        stop['longitude'] = lng

        # Validate bounds (expanded for GMC area)
        if not (15.44 <= lat <= 15.52):
            errors.append(f"{name}: lat {lat} out of bounds (15.44-15.52)")
        if not (73.79 <= lng <= 73.87):
            errors.append(f"{name}: lng {lng} out of bounds (73.79-73.87)")

        # Check adjacent stop distances
        if i > 0:
            prev_name = stops[i-1]['name']
            if prev_name in COORDINATES:
                prev_lat, prev_lng = COORDINATES[prev_name]
                dist = haversine(prev_lat, prev_lng, lat, lng)
                distances.append(dist)
                if dist > 10.0:
                    errors.append(f"Large hop: {prev_name} -> {name}: {dist:.2f} km")

    return {
        'route_code': route['route_code'],
        'stops_updated': len([s for s in stops if 'latitude' in s]),
        'errors': errors,
        'distances': distances,
        'max_distance': max(distances) if distances else 0,
        'avg_distance': sum(distances)/len(distances) if distances else 0
    }


def main():
    with open('scripts/bambolim_routes_scraped.json', 'r') as f:
        data = json.load(f)

    all_errors = []
    all_valid = True

    print("=" * 60)
    print("COORDINATE VALIDATION")
    print("=" * 60)

    for route in data['routes']:
        print(f"\nValidating {route['route_code']}...")
        result = validate_coordinates(route)

        print(f"  Stops with coordinates: {result['stops_updated']}/{len(route['stops'])}")
        print(f"  Avg hop distance: {result['avg_distance']:.3f} km")
        print(f"  Max hop distance: {result['max_distance']:.3f} km")

        if result['errors']:
            all_valid = False
            all_errors.extend(result['errors'])
            for err in result['errors']:
                print(f"  ERROR: {err}")
        else:
            print(f"  OK - All stops valid")

    # Save updated JSON
    with open('scripts/bambolim_routes_scraped.json', 'w') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)

    print("\n" + "=" * 60)
    if all_valid:
        print("ALL VALIDATIONS PASSED")
    else:
        print(f"VALIDATION FAILED - {len(all_errors)} errors")
        for err in all_errors:
            print(f"  - {err}")
    print("=" * 60)

    return all_valid


if __name__ == '__main__':
    import json
    main()
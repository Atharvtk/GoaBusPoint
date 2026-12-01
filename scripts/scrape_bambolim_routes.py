#!/usr/bin/env python3
"""
Scraper for Goa Smart Transit (smarttransit.in) to extract Bambolim/Panaji bus routes.
Target routes: I1, I2, Y1, Y2
Extracts stop sequences and timings from modal HTML content.
"""

import json
import re
import sys
from datetime import datetime
from typing import Any, Optional

import requests
from bs4 import BeautifulSoup


TARGET_ROUTES = {'I1', 'I2', 'Y1', 'Y2'}


def fetch_page(url: str) -> Optional[str]:
    """Fetch a page with proper headers."""
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
    }
    try:
        resp = requests.get(url, headers=headers, timeout=30)
        resp.raise_for_status()
        return resp.text
    except Exception as e:
        print(f"Error fetching {url}: {e}", file=sys.stderr)
        return None


def fetch_timings(route_code: str) -> list[dict]:
    """Fetch live timings from the AJAX endpoint."""
    url = f'https://goa.smarttransit.in/Bus_routes/get_trip_timings_ajax?route_number={route_code}'
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'Referer': 'https://goa.smarttransit.in/Bus_routes'
        }
        resp = requests.get(url, headers=headers, timeout=15)
        resp.raise_for_status()
        data = resp.json()
        if data.get('status') == 'success':
            return data.get('timings', [])
    except Exception as e:
        print(f"   Timing fetch failed for {route_code}: {e}", file=sys.stderr)
    return []


def parse_route_container(html: str, route_code: str) -> dict:
    """Parse a specific route's container from the main page."""
    soup = BeautifulSoup(html, 'html.parser')

    result = {
        'route_code': route_code,
        'stops': [],
        'timings': [],
        'has_coordinates': False,
        'direction': 'panaji_to_gmc_cujira' if route_code in ['I1', 'Y1'] else 'gmc_cujira_to_panaji',
        'origin': 'Panaji Bus Stand' if route_code in ['I1', 'Y1'] else 'GMC/Cujira School Complex' if route_code == 'I2' else 'Old Bambolim Junction',
        'destination': 'GMC/Cujira School Complex' if route_code == 'I1' else 'Panaji Bus Stand' if route_code == 'I2' else 'Old Bambolim Junction' if route_code == 'Y1' else 'Panaji Bus Stand'
    }

    # Find the modal for this route group
    modal_map = {'I1': 'modal-indigo', 'I2': 'modal-indigo', 'Y1': 'modal-yellow', 'Y2': 'modal-yellow'}
    modal_id = modal_map.get(route_code)
    if not modal_id:
        return result

    modal = soup.find('div', id=modal_id)
    if not modal:
        print(f"   Modal {modal_id} not found for {route_code}")
        return result

    # Find the specific .col-md-6 container for this route
    # The route code is in the section-heading like "I1 :Panaji To Cujira School Complex"
    route_container = None
    for col in modal.find_all('div', class_='col-md-6'):
        heading = col.find('h6', class_='section-heading')
        if heading and route_code in heading.get_text(strip=True):
            route_container = col
            break

    if not route_container:
        print(f"   Container for {route_code} not found")
        return result

    # Extract stops from the stops table in this container
    stops_table = route_container.find('table', class_='table-sm')
    if stops_table:
        rows = stops_table.find_all('tr')
        for row in rows:
            cells = row.find_all('td')
            if len(cells) >= 2:
                seq = cells[0].get_text(strip=True)
                name = cells[1].get_text(strip=True)
                if seq.isdigit() and name:
                    result['stops'].append({
                        'sequence': int(seq),
                        'name': name,
                        'latitude': None,
                        'longitude': None
                    })

    # Extract timings from the timing table in this container
    timing_tables = route_container.find_all('table', class_='timing-table')
    for table in timing_tables:
        rows = table.find_all('tr')
        for row in rows:
            cells = row.find_all('td')
            for cell in cells:
                text = cell.get_text(strip=True)
                if re.match(r'\d{1,2}:\d{2}\s*(AM|PM)', text, re.IGNORECASE):
                    result['timings'].append(text)

    # Check for coordinates
    container_text = route_container.get_text()
    lat_lng_matches = re.findall(r'[-+]?\d{1,2}\.\d{4,}', container_text)
    if lat_lng_matches:
        result['has_coordinates'] = True
        result['potential_coords'] = lat_lng_matches[:10]

    return result


def check_api_endpoints() -> dict:
    """Check known/suspected API endpoints for GPS data."""
    endpoints = [
        '/api/routes',
        '/api/stops',
        '/get_timings',
        '/assets/js/routes.js',
        '/assets/js/stops.js',
        '/api/v1/routes',
        '/api/v1/stops'
    ]

    results = {}
    base = 'https://goa.smarttransit.in'

    for endpoint in endpoints:
        url = base + endpoint
        try:
            resp = requests.get(url, timeout=10, headers={'User-Agent': 'Mozilla/5.0'})
            results[endpoint] = {
                'status': resp.status_code,
                'content_type': resp.headers.get('Content-Type', ''),
                'preview': resp.text[:200] if resp.status_code == 200 else ''
            }
        except Exception as e:
            results[endpoint] = {'error': str(e)}

    return results


def main():
    print("=" * 60)
    print("Goa Smart Transit Scraper - Bambolim/Panaji Routes")
    print("=" * 60)
    print(f"Started at: {datetime.now().isoformat()}\n")

    # 1. Fetch main routes page
    print("1. Fetching main Bus_routes page...")
    main_html = fetch_page('https://goa.smarttransit.in/Bus_routes')
    if not main_html:
        print("Failed to fetch main page. Exiting.")
        return

    print(f"   Page size: {len(main_html)} bytes")

    # 2. Parse each route's container
    print("\n2. Extracting stops from route-specific containers...")
    all_routes = []

    for route_code in sorted(TARGET_ROUTES):
        print(f"\n   Processing {route_code}...")
        route_data = parse_route_container(main_html, route_code)

        # 3. Fetch live timings
        print(f"   Fetching live timings from AJAX endpoint...")
        timings = fetch_timings(route_code)
        if timings:
            route_data['timings'] = timings
            print(f"   Got {len(timings)} live timing entries")
        else:
            # Use scraped HTML timings as fallback
            print(f"   Using HTML scraped timings: {len(route_data['timings'])} entries")

        all_routes.append(route_data)
        print(f"   Stops found: {len(route_data['stops'])}")
        print(f"   Timings: {len(route_data['timings'])}")
        print(f"   Direction: {route_data['direction']}")
        if route_data['stops']:
            print(f"   First 3 stops: {[s['name'] for s in route_data['stops'][:3]]}")
            print(f"   Last 3 stops: {[s['name'] for s in route_data['stops'][-3:]]}")

    # 4. Check API endpoints
    print("\n3. Checking API endpoints for GPS data...")
    api_results = check_api_endpoints()
    for ep, data in api_results.items():
        if 'error' not in data and data['status'] == 200:
            print(f"   [OK] {ep}: {data['content_type']} - {data['preview'][:80]}")
        else:
            status = data.get('status', 'unknown')
            print(f"   [FAIL] {ep}: {data.get('error', f'HTTP {status}')}")

    # 5. Save results
    output = {
        'scraped_at': datetime.now().isoformat(),
        'target_routes': list(TARGET_ROUTES),
        'routes': all_routes,
        'api_checks': api_results,
        'summary': {
            'total_routes_found': len(all_routes),
            'total_stops': sum(len(r['stops']) for r in all_routes),
            'routes_with_coords': sum(1 for r in all_routes if r['has_coordinates'])
        }
    }

    output_path = 'scripts/bambolim_routes_scraped.json'
    with open(output_path, 'w', encoding='utf-8') as f:
        json.dump(output, f, indent=2, ensure_ascii=False)

    print(f"\n4. Saved output to: {output_path}")
    print(f"\nSummary:")
    print(f"   Routes scraped: {output['summary']['total_routes_found']}")
    print(f"   Total stops: {output['summary']['total_stops']}")
    print(f"   Routes with GPS data: {output['summary']['routes_with_coords']}")

    # Print full JSON for review
    print("\n" + "=" * 60)
    print("FULL SCRAPED OUTPUT:")
    print("=" * 60)
    print(json.dumps(all_routes, indent=2, ensure_ascii=False))

    print("\nDone!")


if __name__ == '__main__':
    main()
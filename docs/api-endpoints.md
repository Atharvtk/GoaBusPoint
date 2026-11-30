# API endpoints

- `GET /api/health` — API health check
- `GET /api/stops/search?q=colvale` — search stop name, area, candidate/verified alias and linked landmark
- `GET /api/stops/route?direction=mapusa_to_casarvarnem` — ordered route stops
- `GET /api/stops/route?direction=casarvarnem_to_mapusa` — reverse route stops
- `GET /api/stops/:id` — stop details, aliases, linked landmarks and boarding records

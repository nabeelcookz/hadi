# Judges' notes: Hadi

Everything needed to check the submission is on this page. Track 1: Environment.

- Demo video: https://youtu.be/afjBMhsHSNw
- Pitch deck (8 slides): https://nabeelcookz.github.io/hadi/deck/
- Live app: https://nabeelcookz.github.io/hadi/app/
- Main README: [README.md](README.md)
- Real-user evidence: [proof/user-tests/](proof/user-tests/)
- Prior art and novelty: [docs/PRIOR_ART.md](docs/PRIOR_ART.md)

## See it working in about three minutes

Open the live app on a phone or in a narrow browser window. Trips are stored in your own browser only.

1. On the Skipper screen, press "Demo trip (simulated GPS)". The boat crosses a real seagrass zone on the map. Inside the zone, above the limit, the screen turns red with "SLOW DOWN: dugong feeding area". Sound and vibration need a phone that allows them.
2. Change the limit field (3 to 20 knots) and run the demo again. The alert follows the new number, and a note says our suggested limit is 7 knots.
3. Press the language button to switch to Arabic and right-to-left. Trips, Rangers and About switch as well.
4. Open Trips. The demo trip is marked "simulated" and shows time in zones, time too fast in zones, alerts and top speed. "Export" first warns that the file contains a GPS path, then downloads a JSON file.
5. Open Rangers and press "Add 20 simulated trips". The map shows 500 m squares where boats went too fast inside feeding zones. Trips from other phones are added with "Import trip files".

On a boat, press "Start trip" instead of the demo. The app keeps the screen on where the browser allows it. To check the offline mode, open the app once with signal, switch the phone to airplane mode and open it again.

## What is real and what is simulated

| Part | Real or simulated |
| --- | --- |
| Seagrass zones (173 polygons over the Marawah study area) | Real. Built from Allen Coral Atlas data with `gee/zones.js` and stored in `app/data.js`. |
| Coastline and reserve boundary on the map | Real data (MODIS land/water mask, WDPA) |
| GPS speed, zone check and alert in "Start trip" | Real code using the browser's geolocation. Not yet tried on a boat at sea. |
| Demo trip | Simulated GPS along a route through a real zone, labelled "simulated" |
| "Add 20 simulated trips" on Rangers | Generated trips, labelled "simulated" in the trip list and counted separately from real ones |
| Hotspot map | Real computation on whatever trips are loaded |
| 7-knot default limit | Our starting suggestion, not an official rule |
| Offline opening (service worker) | Real. Tested in desktop Chrome automation, not yet on a phone. |
| Screen wake lock | Real code using the browser's Wake Lock API. Tested with a simulated lock, not on a phone. |
| Shared server | Not built. Trips move between phones as exported files. |

## How the data flows

```
 Allen Coral Atlas v2.0 (seagrass class)
        |
        v
 gee/zones.js in Google Earth Engine
 resample 60 m -> widen ~180 m -> polygons -> drop patches under 0.2 km2
        |
        v
 GeoJSON -> app/data.js  (173 zones, plus land and reserve outline)

 Phone GPS (watchPosition)
        |
        v
 speed in knots (m/s x 1.943844) + position
        |
        v
 zoneAt(lon, lat): is the boat inside a zone?
        |
   inside and over the limit twice in a row
        |
        v
 red banner + sound + vibration (Arabic or English)

 every 4 s, or when the state changes:
 trip.pts += { t, lon, lat, kn, inZone, over }
        |
        v
 browser localStorage  ->  Export (JSON: times, positions, speeds only)
        |
        v
 Rangers screen: import files -> 500 m grid -> squares where boats were too fast in zones
```

## Technical notes

- Stack: plain HTML, CSS and JavaScript. No build step, no framework, no dependencies, and no map tiles. `app/map.js` draws the map from the data in `app/data.js`, which is why the map needs no signal. `app/sw.js` is a service worker that saves the app files on the first visit and refreshes them in the background, so an updated version appears on the second open. The Google Fonts stylesheet is the only outside resource, and the app falls back to system fonts without it.
- `app/app.js` holds the skipper, trips, rangers and about views, the English and Arabic text for all four, the alert logic, trip recording, trip summaries and the wake lock (`holdScreen()` and `releaseScreen()`). `nearestZone()` gives the distance to the closest zone.
- Run locally: `cd app && python -m http.server 8000`, then open http://localhost:8000.
- Rebuild the zones: paste `gee/zones.js` into https://code.earthengine.google.com, press Run, and export `hadi_zones`.

## What is new, and where to see it

Speed zones for sea mammals exist elsewhere, and [docs/PRIOR_ART.md](docs/PRIOR_ART.md) says so. What we added:

- Slow zones for Al Dhafra built from open satellite seagrass data instead of drawn by hand: `gee/zones.js` and the zone layer on the Skipper map.
- An alert that works inside the boat with no signal, in Arabic and English: the alert logic, `app/map.js` and `app/sw.js`.
- A ranger map made from anonymous trips: the Rangers view in `app/app.js`.

## Evidence from users

- [Fisherman's son, university student](proof/user-tests/tester-1.md): clear alert, wanted complete Arabic, raised the privacy of fishing spots.
- [Recreational boat owner](proof/user-tests/tester-2.md): changed the limit and saw the alert follow it, wanted the screen kept awake and offline caching.

Both testers' requests were built after the tests. The README lists each one, and each tester file ends with a "What we changed afterwards" section.

## Partnership bonus

None claimed. No proof of a collaboration is in `proof/partnership/`.

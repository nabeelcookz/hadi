# Hadi · هادي

**Slow-down alerts for boats crossing the seagrass where Al Dhafra's dugongs feed.**
Tatweer Hackathon Edition 2 · Track 1: Environment ("Protecting Al Dhafra's water and nature")

**Try it:** https://nabeelcookz.github.io/hadi/app/ (works on a phone; press "Demo trip" to try it on land)

> Prototype status (10 December 2026). The seagrass zones are real data from the Allen Coral Atlas. Demo trips and the "simulated trips" on the Rangers screen are generated and labelled as such. Nothing is presented as real evidence unless it is in `proof/`.

## 1. The problem

- Abu Dhabi protects a population of around 3,000 dugongs, mostly in the waters of the **Marawah Marine Biosphere Reserve** and **Al Yasat** in Al Dhafra ([EAD](https://ead.gov.ae/en/Discover-Our-Biodiversity/Mammals/Dugong)). It is often described as the world's second-largest population.
- Dugongs feed only on seagrass, eating large amounts of it, and have poor eyesight ([EAD press release via Zawya](https://www.zawya.com/en/press-release/discovery-of-dead-endangered-dugongs-in-abu-dhabi-jjrotk7v)). They must surface to breathe every few minutes ([The National](https://www.thenationalnews.com/uae/science/abu-dhabi-tries-to-save-the-dumpy-lady-of-the-sea-1.513435)).
- In the UAE, drowning in fishing nets is the main recorded cause of dugong deaths, followed closely by boat hits ([Khaleej Times](https://khaleejtimes.com/uae/dugongs-and-sea-turtles-in-the-uae-under-threat?amp=1)). EAD lists vessel strike among the causes of dugong mortality in 2015–2022 ([CMS dugong workshop 2023](https://www.cms.int/sites/default/files/document/ag-dugong-workshop_2023-UAE.pdf)).
- From a boat, seagrass beds are invisible. A skipper has no way to know when they are crossing a feeding ground.

## 2. What Hadi does

1. **Knows where the feeding grounds are.** Seagrass beds around Marawah from the Allen Coral Atlas habitat map, turned into slow-down zones in Google Earth Engine.
2. **Watches the boat's speed.** The phone's GPS gives position and speed.
3. **Warns the skipper.** Inside a zone above the limit (7 knots by default, adjustable), the screen turns red with a sound and vibration, in Arabic or English. It waits for two readings over the limit so one bad GPS fix does not set it off.
4. **Works offline.** The map, zones and coastline are inside the app, so it works at sea without signal.
5. **Logs the trip.** Time in zones, time too fast in zones, alerts and top speed. Exported trips hold only times, positions and speeds: no name, number or boat registration.
6. **Shows rangers the hotspots.** The Rangers screen turns trips into a map of 500 m squares where boats went too fast inside feeding zones, so buoys, signs and patrols can go where they matter.

## 3. The working core (Milestone 3)

| Part | Where | Status |
| --- | --- | --- |
| Seagrass slow zones for the Marawah area | `gee/zones.js`, `app/data.js` | Working, real data |
| Skipper screen: live GPS speed, zone check, alert, distance to nearest zone | `app/` | Working |
| Demo trip that crosses a real zone, for testing on land | `app/` | Working (simulated GPS, labelled) |
| Trip log with summary and export | `app/` | Working |
| Rangers hotspot map, import trips from other phones | `app/` | Working |
| Arabic and English skipper screen | `app/` | Working |
| Shared server collecting trips from many boats | Not built | Planned: trips are shared by exporting a file |
| Tested on a real boat at sea | Not done | TODO |

## 4. The data

- **Seagrass:** Allen Coral Atlas benthic habitat map v2.0, class "Seagrass", in Google Earth Engine (`ACA/reef_habitat/v2_0`).
- **Zones:** seagrass resampled to 60 m, widened by about 180 m so nearby beds join into one zone, simplified, and patches under 0.2 km² dropped. Script: [`gee/zones.js`](gee/zones.js).
- **Coastline:** MODIS land/water mask (250 m), for drawing the map only.
- **Reserve boundary:** World Database on Protected Areas (WDPA).

## 5. Honest limits

- **Seagrass is not dugongs.** The zones show where dugongs can feed, not where they are right now. Checking the zones against EAD's dugong survey areas is planned.
- **Satellite habitat maps have errors,** especially in deeper or murky water.
- **The 7-knot limit is our suggestion,** not an official rule.
- **Phone GPS speed** can be off by a knot or two.
- **Not for navigation.** No depths, channels or hazards.
- **No real boat trip yet.** Everything so far is tested on land with simulated GPS.

## 6. Proof

**TODO: fill these in as they happen.** No names or phone numbers in the repository: use roles ("fisherman, Mirfa").

| Evidence | Where | Status |
| --- | --- | --- |
| At least 2 testers used the working core, with written feedback | `proof/user-tests/` | TODO |
| Short recording of the core being used | `proof/` or a linked video | TODO |
| A real boat trip with the app running | `proof/` | Optional, TODO |
| Letter or email from an Al Dhafra partner (boat club, fishermen's association, tour operator, reserve team) | `proof/partnership/` | Optional, TODO |

## 7. What already exists

Speed zones for sea mammals exist elsewhere, and EAD already protects the reserves. Hadi's difference is a free, offline alert inside the boat for Al Dhafra's waters, plus a ranger map of where boats speed. Full comparison: [docs/PRIOR_ART.md](docs/PRIOR_ART.md).

## 8. Sustainability

- **Who uses it:** fishermen, tour and diving operators, leisure boaters, and the reserve's rangers.
- **Running costs:** a static website. Zones are rebuilt with the Earth Engine script when the habitat map is updated.
- **Who could pay later:** the reserve or a marine-tourism operator, as part of permits or visitor briefings. Free for skippers.

## 9. Run it yourself

Plain HTML, CSS and JavaScript, no build step, no outside libraries.

```bash
cd app
python -m http.server 8000
# open http://localhost:8000
```

## 10. Repository map

```
app/     the phone web app (index.html, app.js, map.js, styles.css, data.js with the zones)
gee/     Google Earth Engine script that builds the zones
docs/    what already exists, AI tools used, testing guide, Check-in 2 text
proof/   user tests and partnership evidence (no names)
```

## AI tools used

See [docs/AI_TOOLS.md](docs/AI_TOOLS.md).

## Team

Names removed for submission, as the hackathon rules ask. Every commit comes from a registered team member.

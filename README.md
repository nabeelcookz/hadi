# Hadi · هادي

Slow-down alerts for boats crossing the seagrass where Al Dhafra's dugongs feed.

Tatweer Hackathon Edition 2 · Track 1: Environment ("Protecting Al Dhafra's water and nature")

**[Open the live app](https://nabeelcookz.github.io/hadi/app/)** (phone browser, no account; press "Demo trip" to try it on land; after one visit it opens with no signal) · [Judges' notes: JUDGES.md](JUDGES.md) · [User tests](proof/user-tests/) · [Prior art](docs/PRIOR_ART.md)

**[Watch the pitch video (1:03)](https://youtu.be/afjBMhsHSNw)**

**[Open the pitch deck (8 slides)](https://nabeelcookz.github.io/hadi/deck/)**

![Hadi live demo](docs/demo.png)

> Prototype status: the seagrass zones are real data from the Allen Coral Atlas. The demo trip and the "simulated trips" on the Rangers screen are generated and labelled as simulated. The app has not yet been tried on a boat at sea. [JUDGES.md](JUDGES.md) lists what is real and what is simulated, part by part.

## The problem

- Abu Dhabi protects around 3,000 dugongs, mostly in the Marawah Marine Biosphere Reserve and Al Yasat in Al Dhafra ([EAD](https://ead.gov.ae/en/Discover-Our-Biodiversity/Mammals/Dugong)). It is often described as the world's second-largest population.
- Dugongs feed only on seagrass and have poor eyesight ([EAD press release via Zawya](https://www.zawya.com/en/press-release/discovery-of-dead-endangered-dugongs-in-abu-dhabi-jjrotk7v)). They must surface to breathe every few minutes ([The National](https://www.thenationalnews.com/uae/science/abu-dhabi-tries-to-save-the-dumpy-lady-of-the-sea-1.513435)).
- In the UAE, drowning in fishing nets is the main recorded cause of dugong deaths, followed closely by boat hits ([Khaleej Times](https://khaleejtimes.com/uae/dugongs-and-sea-turtles-in-the-uae-under-threat?amp=1)). EAD lists vessel strike among the causes of dugong mortality in 2015 to 2022 ([CMS dugong workshop 2023](https://www.cms.int/sites/default/files/document/ag-dugong-workshop_2023-UAE.pdf)).
- Seagrass beds are invisible from a boat, so a skipper cannot tell when the boat is crossing a feeding ground. One tester, a recreational boat owner, said he knew the protected spots only roughly and could not point out the zones on the water without a chart.

## Who it is for

| User | What they get |
| --- | --- |
| Skippers: fishermen, tour and diving operators, leisure boaters | A free phone alert, in Arabic or English, when the boat is over the speed limit inside a feeding zone |
| Rangers and the reserve team | A map of the 500 m squares where boats actually went too fast inside feeding zones, built from anonymous trips, to decide where buoys, signs and patrols matter most |

## What we built

1. **Zones.** Seagrass beds around Marawah from the Allen Coral Atlas habitat map, turned into 173 slow-down zones in Google Earth Engine (`gee/zones.js`). The study area holds about 159 km² of mapped seagrass, and the zones, which are widened to join nearby beds, cover about 576 km².
2. **Speed.** The phone's GPS gives position and speed.
3. **Alert.** Inside a zone and above the limit (7 knots by default, adjustable), the screen turns red with a sound and vibration. The app waits for two readings over the limit, so one bad GPS fix does not set it off. During a trip it asks the browser to keep the screen on, so the alert is not missed when the phone would lock.
4. **Works with no signal.** The map, zones and coastline are drawn from files inside the app, with no map tiles. A service worker saves the app on the phone during the first visit, so it opens and works offshore afterwards.
5. **Trip log.** Time in zones, time too fast in zones, alerts and top speed. An exported trip holds times, positions and speeds, and no name, number or boat registration. Because the positions are a GPS path, the app warns before every export that the file shows where the boat went.
6. **Rangers screen.** Trips imported from other phones become the hotspot map.

## Status of each part

| Part | Where | Status |
| --- | --- | --- |
| Seagrass slow zones for the Marawah area | `gee/zones.js`, `app/data.js` | Working, real data |
| Skipper screen: live GPS speed, zone check, alert, distance to nearest zone | `app/` | Working |
| Demo trip that crosses a real zone, for testing on land | `app/` | Working, simulated GPS, labelled |
| Trip log with summary and export | `app/` | Working |
| Rangers hotspot map, import of trips from other phones | `app/` | Working |
| Arabic and English on all four screens: Skipper, Trips, Rangers, About | `app/` | Working |
| Opens with no signal after one visit (service worker) | `app/sw.js` | Working in desktop Chrome. Not yet tried on a phone at sea. |
| Keeps the screen on during a trip (wake lock) | `app/app.js` | Working where the browser supports it, with a note where it does not |
| Warning before exporting a trip file | `app/` | Working |
| Shared server collecting trips from many boats | None | Not built. Trips are shared by exporting a file. |
| Test on a real boat at sea | None | Not done |

## Evidence from real users

Two people tested the working core on 14 and 15 December: a guided walkthrough in a mobile browser at 375 px, with consent confirmed. Both ran the demo trip and the alert, changed the speed limit to 10 knots and the language, and opened Trips and Rangers. Neither tested at sea. Full answers are in [`proof/user-tests/`](proof/user-tests/).

| Tester | What they told us |
| --- | --- |
| University student from a fishing family ([tester-1](proof/user-tests/tester-1.md)) | The red SLOW DOWN box is hard to miss and the speed dial changes colour with it. Seeing the grass beds on the map makes it clearer where to ease off the throttle. He would try it with his father if the Arabic were complete. His father might not want his regular fishing spots known. |
| Recreational boat owner who fishes on weekends ([tester-2](proof/user-tests/tester-2.md)) | The demo trip explains the idea quickly. He changed the limit to 10 and the warning followed the new number. He would keep it running only if the screen stays awake and it loads without signal. He would share trips with the reserve team if sharing is his choice each time, which exporting a file is. |

Both called 7 knots a reasonable starting point. One said it feels slow when crossing a large zone, and wondered whether letting each user raise the limit weakens its purpose.

**What the testers changed.** After the tests we made these changes, each noted at the end of the tester's file:

| Request | From | Status |
| --- | --- | --- |
| Translate Trips, Rangers and About fully into Arabic | Fisherman's son | Done. All four screens, including buttons, tables, dialogs and messages, switch to Arabic and right-to-left. |
| Keep the screen awake during a trip (wake lock) | Both testers | Done. The app also shows whether the screen is being kept on. |
| Cache the app so it opens with no signal | Recreational boat owner | Done with a service worker. It needs one visit with signal first. |
| Warn that exported trip files contain GPS paths that show where the boat went | Fisherman's son | Done. A line on the Trips screen and a confirmation before each export. |
| Decide whether skippers may raise the speed limit | Recreational boat owner | Decided: the limit stays adjustable from 3 to 20 knots, because zones differ in size and there is no official rule. Each trip records the limit it ran with, and the app shows "Our suggested limit is 7 knots" whenever the setting differs. |

The changes were checked in an automated desktop browser at phone width, with a simulated wake lock. The testers have not seen them, and none has been tried at sea.

## Feasibility and impact

- **Who runs it:** the app is a static website with no server and no accounts. A reserve team or a marine-tourism operator could host it and hand it out as part of permits or visitor briefings. It is free for skippers.
- **What it costs to run:** hosting a static site. The zones are rebuilt by running the Earth Engine script when the habitat map is updated.
- **Who benefits:** skippers get a warning they cannot get from the water surface, and rangers get data on where boats speed. The zones cover the Marawah study area (52.55 to 53.85 °E, 24.0 to 24.95 °N), not all of Al Dhafra's waters.
- **Limits:** the zones are built from a satellite habitat map. They are a suggestion, not official EAD zones, and we have not checked them against EAD's published dugong areas. Phone GPS speed can be off by a knot or two. The alert works only while the app is open and the screen is on. Where a browser cannot keep the screen on, the app says so.
- **No partnership is claimed.** We are not asking for the partnership bonus.

## What already exists

Speed zones for sea mammals are an old idea: Florida has legal manatee slow-speed zones, and EAD already protects the Marawah and Al Yasat reserves. We do not claim to be first at that. When we checked on 10 December, we found no other Tatweer team working on dugongs, seagrass or boat strikes. What we built differently:

1. A free phone alert inside the boat for Al Dhafra's waters, in Arabic and English, built from open satellite habitat data instead of official zones.
2. A map for rangers of where boats really speed through feeding grounds, built from trips instead of surveys.

The comparison, with sources, is in [docs/PRIOR_ART.md](docs/PRIOR_ART.md).

## Changes since Milestone 3

After the user tests we changed the app and the documents:

- All four screens now work in Arabic.
- The app keeps the screen on during a trip and opens with no signal after one visit (`app/sw.js`).
- Exporting a trip warns that the file contains a GPS path, and the app shows a note when the speed limit differs from the suggested 7 knots.
- This README was rewritten and [JUDGES.md](JUDGES.md) was added.

## Data sources

- Seagrass: Allen Coral Atlas benthic habitat map v2.0, class "Seagrass", in Google Earth Engine (`ACA/reef_habitat/v2_0`).
- Zones: seagrass resampled to 60 m, widened by about 180 m so nearby beds join, simplified, with patches under 0.2 km² dropped. Script: [`gee/zones.js`](gee/zones.js).
- Coastline: MODIS land/water mask (250 m), used for drawing the map only.
- Reserve boundary: World Database on Protected Areas (WDPA).

## Run it yourself

Plain HTML, CSS and JavaScript, no build step, no outside libraries.

```bash
cd app
python -m http.server 8000
# open http://localhost:8000
```

## Repository map

```
app/        the phone web app (index.html, app.js, map.js, styles.css, sw.js, data.js with the zones)
gee/        Google Earth Engine script that builds the zones
docs/       prior art, AI tools used, testing guide, Check-in 2 text
proof/      user tests and partnership notes (no names)
JUDGES.md   evidence for the judges in one place
```

## AI tools used

See [docs/AI_TOOLS.md](docs/AI_TOOLS.md).

## Team

Names removed for submission, as the hackathon rules ask. Every commit comes from a registered team member.

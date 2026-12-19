# User review 2: Recreational fisherman

- **Date:** 2026-12-15
- **Participant:** Recreational boat owner who fishes on weekends (Hadi)
- **Context:** Goes out on weekends and keeps a phone on board
- **How it was tested:** Live mobile browser test (375px) with guided walkthrough
- **Recording link:** Local session notes
- **Consent:** Confirmed

## What was run

- [x] Demo trip and the slow-down alert
- [x] Changed the speed limit (to 10 knots) and the language
- [x] Trips screen
- [x] Rangers hotspot map
- [ ] A real trip at sea

## Participant answers

1. **What was clear, and what was confusing?**
   Demo trip explains the idea quickly, and I can see the green zones on the map. Rangers looks like it is meant for someone else, so I wouldn't open it twice.

2. **Did you know where the seagrass and dugong areas are before?**
   Only roughly. I knew there were protected spots near the coastline, but I wouldn't be able to point out the exact zones on the water without a chart like this.

3. **Would you keep this running on your boat? What would stop you?**
   Only if it keeps the screen awake. I'd also worry about battery drain and whether it loads with no signal offshore.

4. **Is 7 knots a fair limit in these areas? What would you choose?**
   7 is slow if I'm crossing a large zone. I changed it to 10 and the warning followed the new number. Letting each user change it may weaken the point of the limit.

5. **Would you share your trips (anonymously) with the reserve team? Why or why not?**
   Yes, as long as sharing is something I choose to do each time, which exporting a file is.

6. **What should we change first?**
   Keep the screen on during a trip.

## Suggested changes

- Request a screen wake lock during active trips.
- Cache the app so it opens and works offline without cell service.
- Decide whether skippers should be able to raise the speed limit.

## What we changed afterwards

- The app now asks the browser to keep the screen on during a trip.
- A service worker now saves the app on the first visit, so it opens with no signal afterwards.
- The speed limit stays adjustable. The app now shows "Our suggested limit is 7 knots" when the setting differs, and each trip records the limit it ran with.

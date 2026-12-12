[![Launch Live Demo](https://img.shields.io/badge/Launch%20Live%20Demo-087D68?style=for-the-badge&logo=render&logoColor=white)](https://ripplefix-ai.onrender.com)

# RippleFix AI

**Life changes. Your plan adapts.**

A ceremony runs three hours late. Moving the photographer by three hours looks simple until it collides with another family’s booking. RippleFix traces the consequences, checks shared vendor schedules and compares three ways to recover.

**Judges — click [Launch Live Demo](https://ripplefix-ai.onrender.com) to explore the complete interactive prototype, animations and recovery tools in your browser.** No installation or API key is required. If your device prefers reduced motion, select **Play animation** on the homepage.

## A 60-second walkthrough

1. **Start with Housewarming.** Keep the 180-minute delay and switch RippleShield off. Photography moves to 13:00–15:00, overlapping the photographer’s existing 13:00–16:00 reservation.
2. **Switch RippleShield on.** Select each plan to compare the extra cost, finish delay, coverage gap and drawback. With an otherwise empty calendar, the sample produces these choices.

| Recovery plan | Photography starts | Extra cost | Trade-off |
| --- | --- | ---: | --- |
| Money Saver | 16:00 | ₹0 | The original photographer misses the first three hours |
| Minimum Disruption | 13:30 | ₹300 | A backup arrives 30 minutes after the ceremony starts |
| Time Saver | 13:00 | ₹600 | A priority replacement costs more |

3. **Trace the impact.** Select Ceremony on the Ripple Map to see downstream bookings. Compare the original and revised timelines, recovery score, estimated human impact and unresolved booking minutes.
4. **Try a cancellation.** Open Birthday or cancel Catering in Housewarming. Enter a city in RippleAssist, search for alternatives, then review the WhatsApp drafts. Ask Ripple Copilot “Which plan is best?” to see how the current budget affects its recommendation.

> **Simulation only.** Sample vendor availability, fees and impact estimates are illustrative. RippleFix does not reserve vendors, take payments or send messages automatically. Confirm real availability and prices directly.

## What you can explore

| Feature | How it works |
| --- | --- |
| Nine event types | Wedding, housewarming, birthday, travel, corporate meeting, college event, medical appointment, concert and custom event. Each has an editable scenario. |
| Event editor | Set the date, attendees and budget. Add or remove bookings, assign vendors, edit times and costs, define prerequisites and specify busy windows. |
| Animated interface | A falling droplet hits the RF core and six glass panels show disruption and recovery. Event scenes include a floral mandap, diyas and rangoli, balloons, flight paths, a calendar, festival graphics, a heartbeat and concert spotlights. Custom events offer five palettes. |
| Ripple Map and timeline | Interactive dependency links, moving schedule bars, before-and-after comparisons, animated counters and a score gauge. Red marks disruption, amber marks affected activities and green marks recovery. A celebration appears when protection clears existing conflicts. |
| RippleAssist | Search Google Maps for nearby vendors, hospitals, pharmacies, police, ambulance services and fire stations. Copy or share an address through WhatsApp and access India and Odisha helpline links. Location stays out of the shared database. |
| Communication | Copy separate vendor, volunteer and attendee drafts for a protected, conflict-free proposal. |
| Ripple Copilot | A local, rule-based assistant answers keyword-based questions, uses the current schedule and links to relevant controls. No external AI model is involved. |
| Saved work | Save an original event to the shared calendar, reopen it for editing or deletion, and save protected proposal snapshots separately. |

## Technology and architecture

| Layer | Implementation |
| --- | --- |
| Browser | `index.html`, `static/style.css` and `static/app.js` provide responsive HTML, CSS and vanilla JavaScript, event navigation, editing and Maps and WhatsApp links. |
| Animation and guidance | `hero.js` draws the Canvas animation. `scenes.js` and `motion.js` render SVG artwork and schedule transitions. `copilot.js` handles local chat. All four live in `static/`. |
| Flask API | `app.py` serves the interface, receives JSON, checks proposals again before saving and reads or writes SQLite. |
| Scheduling | `catalog.py` supplies sample events. `scheduler.py` validates dependencies, checks availability and evaluates three recovery strategies. |
| Storage and hosting | SQLite stores original events and plan history. Gunicorn runs the Flask application on Render. |

## Run locally

From a terminal with Python 3.10 or newer, run the following commands. Skip the first two if you are already in the project directory.

```sh
git clone https://github.com/SathiM08/RippleFix-AI.git
cd RippleFix-AI
python -m pip install -r requirements.txt
python -m flask --app app run --port 8080
```

Open [RippleFix on localhost](http://127.0.0.1:8080/). Flask serves both the dashboard and API. SQLite tables are created automatically. Alternatively, `python app.py` uses `PORT` or defaults to port 5000.

## Scheduling rules

- Each event supports 1–50 bookings on a single starting date, with one reported incident per run. Times are local minutes, durations are 1–1440 minutes and delays are 0–10080 minutes. Use whole rupees. No timezone conversion is performed.
- The engine visits prerequisites first and rejects dependency cycles. Available slack absorbs delays. Remaining shifts propagate through dependent bookings. Every provider has capacity one. Adjacent intervals may touch.
- Vendor names match across categories after case and whitespace normalization. Other saved original schedules and declared busy periods block availability, including across midnight. Unsaved templates and proposal history do not reserve time. The editor excludes its own saved record.
- A cancellation makes the original vendor unavailable for that booking. Backup service adds a 30-minute wait and 20% fee (minimum ₹150). Priority service adds 40% (minimum ₹300) without an initial wait. Replacements also undergo availability checks. Original costs remain in the total.
- Money Saver ranks by extra cost then start time. Minimum Disruption prioritizes avoiding budget overrun, then scores wait minutes plus 45 for changing vendors and one point per ₹8 in fees. Time Saver ranks by earliest start then price. These are deterministic per-booking heuristics. Plans can coincide, and over-budget results are flagged. No global optimum is guaranteed.
- Recovery score starts at 100 and deducts for mean shift, unresolved conflicts, fraction affected and budget overrun. Human impact scales attendee count by the fraction of bookings changed or at risk. It assumes equal attendance. Disruption debt sums unresolved booking durations. These measures are illustrative.

## Tests and API

```sh
python -m unittest -v
node --check static/app.js
```

Node is optional for syntax checking. Platform tests use a temporary database. The original hour-based `POST /api/recover` and `POST /api/save` requests with delay 0–4 still work. The dashboard gets event objects from `GET /api/catalog`, sends an event and boolean shield to recovery, and includes a zero-based plan index and preview when saving. The server recomputes the plan and rejects stale previews. Use GET and POST on `/api/events`, DELETE on `/api/events/<id>`, and GET on `/api/history`. Existing history rows remain readable.

## Render

Use a Python web service with this project as its root.

- Build command — `pip install -r requirements.txt`
- Start command — `gunicorn --bind 0.0.0.0:$PORT --workers 1 --threads 4 app:app`
- Health check — `/api/catalog`
- SQLite defaults to `ripple.db`. For durable storage mount a writable persistent disk at `/var/data` and set `RIPPLE_DB=/var/data/ripple.db`. Keep one service instance. Treat local data without persistent storage as temporary.

This is a shared demo without account isolation. Anyone with access can view or change saved events. Use fictional data only, especially in the medical appointment scenario. Do not enter personal or clinical information.

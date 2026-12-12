# RippleFix AI

**Life changes. Your plan adapts.**

RippleFix helps people recover from a disruption without passing a scheduling conflict to someone else. The original housewarming example double-booked a photographer. With OpenAI Codex, we reproduced the overlap, checked replacement availability and added regression coverage. The upgraded scheduler applies those checks across nine event types. The test suite has grown from eight tests to seventeen.

A Flask and SQLite simulation workspace for recovering from event disruptions. The browser uses plain HTML, CSS and JavaScript. No external AI service, vendor integration, payment or reservation is involved. All availability, prices and impact estimates are illustrative.

## Run locally

From the project folder with Python 3.10+ run

```sh
python -m pip install -r requirements.txt
python -m flask --app app run --port 8080
```

Open [RippleFix](http://127.0.0.1:8080/). The alternative command `python app.py` binds to the environment variable `PORT` or 5000 by default. Flask serves both the dashboard and the JSON API.

## Try the demo

1. Choose Wedding, Housewarming, Birthday, Travel, Corporate meeting, College event, Medical appointment, Concert or Custom event. New event opens two editable starter bookings.
2. For Housewarming, keep the 180-minute ceremony delay. Turn RippleShield off to see the original photographer overlap a 13:00–16:00 reservation. Unsafe previews cannot be saved.
3. Turn protection on and select a plan. With an otherwise empty calendar, Money Saver waits until 16:00 for free. Minimum Disruption uses a 13:30 backup for ₹300 extra. Time Saver uses a 13:00 priority replacement for ₹600 extra.
4. Select a dependency node to see its prerequisites and downstream bookings. Compare vendor changes, gaps, extra fees, total cost and finish times. Times marked +1d are the next day.
5. Try Birthday for a cancellation. Change the incident type, affected booking, date, attendees, budget or delay. The scenario text is a description. The incident controls drive scheduling.
6. Add or remove bookings. Expand Dependencies to select one or more predecessors, set start or finish constraints and enter a vendor's optional busy window. Clear the busy time to remove that window. Editing the schedule recalculates the options.
7. **Save event** stores the original schedule and incident in My events. Reopen it to update or delete it. **Save proposal** stores a protected snapshot in Saved plans without changing the shared calendar. Unsaved edits are discarded when leaving the planner.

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

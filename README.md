# RippleFix AI
Full-stack demo of cross-booking disruption recovery. Sample housewarming data only. Python Flask, SQLite and vanilla HTML/CSS/JS.

Run: `pip install -r requirements.txt` then `python app.py`. Open http://localhost:5000. On Replit import files and run python app.py.

Tests: `python -m unittest -v`.

Demo: choose delay 3, turn RippleShield off and generate: shared photographer conflict. Turn on and generate: replacement or later slot. Later slot has a coverage gap; no actual vendor is booked. Save a proposal to persist it in SQLite.

Limitations: fixed scenario, heuristic alternatives rather than general optimization, sample cutoff and costs, no authentication or external integrations. Codex was not invoked; use Codex to review and reproduce the regression. Do not present sample events as personal experiences.

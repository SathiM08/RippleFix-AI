 # RippleFix AI

### Life changes. Your plan adapts.

An intelligent disruption recovery engine that solves your problem without creating someone else's.

## Problem Statement

Unexpected delays in events can create a chain reaction across multiple dependent bookings. Traditional rescheduling systems may resolve one person's problem while creating conflicts for other customers and service providers.

## Our Solution

RippleFix AI detects scheduling conflicts, evaluates downstream consequences and generates alternative recovery plans.

## Key Innovations

- **RippleShield:** Prevents cross-booking conflicts through vendor availability checks.
- **Invisible Domino Detector:** Identifies cascading consequences of a single disruption.
- **Disaster Vaccine:** Stress-tests recovery plans against different delay scenarios.
- **Intelligent Recovery:** Suggests backup vendors or alternative time slots.
- **Persistent Recovery Plans:** Saves proposed solutions using SQLite.

## Bug Fixed Using OpenAI Codex

The initial recovery workflow could create overlapping photographer bookings and assume alternative vendors were available.

Using OpenAI Codex, we reproduced the failure, strengthened availability validation, blocked unsafe recovery proposals and added regression tests.

## Before vs After

| Metric | Before | After |
|---|---|---|
| Booking conflicts in demo | 1 | 0 |
| Vendor availability validation | Incomplete | Improved |
| Regression tests | Initial coverage | 8 tests passed |

## Technology Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Python, Flask
- Database: SQLite
- Development and debugging: OpenAI Codex
- Version control: GitHub

## Run Locally

```bash
pip install -r requirements.txt
python -m flask --app app run --port 8080
```

Open http://localhost:8080

## Run Tests

```bash
python -m unittest -v
```

Codex reported all eight regression tests passing.

## Demonstration

Set the delay to three hours. Generate recovery options with RippleShield disabled, then enable RippleShield and compare the conflict counts.

## Future Scope

Real-time vendor integrations, automated notifications, dynamic event scheduling and multi-user coordination.

## Prototype Limitations

The current prototype uses simulated housewarming bookings, sample prices and rule-based recovery logic. It does not modify real reservations. Vendor confirmation is required before implementing a recovery plan.

The original test-results.txt represents the initial prototype; rerun the test command for current results.

## Vision

Fix the disruption, not just the schedule.# RippleFix AI

### Life changes. Your plan adapts.

An intelligent disruption recovery engine that solves your problem without creating someone else's.

## Problem Statement

Unexpected delays in events can create a chain reaction across multiple dependent bookings. Traditional rescheduling systems may resolve one person's problem while creating conflicts for other customers and service providers.

## Our Solution

RippleFix AI detects scheduling conflicts, evaluates downstream consequences and generates alternative recovery plans.

## Key Innovations

- **RippleShield:** Prevents cross-booking conflicts through vendor availability checks.
- **Invisible Domino Detector:** Identifies cascading consequences of a single disruption.
- **Disaster Vaccine:** Stress-tests recovery plans against different delay scenarios.
- **Intelligent Recovery:** Suggests backup vendors or alternative time slots.
- **Persistent Recovery Plans:** Saves proposed solutions using SQLite.

## Bug Fixed Using OpenAI Codex

The initial recovery workflow could create overlapping photographer bookings and assume alternative vendors were available.

Using OpenAI Codex, we reproduced the failure, strengthened availability validation, blocked unsafe recovery proposals and added regression tests.

## Before vs After

| Metric | Before | After |
|---|---|---|
| Booking conflicts in demo | 1 | 0 |
| Vendor availability validation | Incomplete | Improved |
| Regression tests | Initial coverage | 8 tests passed |

## Technology Stack

- Frontend: HTML, CSS, JavaScript
- Backend: Python, Flask
- Database: SQLite
- Development and debugging: OpenAI Codex
- Version control: GitHub

## Run Locally

```bash
pip install -r requirements.txt
python -m flask --app app run --port 8080
```

Open http://localhost:8080

## Run Tests

```bash
python -m unittest -v
```

Codex reported all eight regression tests passing.

## Demonstration

Set the delay to three hours. Generate recovery options with RippleShield disabled, then enable RippleShield and compare the conflict counts.

## Future Scope

Real-time vendor integrations, automated notifications, dynamic event scheduling and multi-user coordination.

## Prototype Limitations

The current prototype uses simulated housewarming bookings, sample prices and rule-based recovery logic. It does not modify real reservations. Vendor confirmation is required before implementing a recovery plan.

The original test-results.txt represents the initial prototype; rerun the test command for current results.

## Vision

Fix the disruption, not just the schedule.

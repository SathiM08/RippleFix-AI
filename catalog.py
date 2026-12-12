"""Sample schedules. Times are local minutes, prices are illustrative INR."""
from datetime import date

# Name, incident, delay, participants, rows (task, vendor, time, minutes, fee, parent)
SAMPLES = [
    ("Wedding", "Florist stuck in traffic", 90, 180, [
        ("Mandap decor", "Bloom Studio", "14:00", 90, 18000, None),
        ("Wedding rituals", "Anand Hall", "16:00", 90, 32000, 0),
        ("Portraits", "Lens House", "17:30", 45, 8500, 1),
        ("Dinner service", "Saffron Kitchen", "18:30", 90, 44000, 2)]),
    ("Housewarming", "Ceremony starts late", 180, 35, [
        ("Ceremony", "Ravi Priest", "10:00", 60, 0, None),
        ("Photography", "Original photographer", "10:00", 120, 1500, 0),
        ("Cake delivery", "Sugar Lane", "11:00", 60, 1200, 0),
        ("Catering", "Saffron Kitchen", "12:00", 120, 5000, 2)]),
    ("Birthday", "Decorator cancels", 0, 24, [
        ("Balloon setup", "Pop Party", "15:00", 60, 2200, None),
        ("Party games", "Play Crew", "16:00", 60, 3000, 0),
        ("Cake cutting", "Sugar Lane", "17:00", 30, 1600, 1),
        ("Group photos", "Lens House", "17:30", 30, 2000, 2)]),
    ("Travel", "Train arrival delayed", 120, 4, [
        ("Train journey", "Coastal Express", "06:00", 180, 3400, None),
        ("Station pickup", "City Cabs", "09:30", 45, 750, 0),
        ("Bag drop", "Lake Inn", "10:30", 15, 4800, 1),
        ("Walking tour", "Local Trails", "11:00", 90, 1200, 2)]),
    ("Corporate meeting", "AV technician delayed", 45, 16, [
        ("Room setup", "Signal AV", "08:30", 30, 3500, None),
        ("Client briefing", "Atlas Boardroom", "09:00", 60, 6000, 0),
        ("Product demo", "Signal AV", "10:00", 45, 2500, 1),
        ("Team lunch", "Green Bowl", "12:00", 60, 4500, 2)]),
    ("College event", "Stage crew cancels", 0, 320, [
        ("Stage build", "Campus Works", "08:00", 120, 7500, None),
        ("Mic check", "Signal AV", "10:00", 30, 1800, 0),
        ("Opening talk", "Main Auditorium", "10:30", 60, 3500, 1),
        ("Student showcase", "Drama Society", "11:30", 90, 2000, 2)]),
    ("Medical appointment", "Clinic running late", 60, 2, [
        ("Consultation", "City Clinic", "09:00", 30, 800, None),
        ("Lab visit", "Central Lab", "09:45", 30, 1200, 0),
        ("Billing", "Accounts Desk", "10:15", 15, 0, 1),
        ("Ride home", "City Cabs", "10:45", 30, 350, 2)]),
    ("Concert", "Equipment van delayed", 90, 900, [
        ("Equipment delivery", "Road Crew", "15:00", 60, 12000, None),
        ("Soundcheck", "Echo Sound", "16:00", 60, 9000, 0),
        ("Support act", "Indigo Band", "17:30", 45, 15000, 1),
        ("Headline set", "Nova Live", "18:30", 90, 55000, 2)]),
    ("Custom event", "Setup delayed", 30, 10, [
        ("Setup", "Setup team", "09:00", 60, 500, None),
        ("Session", "Studio A", "10:00", 60, 1000, 0)])
]


def catalog():
    events = []
    for name, scenario, delay, people, rows in SAMPLES:
        tasks = []
        for i, (title, vendor, time, duration, cost, parent) in enumerate(rows):
            h, m = map(int, time.split(':'))
            start = h * 60 + m
            busy = start + duration if i == 1 else None
            if name == 'Housewarming' and i == 1:
                busy = 780
            tasks.append(dict(name=title, vendor=vendor, start=start, duration=duration,
                              cost=cost, deps=[] if parent is None else [parent],
                              parallel=name == 'Housewarming' and i == 1,
                              busy=busy, length=180 if name == 'Housewarming' else 90))
        events.append(dict(name=name, category=name, date=date.today().isoformat(),
                           scenario=scenario, people=people, tasks=tasks,
                           budget=round(sum(t['cost'] for t in tasks)*1.25),
                           target=0, delay=delay, cancel=delay == 0))
    return events

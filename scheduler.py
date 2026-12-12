from collections import defaultdict
from datetime import date
from catalog import SAMPLES

STRATEGIES = ('Money Saver', 'Minimum Disruption', 'Time Saver')


def validate(event):
    def number(obj, key, low=0, high=10**8):
        value = obj.get(key)
        if type(value) is not int or not low <= value <= high:
            raise ValueError(f'{key} must be an integer from {low} to {high}')

    def label(obj, key):
        value = obj.get(key)
        if not isinstance(value, str) or not value.strip() or len(value) > 100:
            raise ValueError(f'Enter a valid {key} (1–100 characters)')

    if not isinstance(event, dict):
        raise ValueError('Missing event')
    for key in ('name', 'date', 'scenario'):
        label(event, key)
    if event.get('category') not in [s[0] for s in SAMPLES]:
        raise ValueError('Unknown category')
    if date.fromisoformat(event['date']).isoformat() != event['date']:
        raise ValueError('Use YYYY-MM-DD')
    if 'id' in event:
        number(event, 'id', 1)
    tasks = event.get('tasks')
    if not isinstance(tasks, list) or not 1 <= len(tasks) <= 50:
        raise ValueError('Include 1–50 bookings')
    number(event, 'target', 0, len(tasks)-1)
    number(event, 'budget', 0, 10**10)
    number(event, 'people', 1, 1000000)
    number(event, 'delay', 0, 10080)
    if type(event.get('cancel')) is not bool:
        raise ValueError('Specify a delay or cancellation')
    for t in tasks:
        if not isinstance(t, dict) or type(t.get('parallel')) is not bool:
            raise ValueError('Invalid booking')
        for key in ('name', 'vendor'):
            label(t, key)
        number(t, 'start', 0, 1439)
        number(t, 'duration', 1, 1440)
        number(t, 'cost')
        if t.get('busy') is not None:
            number(t, 'busy', 0, 1439)
            number(t, 'length', 1, 1440)
        deps = t.get('deps')
        if not isinstance(deps, list) or len(deps)>len(tasks) or any(
                type(i) is not int or not 0 <= i < len(tasks) for i in deps):
            raise ValueError('Invalid dependency')
    order, pending = [], set(range(len(tasks)))
    while pending:
        ready = [i for i in pending if pending.isdisjoint(tasks[i]['deps'])]
        if not ready:
            raise ValueError('Circular dependency. Remove a link before continuing.')
        i = min(ready, key=lambda i: (tasks[i]['start'], i))
        pending.remove(i)
        order.append(i)
    return order


def key(vendor):
    return ' '.join(vendor.casefold().split())


def calendar(event, others):
    slots = defaultdict(list)
    for other in [event, *others]:
        offset = (date.fromisoformat(other['date']) - date.fromisoformat(event['date'])).days * 1440
        for t in other['tasks']:
            rows = slots[key(t['vendor'])]
            if other is not event:
                start = offset + t['start']
                rows.append((start, start+t['duration'], other['name']))
            if t.get('busy') is not None:
                start = offset + t['busy']
                rows.append((start, start+t['length'], 'vendor unavailable'))
    return slots


def next_slot(rows, start, duration):
    for a, b, _ in sorted(rows):
        if start < b and start+duration > a:
            start = b
    return start


def generate(event, shield=True, others=()):
    order = validate(event)
    base = calendar(event, others)
    tasks = event['tasks']
    original = sum(t['cost'] for t in tasks)
    plans = []
    for mode, name in enumerate(STRATEGIES):
        slots = defaultdict(list, {k: v.copy() for k, v in base.items()})
        result = [None]*len(tasks)
        extra = 0
        for i in order:
            t = tasks[i]
            cancelled = event['cancel'] and i == event['target']
            delay = event['delay'] if i == event['target'] and not cancelled else 0
            start = t['start'] + delay
            for j in t['deps']:
                parent = result[j]
                boundary = parent['start'] if t['parallel'] else parent['start']+parent['duration']
                start = max(start, boundary)
            vendor, duration = t['vendor'], t['duration']
            rows = slots[key(vendor)]
            issues = sorted({label for a,b,label in rows if start < b and start+duration > a})
            if cancelled:
                issues.append('vendor cancelled')
            fee = 0
            if shield and issues:
                options = []
                if not cancelled:
                    options.append((next_slot(rows, start, duration), 0, vendor))
                for prefix, wait, rate in [('Backup', 30, .2), ('Priority', 0, .4)]:
                    alt = f'{prefix} · {vendor}'
                    when = next_slot(slots[key(alt)], start+wait, duration)
                    options.append((when, max(round(t['cost']*rate), 150 if wait else 300), alt))

                def ranking(option):
                    when, price, provider = option
                    if mode == 0:
                        return price, when
                    if mode == 2:
                        return when, price
                    # Prefer keeping a provider for short waits and staying in budget.
                    return (max(0, original+extra+price-event['budget']),
                            when-start + 45*(provider != vendor) + price/8, price)

                start, fee, vendor = min(options, key=ranking)
            extra += fee
            slots[key(vendor)].append((start, start+duration, t['name']))
            result[i] = dict(t, start=start, vendor=vendor, fee=fee, issues=issues,
                             shift=start-t['start'], changed=start!=t['start'] or vendor!=t['vendor'])
        # Recheck the final assignments independently of the selected strategy.
        checked = defaultdict(list, {k: v.copy() for k,v in base.items()})
        for i, t in enumerate(result):
            rows = checked[key(t['vendor'])]
            start, end = t['start'], t['start']+t['duration']
            t['conflict'] = any(start < b and end > a for a,b,_ in rows) or (
                i == event['target'] and event['cancel'] and t['vendor']==tasks[i]['vendor'])
            rows.append((start,end,t['name']))
        conflicts = sum(t['conflict'] for t in result)
        affected = sum(t['changed'] or t['conflict'] for t in result)
        total = original + extra
        avg = sum(t['shift'] for t in result)/len(tasks)
        impact = round(event['people']*affected/len(tasks))
        score = max(0, round(100 - min(50, avg/4) - 25*conflicts
                             - 10*affected/len(tasks) - min(30, 100*max(0,total-event['budget'])/max(total,1))))
        plans.append(dict(name=name, tasks=result, conflicts=conflicts, cost=extra, total=total,
                          affected=affected, impact=impact, score=score,
                          finish=max(t['start']+t['duration'] for t in result)))
    return plans

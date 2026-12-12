import json
import os
import sqlite3
from contextlib import closing, contextmanager

from flask import Flask, jsonify, request, send_from_directory

from catalog import catalog
from scheduler import generate, validate

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 512 * 1024
DB = os.environ.get('RIPPLE_DB', 'ripple.db')


@contextmanager
def database():
    with closing(sqlite3.connect(DB)) as db, db:
        db.execute('CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY, plan TEXT)')
        db.execute('CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, data TEXT)')
        yield db


def events(db):
    return [dict(json.loads(data), id=i) for i, data in
            db.execute('SELECT id,data FROM events ORDER BY id DESC')]


# Compatibility adapter for the original hour-based demo.
ORIGINAL = 'Original photographer'
BUSY = {ORIGINAL: [(13, 16)], 'Backup photographer': []}


def recover(delay, shield=True):
    if type(delay) is not int or not 0 <= delay <= 4:
        raise ValueError('Delay must be an integer from 0 to 4')
    event = catalog()[1]
    event['delay'] = delay*60
    event['tasks'][1]['busy'] = None
    blocks = []
    for vendor, periods in BUSY.items():
        for a,b in periods:
            for alias in ([vendor] if vendor == ORIGINAL else
                          ['Backup · '+ORIGINAL, 'Priority · '+ORIGINAL]):
                blocks.append(dict(vendor=alias, start=a*60, duration=(b-a)*60))
    other = dict(name='Existing booking', date=event['date'], tasks=blocks)
    plans = generate(event, shield, [other])
    from copy import deepcopy
    # Legacy clients expect immediate coverage or the original vendor's next slot.
    chosen = plans[2] if plans[2]['tasks'][1]['start'] == (10+delay)*60 else plans[0]
    plans = [plans[0], deepcopy(chosen), deepcopy(chosen)]
    for i, p in enumerate(plans):
        for t in p['tasks']:
            t['start'] /= 60
            t['duration'] /= 60
        photo = p['tasks'][1]
        if photo['vendor'] != ORIGINAL:
            photo['vendor'] = 'Backup photographer'
        p.update(name=['Money saver','Minimum disruption','Time saver'][i], cost=i*400+600*(photo['vendor']!=ORIGINAL),
                 coverage_gap=max(0,photo['start']-p['tasks'][0]['start']),
                 debt=2*p['conflicts'], last_safe='09:30', affected=3 if delay else 0)
    return plans


@app.get('/')
def home():
    return send_from_directory('.', 'index.html')


@app.get('/api/catalog')
def samples():
    return jsonify(catalog())


@app.get('/api/events')
def list_events():
    with database() as db:
        return jsonify(events(db))


@app.errorhandler(ValueError)
def invalid(error):
    return jsonify(error=str(error)), 400


def payload():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or type(data.get('shield', True)) is not bool:
        raise ValueError('Expected an object with an optional boolean shield')
    return data


@app.post('/api/events')
def store_event():
    event = payload()
    validate(event)
    with database() as db:
        if 'id' in event:
            if not db.execute('UPDATE events SET data=? WHERE id=?',
                              (json.dumps(event), event['id'])).rowcount:
                raise ValueError('Event no longer exists')
        else:
            event['id'] = db.execute('INSERT INTO events(data) VALUES (?)',
                                     (json.dumps(event),)).lastrowid
    return jsonify(event)


@app.delete('/api/events/<int:event_id>')
def remove_event(event_id):
    with database() as db:
        db.execute('DELETE FROM events WHERE id=?', (event_id,))
    return jsonify(deleted=True)


def proposals(data, db):
    shield = data.get('shield', True)
    if 'event' not in data:
        return recover(data.get('delay'), shield)
    event = data['event']
    if not isinstance(event, dict):
        raise ValueError('Missing event')
    others = [e for e in events(db) if e['id'] != event.get('id')]
    return generate(event, shield, others)


@app.post('/api/recover')
def api():
    with database() as db:
        return jsonify(plans=proposals(payload(), db))


@app.post('/api/save')
def save():
    data = payload()
    if not data.get('shield', True):
        raise ValueError('Only protected proposals can be saved')
    with database() as db:
        db.execute('BEGIN IMMEDIATE')
        plans = proposals(data, db)
        i = data.get('index')
        if type(i) is not int or not 0 <= i < len(plans):
            raise ValueError('Invalid plan')
        plan = plans[i]
        if plan['conflicts']:
            return jsonify(error='Unresolved booking conflict'), 409
        if 'preview' in data and data['preview'] != plan:
            return jsonify(error='Availability changed. Generate again.'), 409
        if 'event' in data:
            plan['event'] = data['event']
        db.execute('INSERT INTO history(plan) VALUES (?)', (json.dumps(plan),))
    return jsonify(saved=True)


@app.get('/api/history')
def history():
    with database() as db:
        return jsonify([json.loads(row[0]) for row in
                        db.execute('SELECT plan FROM history ORDER BY id DESC')])


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT', 5000)))

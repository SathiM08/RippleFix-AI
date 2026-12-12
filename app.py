from flask import Flask, request, jsonify, send_from_directory
import sqlite3, json, os
app=Flask(__name__)
DB=os.environ.get('RIPPLE_DB','ripple.db')
TASKS=[dict(name='Ceremony',start=10,duration=1,cost=0),dict(name='Photography',start=10,duration=2,cost=1500),dict(name='Cake delivery',start=11,duration=1,cost=1200),dict(name='Catering',start=12,duration=2,cost=5000)]
def recover(delay,shield=True):
    if type(delay) is not int or not 0<=delay<=4: raise ValueError('Delay must be an integer from 0 to 4')
    plans=[]
    for name,extra,offset in [('Money saver',0,0),('Minimum disruption',400,0),('Time saver',800,0)]:
        tasks=[dict(t,start=t['start']+delay) for t in TASKS]
        photo=tasks[1]; conflict=photo['start']<16 and photo['start']+photo['duration']>13
        replacement=shield and conflict
        photo['vendor']='Backup photographer' if replacement else 'Original photographer'
        cost=extra+(600 if replacement else 0)
        if name=='Money saver' and replacement:
            photo['start']=16; photo['vendor']='Original photographer'; cost=0
        remaining=int(conflict and not shield)
        plans.append(dict(name=name,tasks=tasks,cost=cost,conflicts=remaining,debt=remaining*2,coverage_gap=max(0,photo['start']-tasks[0]['start']),last_safe='09:30',affected=len(tasks)-1 if delay else 0))
    return plans
@app.get('/')
def home(): return send_from_directory('.', 'index.html')
@app.post('/api/recover')
def api():
    data=request.get_json(silent=True) or {}
    try: plans=recover(data.get('delay'),data.get('shield',True) is True)
    except ValueError as e: return jsonify(error=str(e)),400
    return jsonify(plans=plans)
@app.post('/api/save')
def save():
    d=request.get_json(silent=True) or {}
    try:
        plans=recover(d.get('delay'),True); i=d.get('index'); assert type(i) is int and 0<=i<len(plans)
    except (ValueError,AssertionError): return jsonify(error='Invalid plan'),400
    with sqlite3.connect(DB) as c:
        c.execute('create table if not exists history(id integer primary key, plan text)'); c.execute('insert into history(plan) values (?)',(json.dumps(plans[i]),))
    return jsonify(saved=True)
@app.get('/api/history')
def history():
    with sqlite3.connect(DB) as c:
        c.execute('create table if not exists history(id integer primary key, plan text)'); rows=c.execute('select plan from history order by id desc').fetchall()
    return jsonify([json.loads(r[0]) for r in rows])
if __name__=='__main__': app.run(host='0.0.0.0',port=int(os.environ.get('PORT',5000)))

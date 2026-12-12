from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch

from app import app
from catalog import catalog
from scheduler import generate, STRATEGIES


class PlatformTests(TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        db = patch('app.DB', folder.name + '/test.db')
        db.start()
        self.addCleanup(db.stop)
        self.client = app.test_client()
        self.event = catalog()[-1]

    def test_all_samples(self):
        samples = self.client.get('/api/catalog').json
        self.assertEqual(len(samples), 9)
        for event in samples:
            with self.subTest(category=event['category']):
                self.assertGreater(generate(event, False)[0]['conflicts'], 0)
                plans = self.client.post('/api/recover', json={'event': event}).json['plans']
                self.assertEqual([p['name'] for p in plans], list(STRATEGIES))
                for plan in plans:
                    self.assertEqual(plan['conflicts'], 0)
                    self.assertTrue(0 <= plan['score'] <= 100)
                    self.assertTrue(0 <= plan['impact'] <= event['people'])
                    for task in plan['tasks']:
                        for j in task['deps']:
                            parent = plan['tasks'][j]
                            self.assertGreaterEqual(task['start'], parent['start'] +
                                                    (0 if task['parallel'] else parent['duration']))

    def test_cancellation(self):
        event = catalog()[2]
        cheap, balanced, fast = generate(event)
        self.assertLess(cheap['total'], fast['total'])
        self.assertLess(fast['finish'], cheap['finish'])
        for plan in (cheap, balanced, fast):
            self.assertNotEqual(plan['tasks'][0]['vendor'], event['tasks'][0]['vendor'])

    def test_distinct_housewarming_strategies_and_budget(self):
        event = catalog()[1]
        plans = generate(event)
        self.assertEqual([p['cost'] for p in plans], [0, 300, 600])
        self.assertEqual([p['tasks'][1]['start'] for p in plans], [960, 810, 780])
        event['budget'] = 7700
        self.assertEqual(generate(event)[1]['cost'], 0)

    def test_multiple_parents_and_unrelated(self):
        e = catalog()[1]
        e['tasks'][2]['deps'] = []
        e['tasks'][3]['deps'] = [1,2]
        tasks = generate(e)[0]['tasks']
        self.assertEqual(tasks[2]['shift'], 0)
        self.assertEqual(tasks[3]['start'], 18*60)

    def test_cycle_and_malformed(self):
        self.event['tasks'][0]['deps'] = [1]
        for e in [self.event, None, {}, dict(self.event, target=-1), dict(self.event, tasks=[])]:
            self.assertEqual(self.client.post('/api/recover', json={'event':e}).status_code, 400)

    def test_same_vendor_and_touching_slots(self):
        e = self.event
        a,b = e['tasks']
        b.update(vendor=' SETUP   TEAM ', deps=[], busy=None)
        self.assertEqual(generate(e, False)[0]['conflicts'], 1)
        self.assertEqual(generate(e)[0]['tasks'][1]['start'], 630)
        e['delay'] = 0
        self.assertEqual(generate(e, False)[0]['conflicts'], 0)

    def test_shared_calendar_and_crud(self):
        e = self.event
        e['delay'] = 0
        stored = self.client.post('/api/events', json=e).json
        self.assertEqual(self.client.get('/api/events').json, [stored])
        self.assertEqual(self.client.post('/api/recover', json={'event':stored}).json['plans'][0]['conflicts'], 0)
        wedding = catalog()[0]
        wedding['tasks'][0].update(vendor='Setup team', start=540)
        wedding['delay'] = 0
        body = dict(event=wedding, shield=False)
        self.assertTrue(self.client.post('/api/recover', json=body).json['plans'][0]['tasks'][0]['conflict'])
        body['shield'] = True
        self.assertEqual(self.client.post('/api/recover', json=body).json['plans'][0]['tasks'][0]['start'], 600)
        stored['date'] = '2020-01-01'
        self.client.post('/api/events', json=stored)
        self.assertEqual(self.client.post('/api/recover', json=body).json['plans'][0]['tasks'][0]['start'], 540)
        self.client.delete('/api/events/'+str(stored['id']))
        self.assertEqual(self.client.get('/api/events').json, [])

    def test_save_and_stale_preview(self):
        body = dict(event=self.event, index=1)
        body['preview'] = self.client.post('/api/recover', json=body).json['plans'][1]
        self.assertEqual(self.client.post('/api/save', json=body).status_code, 200)
        self.assertEqual(self.client.get('/api/history').json[0]['event'], self.event)
        self.client.post('/api/events', json=self.event)
        self.assertEqual(self.client.post('/api/save', json=body).status_code, 409)
        self.assertEqual(len(self.client.get('/api/history').json), 1)

    def test_overnight(self):
        e = self.event
        e.update(date='2026-04-30', delay=0)
        e['tasks'][0].update(start=1430, duration=60)
        other = catalog()[-1]
        other['date'] = '2026-05-01'
        other['tasks'][0]['start'] = 0
        self.assertEqual(generate(e, True, [other])[0]['tasks'][0]['start'], 1500)

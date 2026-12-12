import unittest
from app import recover, app
class Tests(unittest.TestCase):
 def test_schedule(self):
    for delay in range(5):
        for i, plan in enumerate(recover(delay)):
            photo = plan['tasks'][1]
            self.assertEqual(photo['start'], 16 if delay >= 2 and i == 0 else 10 + delay)
            self.assertEqual(photo['vendor'], 'Backup photographer' if delay >= 2 and i else 'Original photographer')
            self.assertEqual(plan['conflicts'], 0)
 def test_backup_busy(self):
    from unittest.mock import patch
    from app import BUSY
    with patch.dict(BUSY, {'Backup photographer': [(13,15)]}):
        self.assertTrue(all(p['tasks'][1]['start']==16 for p in recover(3)))
 def test_unsafe_save(self):
    self.assertEqual(app.test_client().post('/api/save',json=dict(delay=3,index=0,shield=False)).status_code,400)
 def test_old_failure(self): self.assertEqual(recover(3,False)[0]['conflicts'],1)
 def test_fixed(self): self.assertTrue(all(p['conflicts']==0 for p in recover(3,True)))
 def test_no_delay(self): self.assertEqual(recover(0)[0]['cost'],0)
 def test_invalid(self): self.assertEqual(app.test_client().post('/api/recover',json={'delay':-1}).status_code,400)
 def test_fresh(self): self.assertEqual(recover(2,True)[1]['conflicts'],0)
if __name__=='__main__': unittest.main()

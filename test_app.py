import unittest
from app import recover, app
class Tests(unittest.TestCase):
 def test_old_failure(self): self.assertEqual(recover(3,False)[0]['conflicts'],1)
 def test_fixed(self): self.assertTrue(all(p['conflicts']==0 for p in recover(3,True)))
 def test_no_delay(self): self.assertEqual(recover(0)[0]['cost'],0)
 def test_invalid(self): self.assertEqual(app.test_client().post('/api/recover',json={'delay':-1}).status_code,400)
 def test_fresh(self): self.assertEqual(recover(2,True)[1]['conflicts'],0)
if __name__=='__main__': unittest.main()

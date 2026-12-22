import json
import tempfile
import unittest
from pathlib import Path
from build_api import build

class PublicApiTests(unittest.TestCase):
 def test_public_export_is_stable_and_matches_hall(self):
  root=Path(__file__).resolve().parent
  first=build(root)
  before=(root/'api/v1/rooms.json').read_bytes()
  self.assertEqual(first,build(root))
  self.assertEqual(before,(root/'api/v1/rooms.json').read_bytes())
  self.assertEqual(len(first),len({r['id'] for r in first}))
  self.assertEqual(first[0],json.loads((root/'api/v1/rooms/latest.json').read_text('utf8')))
  for r in first:
   self.assertEqual(r,json.loads((root/'api/v1/rooms'/f"{r['id']}.json").read_text('utf8')))
   self.assertTrue((root/f"level-{r['id']}.html").exists())
   self.assertEqual(60,r['time_limit_seconds'])
   self.assertEqual(5,r['max_mistakes'])
   self.assertNotIn('answers',r)
   self.assertNotIn('hotspots',r)
   self.assertTrue((root/r['thumbnail_url'].split('.com/',1)[1]).exists())
  cats=json.loads((root/'api/v1/categories.json').read_text('utf8'))
  self.assertEqual(len(first),sum(c['count'] for c in cats['data']))

if __name__=='__main__':unittest.main()

import json
import unittest
import uuid
from preview_handler import make_handler

class PreviewTests(unittest.TestCase):
    def setUp(self):
        self.records={}
        def store(ref,rec):
            if ref in self.records:return False
            self.records[ref]=rec
            return True
        self.handler=make_handler(store)
        self.data={"requestId":str(uuid.uuid4()),"visitType":"Restorative / Crown / Filling","preferredDay":"Tuesday (8 AM – 5 PM)","language":"English","preference":""}
    def call(self,body=None,method="POST",raw=False):
        result=self.handler({"requestContext":{"http":{"method":method}},"body":body if raw else json.dumps(self.data if body is None else body)},None)
        return result["statusCode"],json.loads(result["body"])
    def test_valid_idempotent(self):
        a=self.call();b=self.call();self.assertEqual(a[0],200);self.assertEqual(a[1]["ref"],b[1]["ref"]);self.assertTrue(b[1]["duplicate"]);self.assertEqual(len(self.records),1)
    def test_no_contact_data(self):
        status,_=self.call(dict(self.data,email="private@example.invalid"));self.assertEqual(status,400);self.assertFalse(self.records)
    def test_invalid_fields(self):
        for d in [dict(self.data,preferredDay="Friday"),dict(self.data,language="Other"),dict(self.data,visitType="Other"),dict(self.data,preference=[]),dict(self.data,requestId="bad")]:
            self.assertEqual(self.call(d)[0],400)
    def test_bad_json(self):
        for raw in ["{","null","[]","123","\"text\"","x"*2050]:
            self.assertEqual(self.call(raw,raw=True)[0],400)
    def test_method(self):
        self.assertEqual(self.call(method="GET")[0],405)
    def test_storage_failure(self):
        def fail(*a):raise RuntimeError("test failure")
        r=make_handler(fail)({"httpMethod":"POST","body":json.dumps(self.data)})
        self.assertEqual(r["statusCode"],503)
if __name__=="__main__":unittest.main()

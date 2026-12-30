import unittest, io, zipfile, base64, json, threading
from http.server import BaseHTTPRequestHandler, HTTPServer
import server

sheet = dict(template='demo', text='实验目的【F1】', items=[dict(key='F1',kind='number')])
pack = dict(template='demo', answers={'F1':'7.0'},records={'F1':{'raw':'7.00'}})

class Mock(BaseHTTPRequestHandler):
    def do_POST(self):
        req=json.loads(self.rfile.read(int(self.headers['Content-Length'])))
        assert req['model']=='demo' and '实验目的' in req['messages'][1]['content']
        self.send_response(200)
        self.end_headers()
        self.wfile.write(json.dumps(dict(choices=[dict(message=dict(content=json.dumps(pack)))])).encode())

class Tests(unittest.TestCase):
    def test_export(self):
        for name,_,note in server.CAT:
            self.assertIn(note,server.prepare(dict(sheet=sheet,docs=[],note='',lecture=name))[1]['text'])
        f=io.BytesIO()
        with zipfile.ZipFile(f,'w') as z:
            z.writestr('ppt/slides/slide1.xml','<root xmlns:a="urn:test"><a:t>模拟课件</a:t></root>')
        doc=dict(ext='pptx',lecture=True,data=base64.b64encode(f.getvalue()).decode())
        self.assertIn('模拟课件',server.prepare(dict(sheet=sheet,docs=[doc],note=''))[-1]['text'])

    def test_validation(self):
        self.assertEqual(server.validate(sheet,pack)['answers']['F1'],'7.00')
        self.assertFalse(server.validate(sheet,dict(pack,records={}))['answers'])
        for change in [dict(template='other'),dict(answers={'F2':'X'})]:
            with self.assertRaises(ValueError):
                server.validate(sheet,dict(pack,**change))

    def test_api(self):
        with HTTPServer(('127.0.0.1',0),Mock) as api:
            threading.Thread(target=api.handle_request,daemon=True).start()
            result=server.solve(dict(sheet=sheet,model='demo',note='',docs=[],
                endpoint='http://127.0.0.1:%d/v1/chat/completions'%api.server_port))
            self.assertEqual(result['answers']['F1'],'7.00')

if __name__=='__main__':
    unittest.main()

class RelayTests(unittest.TestCase):
    def test_legacy_route_and_origin(self):
        from urllib.request import Request,urlopen
        from urllib.error import HTTPError
        with HTTPServer(('127.0.0.1',0),server.Handler) as http:
            threading.Thread(target=http.serve_forever,daemon=True).start()
            try:
                url='http://127.0.0.1:%d'%http.server_port
                with urlopen(url+'/relay') as r:
                    self.assertIn(b'handshake()',r.read())
                data=json.dumps(dict(sheet=sheet,docs=[],note='')).encode()
                def export(origin):
                    return urlopen(Request(url+'/export',data,{'Origin':origin,'Content-Type':'application/json'}))
                with export(url) as r:
                    self.assertIn('demo',json.load(r)['text'])
                with self.assertRaises(HTTPError) as err:
                    export('https://example.org')
                self.assertEqual(err.exception.code,403)
            finally:
                http.shutdown()

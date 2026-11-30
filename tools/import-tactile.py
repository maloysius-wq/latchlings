import hashlib,json,pathlib,urllib.request
spec=json.loads(pathlib.Path('tools/tactile-sources.json').read_text())
base='https://raw.githubusercontent.com/'+spec['repository']+'/'+spec['revision']+'/'
def fetch(path,sha):
    data=urllib.request.urlopen(base+path,timeout=30).read()
    assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()==sha,path
    return data
lic=fetch('LICENSE.txt',spec['licenseBlob'])
assert b'Creative Commons Zero, CC0' in lic
for s in spec['sources']:
    data=fetch(s['file'],s['gitBlob'])
    assert data[:4]==b'RIFF' and data[8:12]==b'WAVE',s
    pathlib.Path('assets/sfx/'+s['key']+'.wav').write_bytes(data)
    print('Verified CC0 Kenney',s['key'],s['gitBlob'])

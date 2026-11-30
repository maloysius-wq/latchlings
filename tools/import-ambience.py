import hashlib,json,pathlib,subprocess,urllib.request
root=pathlib.Path('assets/ambience')
spec=json.loads(pathlib.Path('tools/ambience-sources.json').read_text())
base='https://raw.githubusercontent.com/'+spec['repository']+'/'+spec['revision']+'/'
ledger=json.loads(urllib.request.urlopen(base+'assets/thirdparty/ambience_src/SOURCES.json',timeout=30).read())
pack={}
for s in spec['sources']:
    match=next(x for x in ledger if str(x['sound_id'])==s['id'])
    assert match['credit']==s['creator'] and match['licence'].startswith('CC0 1.0')
    data=urllib.request.urlopen(base+s['file'],timeout=40).read()
    assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()==s['gitBlob']
    ogg=root/(s['key']+'.ogg');mp3=root/(s['key']+'.mp3')
    ogg.write_bytes(data)
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(ogg),'-codec:a','libmp3lame','-b:a','96k',str(mp3)],check=True)
    for f in [ogg,mp3]:
        probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_format','-of','json',str(f)]))
        assert 15<float(probe['format']['duration'])<90,probe
    pack[s['key']]={'ogg':str(ogg),'mp3':str(mp3)}
    print('Verified CC0 recording',s['key'],s['creator'],s['gitBlob'])
(root/'manifest.js').write_text('window.LatchlingsAmbiencePack='+json.dumps(pack,separators=(',',':'))+';\n')

import json, pathlib, subprocess, re, math
root=pathlib.Path('.')
files=sorted(p for d in ['assets/music','assets/sfx','assets/ambience'] for p in pathlib.Path(d).iterdir() if p.suffix in ['.mp3','.wav','.ogg'])
report={}
for p in files:
    run=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',str(p),'-af','volumedetect','-f','null','-'],text=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE,check=True)
    vals={k:float(v) for k,v in re.findall(r'(mean_volume|max_volume): (-?\d+(?:\.\d+)?) dB',run.stderr)}
    assert len(vals)==2 and all(math.isfinite(v) for v in vals.values()),p
    report[str(p)]={'rms_dbfs':vals['mean_volume'],'peak_dbfs':vals['max_volume']}
# Conservative amplitude bound uses full-scale sources even if measured peaks are lower.
# HTML media gain is platform dependent; this is a digital estimate, not acoustic SPL.
bound=.24+2*.027+.34+.21*.60
assert bound<1
out=pathlib.Path('test-artifacts/study19');out.mkdir(parents=True,exist_ok=True)
(out/'mix-measurements.json').write_text(json.dumps({'assumptions':'Independent full-scale source sum, desktop HTML media volume; not a device loudness measurement','maximum_linear_sum':bound,'headroom_db':round(-20*math.log10(bound),2),'files':report,'effective_sfx':{m[0]:{'gain':float(m[1])*.60,'rms_dbfs':round(report['assets/sfx/'+m[0]]['rms_dbfs']+20*math.log10(float(m[1])*.60),2),'peak_dbfs':round(report['assets/sfx/'+m[0]]['peak_dbfs']+20*math.log10(float(m[1])*.60),2)} for m in re.findall(r"\['([a-z-]+\.wav)',\s*(0\.\d+)",pathlib.Path('sfx400.js').read_text())}},indent=2)+'\n')
print('PASS',len(report),'recording RMS/peak measurements; conservative modeled mix ceiling',round(bound,3))

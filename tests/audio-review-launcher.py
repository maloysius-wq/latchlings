"""Exercise the actual launcher from a directory containing spaces."""
import pathlib, shutil, subprocess, sys, tempfile, urllib.request, json, socket

source=pathlib.Path(sys.argv[1]).resolve()
with tempfile.TemporaryDirectory(prefix="Latchlings listening review ") as directory:
    root=pathlib.Path(directory)/"Extracted game"
    shutil.copytree(source,root)
    if sys.platform=="win32":
        batch=subprocess.run(["cmd.exe","/d","/c","START-LATCHLINGS.cmd","--help"],cwd=root,capture_output=True,text=True,timeout=20)
        assert batch.returncode==0 and "Launch the isolated Latchlings audio review" in batch.stdout,batch
    proc=subprocess.Popen([sys.executable,str(root/"launch-review.py"),"--no-browser","--port","0"],cwd=directory,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True)
    try:
        line=proc.stdout.readline().strip()
        assert line.startswith("READY http://127.0.0.1:"),line
        url=line.split(" ",1)[1]
        for p,mime in [("index.html","text/html"),("sfx400.js","text/javascript"),("assets/sfx/ceramic-seat.wav","audio/wav"),("assets/ambience/birds.ogg","audio/ogg"),("assets/ambience/birds.mp3","audio/mpeg")]:
            with urllib.request.urlopen(url+p,timeout=10) as response:
                assert response.read()==(root/p).read_bytes(),p
                assert response.headers.get_content_type()==mime,(p,response.headers.get_content_type())
                assert response.headers.get("Cache-Control")=="no-store"
        port=int(url.split(":")[-1].rstrip("/"))
        blocked=subprocess.run([sys.executable,str(root/"launch-review.py"),"--no-browser","--port",str(port)],capture_output=True,text=True,timeout=10)
        assert blocked.returncode!=0 and "Could not open local port" in blocked.stderr,blocked
        print("PASS actual loopback launcher, byte-identical HTTP responses, native media MIME, directory with spaces, occupied-port guard")
    finally:
        proc.terminate()
        proc.communicate(timeout=10)

"""Preserve immutable verified runtime files; add only the local launcher and documentation."""
import pathlib, subprocess, shutil, sys, hashlib

root=pathlib.Path(sys.argv[1]).resolve()
expected="c8c70f26cbe8dada8c524559abd4d47a7ad92e73"
assert (root/"VERIFIED-SOURCE.txt").read_text().strip()==expected
prefixes=("assets/","title-island-concepts/","opening-art/","cinematic-art/","regional-art/","art-v2/")
def is_runtime(p):
    return p.startswith(prefixes) or ("/" not in p and p.endswith((".html",".js",".css")))
def names(ref):
    return {p for p in subprocess.check_output(["git","ls-tree","-r","--name-only",ref],text=True).splitlines() if is_runtime(p)}
required=names(expected)
assert required==names("HEAD"),"Runtime file set drift"
assert required=={p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file() and is_runtime(p.relative_to(root).as_posix())},"Archive runtime file set drift"
for p in sorted(required):
    data=(root/p).read_bytes()
    assert data==subprocess.check_output(["git","show",expected+":"+p]),p
    assert data==subprocess.check_output(["git","show","HEAD:"+p]),"Runtime drift: "+p
for src,dest in [("launch-review.py","launch-review.py"),("START-LATCHLINGS.cmd","START-LATCHLINGS.cmd"),("audio-review-readme.md","README-AUDIO.md")]:
    shutil.copyfile(pathlib.Path("tools")/src,root/dest)
(root/"REVIEW-PACKAGING-SOURCE.txt").write_text(subprocess.check_output(["git","rev-parse","HEAD"],text=True))
print("PASS",len(required),"immutable runtime files; launcher and documentation added")

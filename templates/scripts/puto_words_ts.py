import json, sys, re
words = json.load(open(sys.argv[1], encoding="utf-8"))
out = sys.argv[2]
ranges = [(104,125,"liza"),(144,154,"kuya"),(260,272,"kuya"),(343,357,"kuya"),(358,368,"nilo"),
          (394,408,"liza"),(415,422,"kuya"),(423,427,"nilo"),(435,455,"kuya"),(472,539,"nilo")]
def spk(i):
    for a,b,s in ranges:
        if a<=i<=b: return s
    return "narrator"
W=[]
for i,w in enumerate(words):
    W.append({"w":w["w"],"s":w["s"],"e":w["e"],"speaker":spk(i)})
# caption lines: split into clauses (sentence ends, commas/colons, speaker changes), then split long
# clauses into balanced chunks of <= 30 chars so no caption line is a dangling single word
lines=[]
clauses=[]; buf=[]
for i,w in enumerate(W):
    if buf and buf[0]["speaker"]!=w["speaker"]:
        clauses.append(buf); buf=[]
    buf.append(w)
    if re.search(r'[.!?,:]["”]?$',w["w"]):
        clauses.append(buf); buf=[]
if buf: clauses.append(buf)
# merge very short clauses (<= 12 chars) with the following clause of same speaker when the result fits
merged=[]
for c in clauses:
    if merged:
        prev=merged[-1]
        ptxt=" ".join(x["w"] for x in prev); ctxt=" ".join(x["w"] for x in c)
        if prev[0]["speaker"]==c[0]["speaker"] and (len(ptxt)<=12 or len(ctxt)<=8) and len(ptxt)+1+len(ctxt)<=30 and not re.search(r'[.!?]["”]?$',prev[-1]["w"]):
            merged[-1]=prev+c; continue
    merged.append(c)
MAXC=30
for c in merged:
    txt=" ".join(x["w"] for x in c)
    n=max(1,-(-len(txt)//MAXC))
    target=len(txt)/n
    chunk=[]; acc=0
    for w in c:
        chunk.append(w); acc+=len(w["w"])+1
        if acc>=target-2 and len(chunk)>=2 and len(lines)>=0 and n>1 and w is not c[-1]:
            rest=" ".join(x["w"] for x in c[c.index(w)+1:])
            if len(rest)>=6:
                lines.append({"text":" ".join(x["w"] for x in chunk),"s":chunk[0]["s"],"e":chunk[-1]["e"],"accent":chunk[0]["speaker"]!="narrator"})
                chunk=[]; acc=0; n-=1
                remaining=" ".join(x["w"] for x in c[c.index(w)+1:])
                target=len(remaining)/max(1,n)
    if chunk:
        lines.append({"text":" ".join(x["w"] for x in chunk),"s":chunk[0]["s"],"e":chunk[-1]["e"],"accent":chunk[0]["speaker"]!="narrator"})
# extend each line end to next start (max +0.5s) so captions don't flicker
for k in range(len(lines)):
    nxt = lines[k+1]["s"] if k+1<len(lines) else lines[k]["e"]+0.6
    lines[k]["e"]=round(min(nxt, lines[k]["e"]+0.5),3)
with open(out,"w",encoding="utf-8") as f:
    f.write("// AUTO-GENERATED from voice/puto_ni_nanay/words.json (Gendesu narration, atempo 1.10). Do not edit by hand.\n")
    f.write('import type { WordTiming } from "../characters/types";\nimport type { CaptionBeat } from "../overlays/OverlayLayer";\n\n')
    f.write("export const PUTO_WORDS: WordTiming[] = "+json.dumps([{**w,"stress":bool(re.search(r'[!?]',w["w"]))} for w in W],ensure_ascii=False)+";\n\n")
    f.write("export const PUTO_CAPTIONS: CaptionBeat[] = "+json.dumps(lines,ensure_ascii=False,indent=0)+";\n")
print(len(W),"words",len(lines),"caption lines; max len",max(len(l["text"]) for l in lines))

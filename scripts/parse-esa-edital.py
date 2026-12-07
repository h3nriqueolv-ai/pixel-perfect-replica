"""Converte a 'Relação dos assuntos do Exame Intelectual' do edital ESA (texto extraído do PDF) em JSON.
Uso: python3 scripts/parse-esa-edital.py <texto.txt> > src/data/esa/edital-2027.json
Para um novo edital: extrair o texto do PDF, rodar de novo e revisar o diff."""
import json, re, sys
src = open(sys.argv[1]).read().replace("ﬁ", "fi").replace("ﬂ", "fl")
start = src.index("7. RELAÇÃO DOS ASSUNTOS DO EXAME INTELECTUAL")
lines = [l.strip() for l in src[start:].splitlines()[1:]]
lines = [l for l in lines if l and "Imprensa Nacional" not in l and not l.startswith("https://in.gov.br") and not l.startswith("Este conteúdo")]
IDS = {"a": "mat", "b": "por", "c": "his", "d": "geo", "e": "ing", "f": "tmu", "g": None, "h": "enf"}
AREAS = {"mat": ["geral","musica","saude"], "por": ["geral","musica","saude"], "his": ["geral","musica","saude"],
         "geo": ["geral","musica","saude"], "ing": ["geral","musica","saude"], "tmu": ["musica"], "enf": ["saude"]}
subjects, subj, topic, group, last, skip = [], None, None, None, None, False
for l in lines:
    m = re.match(r"^([a-h])\. ([A-ZÁÉÍÓÚÂÊÔÃÇ ]+)$", l)
    if m:
        sid = IDS[m.group(1)]; topic = group = last = None; skip = sid is None
        subj = None if skip else {"id": sid, "name": m.group(2).title().replace(" Do ", " do "), "areas": AREAS[sid], "notes": [], "topics": []}
        if subj: subjects.append(subj)
        continue
    if skip or subj is None: continue
    m = re.match(r"^[a-z]\.\d\. (.+)$", l)
    if m: group = m.group(1).title().replace(" ", " "); topic = last = None; continue
    m = re.match(r"^(\d+)\) (.+)$", l)
    if m:
        if m.group(2).lower().startswith("bibliografia"): topic = last = None; skip_bib = True; subj["_bib"] = True; continue
        subj["_bib"] = False
        n = len(subj["topics"]) + 1
        topic = {"id": f"esa-{subj['id']}-{n}", "code": str(n), "title": m.group(2), "group": group, "subtopics": []}
        subj["topics"].append(topic); last = topic; continue
    if subj.get("_bib"): continue
    m = re.match(r"^(?:[a-z]\)|-) (.+)$", l)
    if m and topic is not None:
        k = len(topic["subtopics"]) + 1
        st = {"id": f"{topic['id']}.{k}", "code": f"{topic['code']}.{k}", "title": m.group(1)}
        topic["subtopics"].append(st); last = st; continue
    if l.startswith("Obs"): subj["notes"].append(l); last = None; continue
    if last is not None: last["title"] += " " + l
    elif topic is None: subj["notes"].append(l) if not subj["notes"] else subj["notes"].__setitem__(-1, subj["notes"][-1] + " " + l)
clean = lambda t: re.sub(r"[;,]?\s*(e|e\.)?\s*$", "", re.sub(r"\s+", " ", t)).rstrip(".;")
for s in subjects:
    s.pop("_bib", None)
    for t in s["topics"]:
        t["title"] = clean(t["title"])
        for st in t["subtopics"]: st["title"] = clean(st["title"])
json.dump(subjects, sys.stdout, ensure_ascii=False, indent=1)

"""Generates the PNG illustrations in ../assets from inline SVG drawings.
Run:  py tools/make_assets.py   (requires PyMuPDF)"""
import pathlib
import pymupdf

OUT = pathlib.Path(__file__).resolve().parent.parent / "assets"
OUT.mkdir(exist_ok=True)
W, H = 640, 400

def frame(bg1, bg2, body, title):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">
<rect width="{W}" height="{H}" fill="#ffffff"/>
<rect width="{W}" height="{H}" rx="28" fill="{bg1}"/>
<circle cx="{W-60}" cy="{H+40}" r="260" fill="{bg2}" opacity="0.7"/>
{body}
<text x="32" y="{H-28}" font-family="Helvetica" font-size="26" font-weight="bold" fill="#0f172a">{title}</text>
</svg>'''

def coin(x, y, r=26):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#fbbf24" stroke="#b45309" stroke-width="4"/>'
            f'<text x="{x}" y="{y+10}" text-anchor="middle" font-family="Helvetica" font-size="{int(r*1.1)}" font-weight="bold" fill="#92400e">Rs</text>')

def table(x, y, s=1.0):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            '<rect x="0" y="0" width="190" height="22" rx="6" fill="#92400e"/>'
            '<rect x="12" y="22" width="16" height="110" fill="#78350f"/><rect x="162" y="22" width="16" height="110" fill="#78350f"/>'
            '<rect x="0" y="-6" width="190" height="10" rx="5" fill="#b45309"/></g>')

def chair(x, y, s=1.0, c="#2563eb"):
    return (f'<g transform="translate({x},{y}) scale({s})">'
            f'<rect x="0" y="0" width="16" height="140" rx="4" fill="{c}"/>'
            f'<rect x="0" y="70" width="80" height="16" rx="4" fill="{c}"/>'
            f'<rect x="64" y="86" width="14" height="54" fill="{c}"/><rect x="2" y="86" width="14" height="54" fill="{c}"/>'
            f'<rect x="4" y="6" width="10" height="60" rx="3" fill="#93c5fd"/></g>')

def axes_mini(x, y, w, h):
    return (f'<g transform="translate({x},{y})">'
            f'<rect x="-10" y="-10" width="{w+30}" height="{h+30}" rx="14" fill="#fff" opacity=".9"/>'
            f'<polygon points="0,{h} {w*0.62},{h} {w*0.42},{h*0.35} 0,{h*0.15}" fill="#22c55e" fill-opacity=".45" stroke="#15803d" stroke-width="2"/>'
            f'<line x1="0" y1="{h}" x2="{w+8}" y2="{h}" stroke="#0f172a" stroke-width="3"/><line x1="0" y1="{h}" x2="0" y2="-6" stroke="#0f172a" stroke-width="3"/>'
            f'<line x1="-4" y1="{h*0.05}" x2="{w*0.7}" y2="{h*1.0}" stroke="#2563eb" stroke-width="3"/>'
            f'<line x1="0" y1="{h*0.15}" x2="{w*0.95}" y2="{h*0.55}" stroke="#dc2626" stroke-width="3" opacity="0"/>'
            f'<circle cx="{w*0.42}" cy="{h*0.35}" r="7" fill="#f59e0b" stroke="#0f172a" stroke-width="2"/></g>')

scenes = {
    "dealer": frame("#fff7ed", "#fde68a",
        table(70, 150, 1.05) + chair(300, 120, 1.0) + chair(400, 140, 0.85, "#7c3aed") +
        coin(520, 90) + coin(565, 130, 22) + coin(505, 150, 18) +
        '<rect x="470" y="200" width="140" height="70" rx="12" fill="#fff" stroke="#e2e8f0" stroke-width="3"/>'
        '<text x="540" y="232" text-anchor="middle" font-family="Helvetica" font-size="20" fill="#0f172a">Budget</text>'
        '<text x="540" y="258" text-anchor="middle" font-family="Helvetica" font-size="20" font-weight="bold" fill="#15803d">50,000</text>',
        "Tables &amp; chairs: maximise profit"),
    "diet": frame("#ecfdf5", "#bbf7d0",
        '<ellipse cx="170" cy="230" rx="120" ry="30" fill="#0f766e" opacity=".25"/>'
        '<path d="M60 170 Q170 300 280 170 Z" fill="#f97316"/><ellipse cx="170" cy="170" rx="110" ry="24" fill="#fdba74"/>'
        '<circle cx="130" cy="160" r="20" fill="#16a34a"/><circle cx="175" cy="150" r="22" fill="#dc2626"/><circle cx="215" cy="165" r="18" fill="#facc15"/>'
        '<path d="M330 170 Q430 300 530 170 Z" fill="#2563eb"/><ellipse cx="430" cy="170" rx="100" ry="22" fill="#93c5fd"/>'
        '<circle cx="395" cy="160" r="16" fill="#a16207"/><circle cx="435" cy="152" r="18" fill="#fde047"/><circle cx="470" cy="162" r="15" fill="#65a30d"/>'
        '<g font-family="Helvetica" font-weight="bold" font-size="22"><rect x="455" y="40" width="64" height="40" rx="20" fill="#fff"/><text x="487" y="68" text-anchor="middle" fill="#ea580c">Vit A</text>'
        '<rect x="540" y="80" width="64" height="40" rx="20" fill="#fff"/><text x="572" y="108" text-anchor="middle" fill="#16a34a">Vit C</text></g>'
        '<text x="170" y="290" text-anchor="middle" font-family="Helvetica" font-size="22" fill="#0f172a">Food I</text>'
        '<text x="430" y="290" text-anchor="middle" font-family="Helvetica" font-size="22" fill="#0f172a">Food II</text>',
        "Diet problem: minimise cost"),
    "factory": frame("#eff6ff", "#c7d2fe",
        '<path d="M40 300 L40 170 L130 120 L130 170 L220 120 L220 170 L310 120 L310 300 Z" fill="#475569"/>'
        '<rect x="250" y="60" width="34" height="110" fill="#334155"/><circle cx="280" cy="45" r="16" fill="#cbd5e1" opacity=".8"/><circle cx="305" cy="25" r="12" fill="#cbd5e1" opacity=".6"/>'
        '<rect x="70" y="210" width="40" height="40" fill="#fde68a"/><rect x="150" y="210" width="40" height="40" fill="#fde68a"/><rect x="230" y="210" width="40" height="40" fill="#fde68a"/>'
        '<g transform="translate(450,150)"><circle r="62" fill="#2563eb"/><circle r="26" fill="#eff6ff"/>'
        + "".join(f'<rect x="-12" y="-80" width="24" height="26" fill="#2563eb" transform="rotate({a})"/>' for a in range(0, 360, 45)) +
        '</g><g transform="translate(560,250)"><circle r="38" fill="#7c3aed"/><circle r="15" fill="#eff6ff"/>'
        + "".join(f'<rect x="-8" y="-50" width="16" height="16" fill="#7c3aed" transform="rotate({a})"/>' for a in range(0, 360, 60)) +
        '</g><rect x="330" y="290" width="290" height="14" rx="7" fill="#94a3b8"/>',
        "Manufacturing: machine hours"),
    "transport": frame("#fdf4ff", "#e9d5ff",
        '<rect x="40" y="90" width="110" height="80" fill="#7c3aed"/><polygon points="40,90 95,55 150,90" fill="#5b21b6"/><text x="95" y="140" text-anchor="middle" font-family="Helvetica" font-size="28" font-weight="bold" fill="#fff">P</text>'
        '<rect x="40" y="210" width="110" height="80" fill="#7c3aed"/><polygon points="40,210 95,175 150,210" fill="#5b21b6"/><text x="95" y="260" text-anchor="middle" font-family="Helvetica" font-size="28" font-weight="bold" fill="#fff">Q</text>'
        + "".join(f'<rect x="500" y="{y}" width="90" height="58" rx="8" fill="#f59e0b"/><text x="545" y="{y+38}" text-anchor="middle" font-family="Helvetica" font-size="24" font-weight="bold" fill="#fff">{n}</text>' for y, n in ((50, "A"), (145, "B"), (240, "C")))
        + "".join(f'<line x1="150" y1="{y1}" x2="500" y2="{y2}" stroke="#a855f7" stroke-width="3" stroke-dasharray="10 8"/>' for y1 in (130, 250) for y2 in (79, 174, 269)) +
        '<g transform="translate(270,150)"><rect x="0" y="0" width="80" height="40" rx="6" fill="#0ea5e9"/><rect x="80" y="12" width="34" height="28" rx="5" fill="#0369a1"/>'
        '<circle cx="18" cy="44" r="10" fill="#0f172a"/><circle cx="92" cy="44" r="10" fill="#0f172a"/></g>',
        "Transportation: minimise cost"),
    "farm": frame("#f0fdf4", "#d9f99d",
        '<circle cx="560" cy="70" r="40" fill="#facc15"/>'
        '<path d="M0 200 Q160 150 320 200 T640 200 L640 360 L0 360 Z" fill="#65a30d"/>'
        + "".join(f'<line x1="{x}" y1="210" x2="{x-40}" y2="350" stroke="#3f6212" stroke-width="4"/>' for x in range(60, 320, 40))
        + "".join(f'<circle cx="{x}" cy="{y}" r="9" fill="#fde047"/>' for x in range(360, 620, 36) for y in (235, 275, 315)) +
        '<rect x="300" y="205" width="8" height="150" fill="#fff" opacity=".7"/>'
        '<g transform="translate(70,70)"><rect x="0" y="20" width="60" height="80" rx="10" fill="#0ea5e9"/><rect x="18" y="0" width="24" height="24" rx="4" fill="#0369a1"/>'
        '<text x="30" y="72" text-anchor="middle" font-family="Helvetica" font-size="18" font-weight="bold" fill="#fff">L</text></g>',
        "Allocation: land &amp; resources"),
    "airline": frame("#f0f9ff", "#bae6fd",
        '<g transform="translate(320,170) rotate(-12)"><ellipse cx="0" cy="0" rx="230" ry="38" fill="#fff" stroke="#0369a1" stroke-width="4"/>'
        '<path d="M-40 -10 L-120 -140 L-70 -140 L40 -10 Z" fill="#0369a1"/><path d="M-40 10 L-120 140 L-70 140 L40 10 Z" fill="#0284c7"/>'
        '<path d="M-200 -10 L-240 -90 L-205 -90 L-170 -10 Z" fill="#0369a1"/>'
        + "".join(f'<circle cx="{x}" cy="-6" r="8" fill="#38bdf8"/>' for x in range(-150, 190, 30)) +
        '<rect x="80" y="-30" width="60" height="18" rx="6" fill="#f59e0b"/></g>'
        '<g font-family="Helvetica" font-size="20" font-weight="bold"><rect x="40" y="280" width="190" height="40" rx="10" fill="#f59e0b"/><text x="135" y="307" text-anchor="middle" fill="#fff">Executive x</text>'
        '<rect x="410" y="280" width="190" height="40" rx="10" fill="#0284c7"/><text x="505" y="307" text-anchor="middle" fill="#fff">Economy y</text></g>',
        "Allocation: seats on a flight"),
}

for name, svg in scenes.items():
    doc = pymupdf.open(stream=svg.encode("utf-8"), filetype="svg")
    pix = doc[0].get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5), alpha=False)
    pix.save(str(OUT / f"{name}.png"))
    print("wrote", name, pix.width, "x", pix.height)


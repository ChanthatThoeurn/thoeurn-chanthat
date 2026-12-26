"""Rebuild the HR portfolio and certificate PDFs: python3 scripts/export-pdf.py.

Uses Node.js to read the site's data and Pillow to decode certificate images.
PDF text remains searchable; certificate scans are embedded without resampling.
"""
import json
import re
import subprocess
import textwrap
import zlib
from html import unescape
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
data = json.loads(subprocess.check_output([
    'node', '-e',
    "const fs=require('fs'),vm=require('vm');let c={};vm.createContext(c);"
    "for(const f of ['js/config.js','js/data.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);"
    "console.log(JSON.stringify(c));"
], cwd=ROOT))
html = (ROOT / 'index.html').read_text()


def plain(value):
    return unescape(re.sub('<[^>]+>', '', value)).strip()


def paragraphs(section):
    body = re.search(r'<section[^>]*id="' + section + r'"[^>]*>(.*?)</section>', html, re.S)[1]
    return [plain(p) for p in re.findall(r'<p\b[^>]*>(.*?)</p>', body, re.S)]


def literal(value):
    value = value.replace('→', ' > ').replace('↗', '').replace('↓', '').replace('☸', '')
    return value.encode('cp1252', errors='replace').replace(b'\\', b'\\\\').replace(b'(', b'\\(').replace(b')', b'\\)')


class PDF:
    def __init__(self):
        self.objects = [b'', b'']
        self.regular = self.add(b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
        self.bold = self.add(b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
        self.pages = []
        self.commands = None

    def add(self, value):
        self.objects.append(value)
        return len(self.objects)

    def text(self, value, x, y, size=11, bold=False, color='0.08 0.13 0.22'):
        self.commands.append(f'BT /F{2 if bold else 1} {size} Tf {color} rg 1 0 0 1 {x} {y} Tm ('.encode() + literal(value) + b') Tj ET')

    def rect(self, x, top, width, height, color):
        self.commands.append(f'{color} rg {x} {self.height-top-height} {width} {height} re f'.encode())

    def label(self, value, x, top, size=11, bold=False, color='0.08 0.13 0.22'):
        self.text(value, x, self.height-top-size, size, bold, color)

    def paragraph(self, value, x, top, width, size=10, color='0.30 0.36 0.43', bold=False):
        lines = textwrap.wrap(value, width=int(width / (size * 0.55)))
        for i, line in enumerate(lines):
            self.label(line, x, top + i * size * 1.5, size, bold, color)
        return top + len(lines) * size * 1.5

    def picture(self, source, x, top, width, height):
        with Image.open(ROOT / source) as im:
            w, h = im.size
            raw = zlib.compress(im.convert('RGB').tobytes())
        obj = self.add(f'<< /Type /XObject /Subtype /Image /Width {w} /Height {h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /Length {len(raw)} >>\nstream\n'.encode() + raw + b'\nendstream')
        scale = min(width / w, height / h)
        dw, dh = w * scale, h * scale
        i = len(self.images)
        self.images.append(obj)
        self.commands.append(f'q {dw:.2f} 0 0 {dh:.2f} {x+(width-dw)/2:.2f} {self.height-top-dh:.2f} cm /I{i} Do Q'.encode())

    def page(self, title, landscape=False):
        self.finish()
        self.width, self.height = (842, 595) if landscape else (595, 842)
        self.commands, self.images = [], []
        self.rect(0, 0, self.width, self.height, '0.97 0.97 0.95')
        self.rect(0, 0, self.width, 8, '0.05 0.55 0.51')
        self.label('TC / THOEURN CHANTHAT', 38, 28, 9, True)
        self.label('DEVOPS ENGINEER', self.width - 145, 28, 8, True, '0.05 0.45 0.42')
        self.label(title, 38, 65, 27, True)
        self.y = self.height - 116

    def block(self, value, size=11, bold=False):
        lines = textwrap.wrap(value, width=int((self.width - 84) / (size * 0.56)))
        if self.y - len(lines) * (size + 5) < 48:
            self.page('Portfolio / continued')
        for line in lines:
            self.text(line, 42, self.y, size, bold)
            self.y -= size + 5
        self.y -= 7

    def certificate(self, cert):
        self.page(cert['title'], landscape=True)
        self.label(cert['issuer'] + '  /  ' + cert['date'] + '  /  Certificate of completion', 38, 104, 10)
        self.picture(cert['image'], 38, 135, self.width-76, self.height-179)

    def finish(self):
        if self.commands is None:
            return
        self.rect(38, self.height-36, self.width-76, 1, '0.78 0.82 0.81')
        self.text(data['PROFILE']['domain'], 38, 20, 8)
        self.text(f'PORTFOLIO  /  {len(self.pages) + 1:02}', self.width-118, 20, 8)
        stream = b'\n'.join(self.commands)
        content = self.add(f'<< /Length {len(stream)} >>\nstream\n'.encode() + stream + b'\nendstream')
        images = ' '.join(f'/I{i} {n} 0 R' for i, n in enumerate(self.images))
        page = self.add(f'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {self.width} {self.height}] /Resources << /Font << /F1 {self.regular} 0 R /F2 {self.bold} 0 R >> /XObject << {images} >> >> /Contents {content} 0 R >>'.encode())
        self.pages.append(page)
        self.commands = None

    def save(self, path):
        self.finish()
        self.objects[0] = b'<< /Type /Catalog /Pages 2 0 R >>'
        self.objects[1] = f'<< /Type /Pages /Count {len(self.pages)} /Kids [{" ".join(f"{p} 0 R" for p in self.pages)}] >>'.encode()
        output = bytearray(b'%PDF-1.4\n%\xe2\xe3\xcf\xd3\n')
        offsets = [0]
        for i, obj in enumerate(self.objects, 1):
            offsets.append(len(output))
            output.extend(f'{i} 0 obj\n'.encode() + obj + b'\nendobj\n')
        start = len(output)
        output.extend(f'xref\n0 {len(offsets)}\n0000000000 65535 f \n'.encode())
        for offset in offsets[1:]:
            output.extend(f'{offset:010d} 00000 n \n'.encode())
        output.extend(f'trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{start}\n%%EOF\n'.encode())
        path.write_bytes(output)
        print(f'{path.relative_to(ROOT)}: {len(self.pages)} pages, {len(output):,} bytes')


NAVY = '0.06 0.12 0.19'
TEAL = '0.05 0.45 0.42'
WHITE = '1 1 1'
MUTED = '0.72 0.81 0.83'
pdf = PDF()
profile = data['PROFILE']
pdf.page('')
pdf.rect(0, 56, 595, 250, NAVY)
pdf.rect(38, 85, 30, 4, '0.20 0.78 0.68')
pdf.label('CLOUD / AUTOMATION / DELIVERY', 38, 103, 9, True, MUTED)
pdf.label('Thoeurn', 38, 128, 37, True, WHITE)
pdf.label('Chanthat', 38, 170, 37, True, WHITE)
pdf.label('DevOps Engineer', 39, 224, 17, False, WHITE)
pdf.label('Cambodia  ·  Open to opportunities', 39, 259, 10, False, MUTED)
pdf.rect(376, 87, 182, 182, '0.20 0.78 0.68')
pdf.picture(profile['photo'], 382, 93, 170, 170)
pdf.label('01 / PROFILE', 38, 330, 9, True, TEAL)
pdf.paragraph('Reliable systems. Repeatable infrastructure.', 38, 350, 510, 23, NAVY, True)
pdf.paragraph(paragraphs('home')[0], 38, 417, 510, 11)
pdf.label('CORE CAPABILITIES', 38, 495, 9, True, TEAL)
for i, (title, _, skills) in enumerate(data['cats']):
    x, top = 38 + (i % 2) * 265, 520 + (i // 2) * 67
    pdf.rect(x, top, 249, 59, WHITE)
    pdf.rect(x, top, 3, 59, '0.05 0.55 0.51')
    pdf.label(title, x+13, top+9, 10, True)
    pdf.paragraph(', '.join(skills), x+13, top+27, 224, 9)
pdf.label('LET’S CONNECT', 38, 739, 8, True, TEAL)
pdf.label(profile['email'], 38, 756, 10)
pdf.label(profile['github'], 38, 774, 9)

pdf.page('Selected projects')
pdf.paragraph('Hands-on labs and assignments across cloud, platform and data engineering.', 38, 108, 510, 11)
for i, (title, category, kind, _, color, description, skills) in enumerate(data['projs']):
    top = 160 + i * 151
    pdf.rect(38, top, 519, 136, WHITE)
    pdf.rect(38, top, 4, 136, '0.05 0.55 0.51')
    pdf.label(f'0{i+1}', 52, top+15, 22, True, TEAL)
    pdf.label(category.upper() + '  /  ' + kind.upper(), 92, top+14, 8, True, TEAL)
    pdf.label(title, 92, top+31, 17, True)
    end = pdf.paragraph(description, 92, top+58, 437, 10)
    pdf.paragraph('TOOLS  /  ' + ' · '.join(skills), 92, max(end+7, top+103), 437, 8, TEAL)

pdf.page('Learning & credentials')
pdf.paragraph('Infrastructure should be repeatable by design.', 38, 108, 510, 15, NAVY, True)
top = 142
for p in paragraphs('about'):
    top = pdf.paragraph(p, 38, top, 510, 10) + 9
pdf.label('THE LEARNING JOURNEY', 38, 253, 9, True, TEAL)
pdf.rect(49, 285, 1, 309, '0.65 0.77 0.75')
for i, (_, title, subtitle, description) in enumerate(data['tl']):
    top = 279 + i * 65
    pdf.rect(38, top, 23, 23, TEAL)
    pdf.label(str(i+1).zfill(2), 43, top+5, 10, True, WHITE)
    pdf.label(title + ' / ' + subtitle, 76, top, 10, True)
    pdf.paragraph(description, 76, top+20, 476, 9)
pdf.label('CERTIFICATES', 38, 625, 9, True, TEAL)
for i, cert in enumerate(data['certs']):
    top = 650+i*44
    pdf.rect(38, top, 519, 38, WHITE)
    pdf.label(cert['title'], 49, top+5, 11, True)
    pdf.label(cert['issuer'] + '  ·  ' + cert['date'] + '  /  Full scan on page ' + str(5+i), 49, top+22, 8, False, TEAL)

pdf.page('How the systems connect')
pdf.paragraph('Reference architecture / a learning portfolio, not a live deployment.', 38, 108, 510, 10)
nodes = re.findall(r'<div class="arch-node[^\"]*">.*?<b>(.*?)</b><small>(.*?)</small>', html, re.S)
for row in range(2):
    top = 167+row*112
    pdf.label(['01 / DELIVERY', '02 / PLATFORM'][row], 38, top-22, 9, True, TEAL)
    for col, (title, detail) in enumerate(nodes[row*3:row*3+3]):
        x = 38+col*177
        pdf.rect(x, top, 165, 74, NAVY)
        pdf.paragraph(plain(title), x+12, top+12, 141, 11, WHITE, True)
        pdf.paragraph(plain(detail), x+12, top+41, 141, 9, MUTED)
pdf.rect(38, 368, 519, 45, TEAL)
pdf.label('03 / OBSERVE > LEARN > IMPROVE', 50, 377, 10, True, WHITE)
pdf.label('Prometheus · Grafana · logs · alerts', 50, 394, 9, False, WHITE)
pdf.label('AWS DELIVERY WALKTHROUGH', 38, 438, 9, True, TEAL)
steps = re.findall(r'<button[^>]*class="flow-step".*?<b>(.*?)</b><small>(.*?)</small>', html, re.S)
for i, (title, detail) in enumerate(steps):
    x, top = 38+(i%2)*265, 464+(i//2)*48
    pdf.label(f'{i+1:02}', x, top, 12, True, TEAL)
    pdf.label(plain(title), x+28, top, 10, True)
    pdf.paragraph(plain(detail), x+28, top+16, 217, 8)
for i, (title, body) in enumerate(re.findall(r'<div class="principle rv">.*?<b>(.*?)</b><p>(.*?)</p>', html, re.S)):
    x = 38+i*177
    pdf.rect(x, 679, 165, 98, WHITE)
    end = pdf.paragraph(plain(title), x+10, 690, 145, 10, NAVY, True)
    pdf.paragraph(plain(body), x+10, end+8, 145, 9)

for cert in data['certs']:
    pdf.certificate(cert)
pdf.save(ROOT / 'assets/Thoeurn-Chanthat-Portfolio.pdf')
cert_pdf = PDF()
for cert in data['certs']:
    cert_pdf.certificate(cert)
cert_pdf.save(ROOT / 'assets/certs/certificates.pdf')



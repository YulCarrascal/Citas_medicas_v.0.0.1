import re
from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT

def set_run_font(run, size=11, bold=False, italic=False, color=None, name='Calibri'):
    run.font.name = name
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    if color:
        run.font.color.rgb = color

def add_inline_runs(paragraph, text, size=11, base_bold=False, base_italic=False, color=None):
    # Handle **bold**, *italic*, `code`
    pattern = re.compile(r'(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)')
    pos = 0
    for m in pattern.finditer(text):
        if m.start() > pos:
            run = paragraph.add_run(text[pos:m.start()])
            set_run_font(run, size=size, bold=base_bold, italic=base_italic, color=color)
        token = m.group(0)
        if token.startswith('**') and token.endswith('**'):
            run = paragraph.add_run(token[2:-2])
            set_run_font(run, size=size, bold=True, italic=base_italic, color=color)
        elif token.startswith('`') and token.endswith('`'):
            run = paragraph.add_run(token[1:-1])
            set_run_font(run, size=size, bold=base_bold, italic=base_italic, color=RGBColor(0x33,0x33,0x33))
            run.font.name = 'Consolas'
        elif token.startswith('*') and token.endswith('*'):
            run = paragraph.add_run(token[1:-1])
            set_run_font(run, size=size, bold=base_bold, italic=True, color=color)
        pos = m.end()
    if pos < len(text):
        run = paragraph.add_run(text[pos:])
        set_run_font(run, size=size, bold=base_bold, italic=base_italic, color=color)
    if not paragraph.runs:
        run = paragraph.add_run('')
        set_run_font(run, size=size, bold=base_bold, italic=base_italic, color=color)

def parse_table(lines, start):
    # lines[start] is header, start+1 separator, rest data until non-table
    rows = []
    i = start
    while i < len(lines) and lines[i].strip().startswith('|'):
        row = [c.strip() for c in lines[i].strip().strip('|').split('|')]
        rows.append(row)
        i += 1
    if len(rows) >= 2:
        # remove separator row (second)
        header = rows[0]
        data = rows[2:] if len(rows) > 2 else []
        return header, data, i
    return None, None, start + 1

def add_md_table(doc, header, data):
    cols = len(header)
    table = doc.add_table(rows=1, cols=cols)
    table.style = 'Light List Accent 1'
    table.autofit = True
    hdr_cells = table.rows[0].cells
    for idx, h in enumerate(header):
        hdr_cells[idx].text = ''
        p = hdr_cells[idx].paragraphs[0]
        add_inline_runs(p, h, size=10, base_bold=True)
    for row_data in data:
        row_cells = table.add_row().cells
        for idx in range(cols):
            val = row_data[idx] if idx < len(row_data) else ''
            row_cells[idx].text = ''
            p = row_cells[idx].paragraphs[0]
            add_inline_runs(p, val, size=10)
    doc.add_paragraph('')  # spacing

def convert(md_path, out_path):
    doc = Document()

    # Page setup
    section = doc.sections[0]
    section.page_width = Cm(21.59)
    section.page_height = Cm(27.94)
    section.left_margin = Cm(2.54)
    section.right_margin = Cm(2.54)
    section.top_margin = Cm(2.54)
    section.bottom_margin = Cm(2.54)

    # Default style
    style = doc.styles['Normal']
    style.font.name = 'Calibri'
    style.font.size = Pt(11)
    pf = style.paragraph_format
    pf.space_after = Pt(6)
    pf.line_spacing = 1.15

    with open(md_path, 'r', encoding='utf-8') as f:
        lines = f.read().splitlines()

    i = 0
    in_code = False
    code_lines = []
    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        # code fence
        if stripped.startswith('```'):
            if not in_code:
                in_code = True
                code_lines = []
            else:
                in_code = False
                p = doc.add_paragraph()
                p.paragraph_format.space_after = Pt(2)
                run = p.add_run('\n'.join(code_lines))
                run.font.name = 'Consolas'
                run.font.size = Pt(9.5)
                run.font.color.rgb = RGBColor(0x22,0x22,0x22)
                p.paragraph_format.left_indent = Cm(0.5)
            i += 1
            continue
        if in_code:
            code_lines.append(line)
            i += 1
            continue

        # horizontal rule
        if stripped in ('---', '***', '___'):
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(6)
            p.paragraph_format.space_after = Pt(6)
            run = p.add_run('_' * 78)
            run.font.color.rgb = RGBColor(0x99,0x99,0x99)
            run.font.size = Pt(9)
            i += 1
            continue

        # table
        if stripped.startswith('|') and i + 1 < len(lines) and re.match(r'^\s*\|?\s*[-: ]+\|', lines[i+1]):
            header, data, next_i = parse_table(lines, i)
            if header:
                add_md_table(doc, header, data)
                i = next_i
                continue

        # headings
        m = re.match(r'^(#{1,6})\s+(.*)$', stripped)
        if m:
            level = len(m.group(1))
            text = m.group(2).strip()
            # remove markdown anchors in text? none in our doc
            if level == 1:
                p = doc.add_paragraph()
                p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                add_inline_runs(p, text, size=20, base_bold=True, color=RGBColor(0x1A,0x3A,0x5C))
                p.paragraph_format.space_before = Pt(12)
                p.paragraph_format.space_after = Pt(12)
            elif level == 2:
                p = doc.add_paragraph()
                add_inline_runs(p, text, size=16, base_bold=True, color=RGBColor(0x1A,0x3A,0x5C))
                p.paragraph_format.space_before = Pt(14)
                p.paragraph_format.space_after = Pt(6)
            elif level == 3:
                p = doc.add_paragraph()
                add_inline_runs(p, text, size=13, base_bold=True, color=RGBColor(0x2C,0x5F,0x8A))
                p.paragraph_format.space_before = Pt(10)
                p.paragraph_format.space_after = Pt(4)
            else:
                p = doc.add_paragraph()
                add_inline_runs(p, text, size=11, base_bold=True, color=RGBColor(0x33,0x33,0x33))
                p.paragraph_format.space_before = Pt(8)
                p.paragraph_format.space_after = Pt(2)
            i += 1
            continue

        # blockquote
        if stripped.startswith('> '):
            text = stripped[2:]
            p = doc.add_paragraph()
            p.paragraph_format.left_indent = Cm(0.8)
            add_inline_runs(p, text, size=11, base_italic=True, color=RGBColor(0x44,0x44,0x44))
            i += 1
            continue

        # unordered list
        if re.match(r'^[-*]\s+', stripped):
            text = re.sub(r'^[-*]\s+', '', stripped)
            p = doc.add_paragraph(style='List Bullet')
            add_inline_runs(p, text, size=11)
            i += 1
            continue

        # ordered list
        om = re.match(r'^(\d+)\.\s+(.*)$', stripped)
        if om:
            text = om.group(2)
            p = doc.add_paragraph(style='List Number')
            add_inline_runs(p, text, size=11)
            i += 1
            continue

        # empty line
        if stripped == '':
            i += 1
            continue

        # normal paragraph
        p = doc.add_paragraph()
        add_inline_runs(p, stripped, size=11)
        i += 1

    doc.save(out_path)
    print(f'OK: {out_path}')

if __name__ == '__main__':
    import sys
    md = sys.argv[1] if len(sys.argv) > 1 else 'MANUAL_USUARIO.md'
    out = sys.argv[2] if len(sys.argv) > 2 else 'MANUAL_USUARIO.docx'
    convert(md, out)

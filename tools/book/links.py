"""Turn the printed guide's portable references into PDF destinations.
Only the document structure is touched. All page and image streams stay intact.
"""
from pathlib import Path
import json
import pikepdf
import sys
from pypdf import PdfReader
from tempfile import TemporaryDirectory
import shutil
from subprocess import check_output
from unicodedata import normalize

root=Path(__file__).resolve().parents[2]
work=root/'.work/book'
source=work/'paginated.pdf'
out=root/'dist/MidnightTavern_Manual.pdf'
pages=json.loads((work/'pages.json').read_text())
index={row['id']:i for i,row in enumerate(pages)}
assert len(index)==len(pages)==36
if '--verify' not in sys.argv:
    from pikepdf import Name, Array, Dictionary, OutlineItem, OutlineItemFlag
    # Keep Chromium's annotated text tree intact, including indirect references
    # back from the accessibility structure to individual links.
    with pikepdf.open(source) as doc:
        assert not doc.check_pdf_syntax()
        if '/Outlines' in doc.Root:
            del doc.Root['/Outlines']
        doc.Root.PageLayout=Name.SinglePage
        doc.Root.PageMode=Name.UseNone
        def reference(n):
            return Array([doc.pages[n].obj,Name.Fit])
        doc.Root.OpenAction=reference(0)
        doc.docinfo['/Title']='零时酒馆 · 末班列车 / Midnight Tavern · Station 79 Field Guide'
        doc.docinfo['/Author']='汤凯华 / Kaihua Tang'
        doc.docinfo['/Subject']='零时酒馆 3.1.0 · 玩法、剧情与美术 / Midnight Tavern 3.1.0 · An illustrated guide to the tavern, combat and story · CC BY-SA 3.0'
        doc.docinfo['/Keywords']='零时酒馆, Midnight Tavern, Station 79, bilingual, tabletop, handbook'
        section=None
        with doc.open_outline() as outline:
            for i,(page,spec) in enumerate(zip(doc.pages,pages,strict=True)):
                slots=list(zip(spec['links'],spec['rects'],strict=True))
                if '/Annots' not in page.obj:
                    page.obj.Annots=Array()
                w,h=map(float,page.mediabox[2:])
                def box(coords):
                    return Array([round(coord*scale,5) for coord,scale in zip(coords,(w,h,w,h))])
                # Chromium can paint links out of order. Match the URI and then
                # the nearest printed rectangle, including repeated destinations.
                for link in page.obj.Annots:
                    assert link.A.S==Name.URI
                    target=str(link.A.URI).split('#')[-1]
                    del link['/A']
                    link.Dest=reference(index[target])
                    x0,y0=map(float,link.Rect[:2])
                    def error(k):
                        name,coords=slots[k]
                        return float('inf') if name!=target else abs(coords[0]*w-x0)+abs(coords[1]*h-y0)
                    k=min(range(len(slots)),key=error)
                    name,coords=slots.pop(k)
                    assert name==target
                    link.Rect=box(coords)
                # Supply the same CSS box if a browser omitted a flex link.
                for target,coords in slots:
                    page.obj.Annots.append(doc.make_indirect(Dictionary(
                        Type=Name.Annot, Subtype=Name.Link, F=4, Border=Array([0,0,0]),
                        Rect=box(coords), Dest=reference(index[target]))))
                item=OutlineItem(spec['title'],reference(i),
                    flags=OutlineItemFlag.NONE if spec['sub'] else OutlineItemFlag.Bold)
                item.is_closed=True
                if not spec['sub']:
                    section=item
                    outline.root.append(item)
                else:
                    section.children.append(item)
        # Include the origin of zero-ink spacing glyphs in small Type 3
        # font subsets. Leave the actual glyph commands and widths untouched.
        for font in doc.objects:
            if isinstance(font,Dictionary) and font.get('/Subtype')==Name.Type3:
                x1,y1,x2,y2=font.FontBBox
                font.FontBBox=Array([min(0,x1,x2)-5,min(0,y1,y2)-5,max(1,x1,x2)+5,max(1,y1,y2)+5])
        doc.save(out, min_version='1.7', linearize=True, object_stream_mode=pikepdf.ObjectStreamMode.disable)
    with pikepdf.open(out) as doc:
        assert doc.is_linearized and not doc.check_pdf_syntax()

def norm(s):
    return ''.join(normalize('NFKC',s).split()).replace('\u00ad','')
with TemporaryDirectory(prefix='midnight-field-') as tmp:
    file=Path(tmp)/'夜班手册.pdf'
    shutil.copyfile(out,file)
    data=file.read_bytes()
    for ref in [b'file://',b'/home/',b'/URI ',b'javascript:',b'.work/']:
        assert ref not in data, ref
    check=PdfReader(file)
    records=check.pages
    assert len(records)==36
    actual=check_output(['pdftotext','-enc','UTF-8','-layout',str(file),'-']).decode('utf-8')
    (work/'text.txt').write_text(actual)
    print('36 pages ·',len(data),'bytes')
    broken=[]
    pages_text=actual.split('\f')
    assert len(pages_text)==37
    assert b'midnight.invalid' not in data
    for i,(page,spec) in enumerate(zip(records,pages,strict=True)):
        destinations=[]
        for ref in page.get('/Annots',[]):
            a=ref.get_object()
            assert a.get('/Subtype')=='/Link' and '/A' not in a
            destinations.append(a['/Dest'][0].idnum)
        assert sorted(destinations)==sorted(records[index[k]].indirect_reference.idnum for k in spec['links'])
        for field in ['zh','en']:
            printed=norm(pages_text[i]).upper().replace('。','')
            if norm(spec[field]).upper() not in printed:broken.append((i+1,spec[field]))
        assert len(norm(pages_text[i]))>=52
        assert not i or 'INDEX' in printed, ('missing footer',i+1)
        for ref in page.get('/Annots',[]):
            x0,y0,x1,y1=map(float,ref.get_object()['/Rect'])
            assert 0<=x0<x1<=float(page.mediabox.width) and 0<=y0<y1<=float(page.mediabox.height)
    def walk(nodes):
        for item in nodes:
            if isinstance(item,list):
                yield from walk(item)
            else:
                yield (item.title,check.get_destination_page_number(item))
    assert list(walk(check.outline))==[(spec['title'],i) for i,spec in enumerate(pages)]
    assert not broken,broken
    print('Verified',sum(len(p['links']) for p in pages),'internal links · 36 bookmarks · 72 headings found in the expected folios')





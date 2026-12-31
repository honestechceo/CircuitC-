#!/usr/bin/env python3
"""Inline each src/<name>.js into index.html at the end of the page (pre-*.js go
just before the main content script), between
<!--mod:NAME:start--> and <!--mod:NAME:end--> markers. Edit src/*.js, then run this."""
import pathlib
root=pathlib.Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text()
# migrate the older guided markers
html=html.replace('<!--guided:start-->','<!--mod:guided:start-->').replace('<!--guided:end-->','<!--mod:guided:end-->')
for f in sorted((root/'src').glob('*.js')):
    name=f.stem; js=f.read_text()
    assert '<!--mod:' not in js and '</script' not in js.lower(), f'{f.name}: no markers or closing script tags allowed'
    a_m,b_m=f'<!--mod:{name}:start-->',f'<!--mod:{name}:end-->'
    block=a_m+'<script>'+js+'</script>'+b_m
    if a_m in html:
        a=html.find(a_m); b=html.find(b_m)+len(b_m); html=html[:a]+block+html[b:]
    elif name.startswith('pre-'):
        # must run before the main content script (the one that defines the card arrays)
        i=html.rfind('<script',0,html.find('const T=[')); html=html[:i]+block+'\n'+html[i:]
    else:
        i=html.rfind('</body>'); html=html[:i]+block+'\n'+html[i:]
    print('inlined',f.name,len(js),'bytes')
(root/'index.html').write_text(html)

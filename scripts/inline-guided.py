#!/usr/bin/env python3
"""Inline src/guided.js into index.html between the guided markers."""
import pathlib,re
root=pathlib.Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text()
js=(root/'src/guided.js').read_text()
assert '<!--guided' not in js and '</script' not in js.lower(), 'source must not contain markers or a closing script tag'
block='<!--guided:start--><script>'+js+'</script><!--guided:end-->'
if '<!--guided:start-->' in html:
    a=html.find('<!--guided:start-->'); b=html.rfind('<!--guided:end-->')+len('<!--guided:end-->'); html=html[:a]+block+html[b:]
else:
    i=html.rfind('</body>'); html=html[:i]+block+'\n'+html[i:]
(root/'index.html').write_text(html)
print('inlined',len(js),'bytes')

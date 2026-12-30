"""Original, offline visual assets for the Basic Diag Companion premium redesign."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from pathlib import Path
import math, random
ROOT=Path(__file__).resolve().parent.parent
A=ROOT/'assets'
FONT='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
MONO='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
def f(size,mono=False):return ImageFont.truetype(MONO if mono else FONT,size)
def grad(size,c1,c2):
 im=Image.new('RGB',size); d=ImageDraw.Draw(im)
 for y in range(size[1]):
  t=y/max(1,size[1]-1); d.line((0,y,size[0],y),fill=tuple(round(a+(b-a)*t) for a,b in zip(c1,c2)))
 return im
def rr(d,b,r,fill,outline=None,width=1):d.rounded_rectangle(b,r,fill=fill,outline=outline,width=width)
# brand: a precise electrical test waveform enclosed by a machined diagnostic shield.
def emblem(size):
 im=grad((size,size),(29,45,59),(9,17,25));d=ImageDraw.Draw(im)
 s=size/1024
 def p(x):return [(round(a*s),round(b*s)) for a,b in x]
 def w(x):return max(1,round(x*s))
 for i in range(112,934,64):
  d.line(p([(i,60),(i,964)]),fill='#263746',width=w(1));d.line(p([(60,i),(964,i)]),fill='#263746',width=w(1))
 # beveled hexagonal medallion
 poly=[(512,121),(820,298),(820,726),(512,903),(204,726),(204,298)]
 d.polygon(p(poly),fill='#0a1520');d.line(p(poly+[poly[0]]),fill='#526779',width=w(12),joint='curve')
 inner=[(512,164),(782,321),(782,703),(512,860),(242,703),(242,321)]
 d.polygon(p(inner),fill='#132431');d.line(p(inner+[inner[0]]),fill='#b5e9e6',width=w(3),joint='curve')
 pulse=[(297,537),(406,537),(477,391),(550,658),(627,469),(727,469)]
 d.line(p(pulse),fill='#204c4e',width=w(52),joint='curve')
 d.line(p(pulse),fill='#7af5db',width=w(28),joint='curve')
 for x,y in (pulse[0],pulse[-1]):
  d.ellipse((round((x-23)*s),round((y-23)*s),round((x+23)*s),round((y+23)*s)),fill='#dbfff4')
 return im
icon=emblem(1024);icon.save(A/'icon-only.png');icon.resize((192,192),Image.Resampling.LANCZOS).save(A/'web-icon.png')
# Launch artwork, centrally placed to survive Apple's aspect fill.
splash=grad((1600,1600),(12,25,34),(8,15,23));d=ImageDraw.Draw(splash)
for i in range(0,1600,64):
 d.line((i,0,i,1600),fill='#142530');d.line((0,i,1600,i),fill='#142530')
e=emblem(310);splash.paste(e,(645,556));d.text((800,934),'BASIC DIAG',font=f(52),anchor='mm',fill='#f0f7fa');d.text((800,1000),'COMPANION',font=f(26),anchor='mm',fill='#8adecf');splash.save(A/'splash.png')
# Purpose-built illustrated diagnostic meter, not a simulated reading UI.
W,H=760,680
im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im)
# subdued schematic traces connecting a battery symbol to the test instrument.
trace='#477880'
for x,y in [(40,110),(50,495),(620,96),(680,505)]:
 d.ellipse((x-5,y-5,x+5,y+5),fill='#78dfcc')
d.line([(40,110),(128,110),(128,150),(235,150)],fill=trace,width=3)
d.line([(50,495),(116,495),(116,555),(280,555)],fill=trace,width=3)
d.line([(620,96),(686,96),(686,216),(585,216)],fill=trace,width=3)
d.line([(680,505),(623,505),(623,588),(506,588)],fill=trace,width=3)
# soft shadow and diagonally tilted handheld tool
meter=Image.new('RGBA',(390,575),(0,0,0,0));m=ImageDraw.Draw(meter)
rr(m,(18,16,372,553),45,'#16202b','#40515a',4)
rr(m,(30,25,360,543),34,'#263742','#576d79',3)
rr(m,(45,40,345,526),26,'#13232d','#0b141b',3)
for y in range(200,445,24):
 for x in [35,346]:rr(m,(x-6,y,x+6,y+12),3,'#0b141a')
m.text((65,62),'DIAG',font=f(24),fill='#e4f7f5');m.text((320,67),'DMM',font=f(14,True),anchor='ra',fill='#82d9cc')
rr(m,(61,102,329,232),14,'#071717','#425b62',4)
rr(m,(72,112,318,221),8,'#173b3c')
# waveform display as symbolic illustration
for x in range(82,311,25):m.line((x,122,x,211),fill='#285456')
for y in range(127,213,20):m.line((82,y,308,y),fill='#285456')
m.line([(83,176),(125,176),(143,146),(160,196),(182,155),(211,176),(307,176)],fill='#9bf4d1',width=5,joint='curve')
m.text((84,124),'DC',font=f(13,True),fill='#c3f3df')
for l,x in [('HOLD',90),('RANGE',194)]:
 rr(m,(x,248,x+98,278),8,'#374c56','#526b74',1);m.text((x+49,263),l,font=f(11),anchor='mm',fill='#cce2e7')
m.ellipse((110,293,280,463),fill='#070f15',outline='#557580',width=3)
for a in range(0,360,45):
 r=math.radians(a);m.line((195+76*math.cos(r),378+76*math.sin(r),195+86*math.cos(r),378+86*math.sin(r)),fill='#a6c1c6',width=3)
m.ellipse((136,319,254,437),fill='#344953',outline='#6d8587',width=3)
rr(m,(181,326,209,405),12,'#0d2028','#79949b',2);m.line((195,336,195,354),fill='#9ef1d9',width=6)
for x,col,label in [(122,'#65717b','COM'),(270,'#cf5a51','V')]:
 m.text((x,483),label,font=f(13,True),anchor='mm',fill='#b9cdd0');m.ellipse((x-18,499,x+18,535),fill='#080f15',outline=col,width=5);m.ellipse((x-8,509,x+8,525),fill='#41525a')
rot=meter.rotate(-12,resample=Image.Resampling.BICUBIC,expand=True)
shadow=Image.new('RGBA',im.size);sh=Image.new('RGBA',rot.size,(5,10,15,0));sh.putalpha(rot.getchannel('A').point(lambda p:p*0.7));shadow.alpha_composite(sh,(175,20));im.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(16)));im.alpha_composite(rot,(160,0))
d=ImageDraw.Draw(im)
# test leads and probes, copper tips / textured grips
for points,color in [([(284,531),(300,588),(350,632),(248,636),(193,603),(165,493)],'#687d88'), ([(430,563),(468,609),(525,645),(625,642),(658,590),(656,457)],'#ec655a')]:
 d.line(points,fill='#080f15',width=13,joint='curve');d.line(points,fill=color,width=7,joint='curve')
for x,y,c in [(165,450,'#647b85'),(656,410,'#b9463e')]:
 rr(d,(x-13,y,x+13,y+109),10,c,'#0d1820',3)
 for yy in range(y+60,y+94,7):d.line((x-9,yy,x+9,yy),fill='#16242d',width=2)
 d.polygon([(x-5,y),(x+5,y),(x+3,y-45),(x,y-59),(x-3,y-45)],fill='#bfcfd3')
im.save(A/'diagnostic-meter.png',optimize=True)

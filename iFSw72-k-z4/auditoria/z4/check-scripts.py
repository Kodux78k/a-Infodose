from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin,urlsplit,unquote
import subprocess,json
R=Path(__file__).resolve().parents[2]
class P(HTMLParser):
 def __init__(self):super().__init__();self.on=False;self.scripts=[];self.buf=[];self.refs=[];self.base=''
 def handle_starttag(self,t,a):
  d=dict(a)
  if t=='base' and d.get('href'):self.base=d['href']
  if t=='script' and d.get('src'):self.refs.append(d['src'])
  if t=='link' and d.get('href'):self.refs.append(d['href'])
  if t=='script' and not d.get('src') and d.get('type','') in ('','text/javascript','application/javascript'):self.on=True;self.buf=[]
 def handle_data(self,d):
  if self.on:self.buf.append(d)
 def handle_endtag(self,t):
  if t=='script' and self.on:self.scripts.append(''.join(self.buf));self.on=False
files=[*R.glob('*.html'),*(R/'monolito').glob('iFSw*.html'),*[R/'apps/universo'/f for f in ('monada.html','nanai.html','ctdi.html','78F.html','78Frames.html')],*(R/'kard-b/js').glob('*.js')]
scripts=[];missing=[]
for f in files:
 if f.suffix=='.js':scripts.append([str(f.relative_to(R)),f.read_text()]);continue
 p=P();p.feed(f.read_text())
 scripts += [[str(f.relative_to(R))+' #'+str(i),s] for i,s in enumerate(p.scripts)]
 base=urljoin(f.as_uri(),p.base)
 for ref in p.refs:
  u=urlsplit(urljoin(base,ref))
  if u.scheme=='file' and not Path(unquote(u.path)).exists():missing.append((str(f.relative_to(R)),ref))
node="const vm=require('node:vm'),fs=require('node:fs');let fail=0;const data=JSON.parse(fs.readFileSync(0,'utf8'));for(const [f,s] of data){try{new vm.Script(s,{filename:f})}catch(e){console.log('FAIL '+f+' '+e.message);fail++}}console.log('Parsed '+data.length+' scripts; '+fail+' syntax errors');process.exitCode=fail?1:0"
out=subprocess.run(['node','-e',node],input=json.dumps(scripts),text=True,capture_output=True)
print(out.stdout,end='');print('Local script/link missing:',missing);print('Checked',len(files),'HTML/JS files')
if out.stderr:print(out.stderr)
raise SystemExit(out.returncode or bool(missing))

from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
root=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).parent.parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 for file in ['Vao_de_Ripa_3D_v29_113kb_Comercial.html','Vao_de_Ripa_3D_v29_Delta_Compacto.html']:
  for width in [320,393,820]:
   page=b.new_page(viewport={'width':width,'height':850});page.set_default_timeout(3000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.route('https://**/*',lambda route:route.abort())
   html=(root/file).read_text(); shim='<script>Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__mem?.[k]??null,setItem:(k,v)=>(window.__mem??={})[k]=String(v),removeItem:k=>delete (window.__mem??={})[k]}})</script>';page.set_content(html.replace('<head>','<head>'+shim,1),wait_until='domcontentloaded')
   assert page.locator('#wall .slat').count()>0,(file,errors)
   assert page.locator('.topbar #clientName').count()==1
   page.locator('#stageProjectName').fill('Executivo');page.locator('#clientName').fill('Ana')
   for chip in page.locator('.app-chip').all():
    chip.evaluate('(el)=>el.click()');typ=chip.inner_text().strip();assert page.locator('.d29-type').first.inner_text()==typ,(file,typ)
    assert page.locator('#stageProjectName').input_value()=='Executivo'
    for mode in ['immersive','compact']:
     if page.locator('#secHero').get_attribute('data-view')!=mode:page.locator('[data-view-toggle="secHero"]').evaluate('(el)=>el.click()')
     old=float(page.locator('#inlineHeightCm').input_value());wall=page.locator('#wall');before=wall.bounding_box();page.locator('#inlineHeightCm').fill(str(old*.7));after=wall.bounding_box()
     assert after['height']<before['height']*.85,(file,width,typ,mode,before,after)
     assert abs(after['width']-before['width'])<1.1,(before,after)
     w=float(page.locator('#inlineWidthCm').input_value());h=old*.7
     assert abs(after['width']/after['height']-w/h)<.04,(file,width,typ,mode,after,w,h)
     page.locator('#inlineHeightCm').fill(str(old))
   toggle=page.locator('#gapWoodToggle');toggle.evaluate('(el)=>el.click()');assert 'Vazado' in toggle.inner_text();assert page.locator('.wall-outer').get_attribute('data-d29-open')=='true';toggle.evaluate('(el)=>el.click()');assert 'Madeira' in toggle.inner_text()
   page.locator('#stageDocumentBtn').evaluate('(el)=>el.click()');assert page.locator('#secExport').get_attribute('open') is not None
   assert 'Ana' in page.locator('#note').text_content()
   page.locator('#d29ExtrasBtn').evaluate('(el)=>el.click()');assert page.locator('#secMeasures').get_attribute('open') is not None
   if 'Comercial' in file:
    page.locator('#stageBudgetBtn').evaluate('(el)=>el.click()');page.locator('[data-install-mode="hourly"]').evaluate('(el)=>el.click()');assert float(page.locator('#installRate').input_value())==78
    page.locator('#installRate').fill('80');page.locator('[data-install-mode="fixed"]').evaluate('(el)=>el.click()');assert float(page.locator('#installRate').input_value())==380
    page.locator('[data-install-mode="hourly"]').evaluate('(el)=>el.click()');assert float(page.locator('#installRate').input_value())==80
   else:assert 'R$' not in page.locator('#note').text_content()
   for theme in ['day','night','sunset']:
    page.evaluate('(v)=>document.documentElement.dataset.theme=v',theme);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(file,width,theme)
   assert page.evaluate('Object.values(window.__mem||{}).some(v=>v.includes("Executivo")&&v.includes("Ana"))')
   assert not errors,(file,width,errors);print('OK',file,width,flush=True);page.close()
 b.close()

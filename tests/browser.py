"""Run with a static server on localhost. Set BASE_URL and CHROME to override."""
import json
import os
from pathlib import Path

from playwright.sync_api import sync_playwright

url = os.environ.get("BASE_URL", "http://127.0.0.1:8714/")
errors = []
sizes = [(360,800), (390,844), (430,932), (768,1024), (1024,768),
         (1366,768), (1440,900), (1920,1080), (2560,1440)]
reels = json.loads(Path("data/reels.json").read_text())


def setup(browser, **opts):
    p = browser.new_page(**opts)
    p.set_default_timeout(6000)
    p.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    p.on("pageerror", lambda exc: errors.append(str(exc)))
    p.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    return p


def go(p, route, selector):
    p.evaluate("r=>location.hash='#/'+r", route)
    p.locator(selector).first.wait_for()


def fits(p):
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"), p.url


def home(p):
    p.evaluate("document.querySelector('#latent-explorer').scrollIntoView()")
    p.wait_for_selector('.scene[data-renderer=webgl]')
    p.wait_for_function("""() => document.querySelector('.probe canvas')
        .getContext('2d').getImageData(0,0,112,112).data.some(x=>x>0)""")


def run(browser):
    p = setup(browser, color_scheme='light')
    p.add_init_script("""window.vitals={cls:0};
      new PerformanceObserver(list=>list.getEntries().forEach(e=>window.vitals.lcp=e.startTime))
        .observe({type:'largest-contentful-paint',buffered:true});
      new PerformanceObserver(list=>list.getEntries().forEach(e=>{if(!e.hadRecentInput)window.vitals.cls+=e.value}))
        .observe({type:'layout-shift',buffered:true});""")
    # Observe GL draw calls without changing the application lifecycle.
    p.add_init_script("""window.draws={surface:0, explorer:0};
      for(const method of ['drawElements','drawArrays']){
        const original=WebGL2RenderingContext.prototype[method];
        WebGL2RenderingContext.prototype[method]=function(...args){
          if(this.canvas.parentElement)
            draws[this.canvas.parentElement.id==='surface'?'surface':'explorer']++;
          return original.apply(this,args);
        }
      }""")
    for w,h in sizes:
        p.set_viewport_size({'width':w,'height':h})
        p.goto(url, wait_until='networkidle')
        p.wait_for_selector('#surface[data-renderer=webgl]')
        assert p.locator('html').get_attribute('data-theme') == 'dark'
        assert p.locator('.scene canvas').count() == 1  # only the empty thumbnail
        assert p.locator('.topics__group:not([aria-hidden]) > *').count() == 9
        assert p.locator('#headline').inner_text().splitlines() == ['The shape of','machine','learning.']
        assert p.evaluate("document.querySelector('#latent-explorer').getBoundingClientRect().top >= innerHeight-1")
        fits(p)
        for css in ('.statement', '.follow', '.optimizer', '#surface', '.topics', '.identity'):
            rect = p.locator(css).bounding_box()
            assert rect and rect['y'] >= 0 and (w<800 or rect['y']+rect['height'] <= h+1), (w,css,rect)
            assert rect['x'] >= -1 and rect['x']+rect['width'] <= w+1, (w,css,rect)
        if w in (390,1366,1440,1920):
            p.screenshot(path=f'screenshots/landing-{w}.png')
        if w == 390:
            p.locator('#loss-landscape').screenshot(path='screenshots/landing-mobile-section.png')
        print(w,h,'OK')
    p.set_viewport_size(dict(width=1440,height=900))
    p.goto(url,wait_until='networkidle')
    p.add_style_tag(content='.topics__track{animation-play-state:paused!important}')  # freeze marquee so clicks are stable
    p.wait_for_selector('#surface[data-renderer=webgl]')
    print('Local initial navigation', p.evaluate('window.vitals'))
    p.click('#themeBtn')
    p.reload(wait_until='networkidle')
    assert p.locator('html').get_attribute('data-theme') == 'light'
    p.mouse.move(0,0)
    p.screenshot(path='screenshots/landing-light.png')
    p.click('#themeBtn')
    p.click('.topics__group:not([aria-hidden]) [data-focus="#rate"]', force=True)
    assert p.evaluate("document.activeElement.id==='rate'")
    p.keyboard.press('Home')
    assert p.locator('.optimizer output').inner_text() == '0.01'
    p.keyboard.press('End')
    assert p.locator('.optimizer output').inner_text() == '0.30'
    p.locator('#rate').fill('0.08')
    p.click('.topics__group:not([aria-hidden]) [data-focus="#surface"]', force=True)
    assert p.evaluate("document.activeElement.id==='surface'")
    p.keyboard.press('ArrowLeft')
    p.keyboard.press('Home')
    p.mouse.move(920,430)
    p.mouse.down()
    p.mouse.move(1020,480,steps=5)
    p.mouse.up()
    p.mouse.dblclick(920,430)
    p.evaluate("""window.lossGL=document.querySelectorAll('#surface canvas')[1].getContext('webgl2');
        window.ext=lossGL.getExtension('WEBGL_lose_context'); ext.loseContext()""")
    p.wait_for_selector('#surface[data-renderer=canvas]')
    p.wait_for_timeout(180)
    p.evaluate('ext.restoreContext()')
    p.wait_for_selector('#surface[data-renderer=webgl]')
    p.click('#replay')
    p.wait_for_timeout(400)
    p.click('#replay')
    p.wait_for_timeout(240)
    paused = p.evaluate('draws.surface')
    p.wait_for_timeout(240)
    assert paused == p.evaluate('draws.surface')
    p.click('#replay')
    p.click('.topics__group:not([aria-hidden]) [data-focus="#latent-explorer"]', force=True)
    p.wait_for_function("document.querySelector('#latent-explorer').getBoundingClientRect().top<1")
    home(p)
    p.wait_for_timeout(400)
    p.screenshot(path='screenshots/landing-explorer.png')
    paused = p.evaluate('draws.surface')
    p.click('#spin')
    p.wait_for_timeout(300)
    assert paused == p.evaluate('draws.surface')
    p.evaluate('window.scrollTo(0,0)')
    p.wait_for_timeout(300)
    suspended = p.evaluate('draws.explorer')
    p.wait_for_function("document.querySelector('#replay').getAttribute('aria-pressed')==='false'",timeout=9000)
    assert p.evaluate('draws.surface') > paused
    assert suspended == p.evaluate('draws.explorer')
    home(p)
    assert p.locator('#spin').get_attribute('aria-pressed')=='true'
    p.click('#spin')
    print('Hero controls, context recovery, suspension, resume and state OK')
    probe = p.locator('.probe')
    scene = p.locator('.scene')
    scene.focus()
    p.keyboard.press('ArrowRight')
    assert 'Digit' in scene.inner_text()
    p.keyboard.press('Escape')
    assert probe.locator("canvas").is_hidden()
    p.click('#reset')
    p.wait_for_timeout(800)
    x,y = probe.evaluate('el=>[el.getBoundingClientRect().x,el.getBoundingClientRect().y]')
    p.mouse.click(x,y)
    p.mouse.move(x+100,y+40)
    assert probe.locator("canvas").is_visible()
    prev = probe.get_attribute('style')
    p.mouse.wheel(0,-220)
    p.wait_for_timeout(150)
    assert prev != probe.get_attribute('style')
    p.click('#spin')
    p.wait_for_timeout(200)
    assert p.locator('#spin').get_attribute('aria-pressed') == 'true'
    p.mouse.move(x,y)
    p.mouse.down()
    p.mouse.move(x+60,y+45,steps=6)
    p.mouse.up()
    assert p.locator('#spin').get_attribute('aria-pressed') == 'false'
    p.click('#two')
    p.wait_for_timeout(1000)
    assert p.locator('#spin').is_disabled()
    assert p.locator('.flat').count()
    p.click('#three')
    p.click('#reset')
    p.wait_for_timeout(900)
    assert probe.get_attribute('style') == prev
    p.evaluate("""window.ext = document.querySelectorAll('.scene > canvas')[1]
        .getContext('webgl2').getExtension('WEBGL_lose_context'); ext.loseContext()""")
    p.wait_for_selector('.scene[data-renderer=canvas]')
    p.wait_for_timeout(150)
    p.evaluate("ext.restoreContext()")
    home(p)
    print("Drag, zoom, select, reset, rotation, dimensions, context recovery OK")
    p.evaluate("location.hash='#/archive'")
    p.wait_for_selector('.exp canvas')
    assert p.locator('.exp').count() == 10
    assert p.locator('.exp canvas').count() == 10
    for key in ('Control+k','Meta+k'):
        p.keyboard.press(key)
        p.fill('#palInput','journal')
        p.keyboard.press('Enter')
        p.wait_for_selector('a.entry')
        assert p.locator('a.entry').count() == len(reels)
    print("Search and palette OK")
    p.set_viewport_size(dict(width=360,height=800))
    for r in reels:
        go(p, 'lab/'+r['keyword'].lower(), '#sbCanvas')
        p.wait_for_selector('#blogEl h2')
        p.wait_for_selector('#codeEl.hljs')
        fits(p)
        p.locator('#sbCtl button').first.click()
        go(p,'blog/'+Path(r['blogPath']).stem,'.inline-demo canvas')
        p.wait_for_selector('#blogEl h2')
        fits(p)
        if r['keyword']=='DAY3':
            p.wait_for_selector('.katex')
            p.wait_for_selector('.prose .hljs')
        print(r['keyword'], 'lab & article OK')
    for route, selector in [('numbers','#scSvg'),('architecture','.idx'),
                            ('systems','.repo-links'),('optimizers','#heroOpt tr'),
                            ('autoencoder','#train')]:
        go(p,route,selector)
        fits(p)
    p.click('#train')
    p.wait_for_timeout(220)
    p.click('#train')
    assert not p.locator('output').inner_text().startswith('Step 0 ')
    for kw in ['TURING','PLANET','DAY3']:
        p.goto(url+'?kw='+kw)
        p.wait_for_selector('#sbCanvas')
        assert p.url.endswith('#/lab/'+kw.lower())
    print('Extra experiments, numbers, projects, deep links OK')
    session = p.context.new_cdp_session(p)
    # Playwright selector queries retain detached nodes in this Chrome build.
    # Use boolean page predicates during memory measurements.
    counts = []
    for _ in range(5):
        p.evaluate("location.hash='#/'")
        p.wait_for_function("!!document.querySelector('#surface[data-renderer=webgl]')")
        p.evaluate("""window.oldSurface = document.querySelectorAll('#surface canvas')[1].getContext('webgl2');
          document.querySelector('#latent-explorer').scrollIntoView()""")
        p.wait_for_function("!!document.querySelector('.scene[data-renderer=webgl]')")
        p.evaluate("window.oldContext = document.querySelectorAll('.scene > canvas')[1].getContext('webgl2')")
        p.evaluate("location.hash='#/archive'")
        p.wait_for_function("!!document.querySelector('.exp canvas')")
        assert p.evaluate("!document.querySelector('.scene')")
        assert p.evaluate('oldContext.isContextLost() && oldSurface.isContextLost()')
        p.evaluate('delete window.oldContext; delete window.oldSurface')
        p.wait_for_timeout(300)
        session.send('HeapProfiler.collectGarbage')
        counts.append(session.send('Memory.getDOMCounters')['jsEventListeners'])
    print('Listeners after each teardown', counts)
    assert counts[-1] <= counts[0] + 2
    p.close()
    p = setup(browser, has_touch=True, is_mobile=True, viewport=dict(width=390,height=844),
              reduced_motion='reduce', color_scheme='dark')
    p.add_init_script("""const context=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(t,...args){
        return t.startsWith('webgl') ? null : context.call(this,t,...args);
      }""")
    p.goto(url,wait_until='networkidle')
    p.add_style_tag(content='.topics__track{animation-play-state:paused!important}')  # freeze marquee so clicks are stable
    p.wait_for_selector('#surface[data-renderer=canvas]')
    p.locator('#rate').fill('0.01')
    p.tap('#replay')
    assert p.locator('#replay').get_attribute('aria-pressed')=='true'
    p.tap('#replay')
    p.locator('#rate').fill('0.08')
    p.tap('.topics__group:not([aria-hidden]) [data-focus="#latent-explorer"]', force=True)
    p.wait_for_selector('.scene[data-renderer=canvas]')
    p.wait_for_timeout(350)
    assert p.evaluate("""document.querySelector('.scene canvas').getContext('2d')
          .getImageData(0,0,390,400).data.filter((v,i)=>i%4===3&&v>150).length>1000""")
    x,y = p.locator('.probe').evaluate('el=>[el.getBoundingClientRect().x,el.getBoundingClientRect().y]')
    p.touchscreen.tap(x,y)
    p.wait_for_selector('.engaged')
    session = p.context.new_cdp_session(p)

    def touch(kind, points):
        session.send('Input.dispatchTouchEvent', dict(type='touch'+kind, touchPoints=[
            dict(x=x, y=y, id=i) for i,(x,y) in enumerate(points)
        ]))

    marker = p.locator('.probe')
    for start, end in [([(140,430),(220,430)],[(110,420),(250,440)]),
                       ([(185,430)],[(240,400)])]:
        before = marker.get_attribute('style')
        touch('Start', start)
        touch('Move', end)
        touch('End', [])
        p.wait_for_timeout(180)
        assert marker.get_attribute('style') != before
    p.tap('#two')
    p.wait_for_selector('.flat')
    p.evaluate('window.scrollTo(0,0)')
    p.tap('#menuBtn')
    p.tap('#themeBtn')
    assert p.locator('html').get_attribute('data-theme') == 'light'
    p.tap('a[data-route=journal]')
    p.wait_for_selector('a.entry')
    go(p,'optimizers','#heroOpt tr')
    assert p.locator('#heroOpt tr').count() == 3
    p.click('#heroRand')
    p.close()
    print('Repeat navigation and touch Canvas fallback OK')


with sync_playwright() as tools:
    browser = tools.chromium.launch(executable_path=os.getenv('CHROME'), args=['--enable-unsafe-swiftshader'])
    try:
        run(browser)
    finally:
        browser.close()
        print('Errors:',errors)
    assert not errors

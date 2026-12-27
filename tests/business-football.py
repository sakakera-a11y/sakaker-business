"""Run using a local HTTP server with Python Playwright."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
home=f'http://127.0.0.1:{server.server_port}/'
launcher='<script src="/assets/business-game-host.js?v=1"></script><script src="/assets/business-entertainment.js?v=1"></script>'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--enable-unsafe-swiftshader' if os.getenv('WEBGL') else '--disable-webgl'])
    for lang,width,height in [('ar',1280,720),('en',390,844)]:
        p=browser.new_page(viewport={'width':width,'height':height})
        p.set_default_timeout(120000 if os.getenv('WEBGL') else 16000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
        p.route(lambda url: url==home or url.startswith(home+'?'),lambda route:route.fulfill(content_type='text/html',body=f'<html lang="{lang}"><body><div id="sakakerAllIconsDock"></div>{launcher}</body></html>'))
        p.goto(home)
        p.click('#sakEmeraldChessIcon')
        for exit_button in ['.back','#cancelMatch']:
            p.click('[data-action=football]')
            f=p.frame_locator('#sakFootballDialog iframe')
            f.locator('#start').wait_for()
            frame=p.frames[1]
            frame.wait_for_function('!!window.SakFootball')
            print(lang,frame.url,frame.evaluate('SakFootball.getRenderMode()'),flush=True)
            assert frame.url==home+'football.html?lang='+lang
            assert frame.evaluate('SakFootball.getState().players.length')==22
            assert frame.evaluate("document.querySelector('.back').getBoundingClientRect().right<=innerWidth")
            if exit_button=='#cancelMatch':
                frame.select_option('#mode','local')
                frame.click('#start')
                frame.click('#introSkip')
                frame.wait_for_function('SakFootball.getState().time>0')
                frame.press('body','Escape')
                frame.wait_for_selector('#resume')
            frame.click(exit_button)
            p.wait_for_selector('#sakEntertainmentStation[open]')
            assert p.url==home and len(p.context.pages)==1 and len(p.frames)==1
        p.goto(home+'football.html')
        p.click('.back')
        p.wait_for_url(home)
        p.wait_for_selector('#sakEntertainmentStation[open]')
        print(errors,flush=True)
        assert not errors
        p.close()
    browser.close()

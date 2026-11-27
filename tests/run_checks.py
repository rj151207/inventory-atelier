"""Run the actual JavaScript model checks with macOS JavaScriptCore; no browser."""
from pathlib import Path
import ctypes
import json
import re
import sys

ROOT = Path(__file__).resolve().parents[1]

def evaluate(source):
    js = ctypes.CDLL('/System/Library/Frameworks/JavaScriptCore.framework/JavaScriptCore')
    ptr=ctypes.c_void_p
    js.JSGlobalContextCreate.argtypes=[ptr]; js.JSGlobalContextCreate.restype=ptr
    js.JSGlobalContextRelease.argtypes=[ptr]
    js.JSStringCreateWithUTF8CString.argtypes=[ctypes.c_char_p]; js.JSStringCreateWithUTF8CString.restype=ptr
    js.JSStringRelease.argtypes=[ptr]
    js.JSEvaluateScript.argtypes=[ptr,ptr,ptr,ptr,ctypes.c_int,ctypes.POINTER(ptr)]; js.JSEvaluateScript.restype=ptr
    js.JSValueToStringCopy.argtypes=[ptr,ptr,ctypes.POINTER(ptr)]; js.JSValueToStringCopy.restype=ptr
    js.JSStringGetMaximumUTF8CStringSize.argtypes=[ptr]; js.JSStringGetMaximumUTF8CStringSize.restype=ctypes.c_size_t
    js.JSStringGetUTF8CString.argtypes=[ptr,ctypes.c_char_p,ctypes.c_size_t]; js.JSStringGetUTF8CString.restype=ctypes.c_size_t
    context=js.JSGlobalContextCreate(None)
    script=js.JSStringCreateWithUTF8CString(source.encode())
    exception=ptr()
    value=js.JSEvaluateScript(context,script,None,None,1,ctypes.byref(exception))
    result=js.JSValueToStringCopy(context,exception.value or value,None)
    size=js.JSStringGetMaximumUTF8CStringSize(result)
    buffer=ctypes.create_string_buffer(size)
    js.JSStringGetUTF8CString(result,buffer,size)
    text=buffer.value.decode()
    js.JSStringRelease(result); js.JSStringRelease(script); js.JSGlobalContextRelease(context)
    if exception.value:
        raise RuntimeError(text)
    return text

def flatten(text):
    text=re.sub(r'^import .*?;\s*$', '', text, flags=re.M)
    return text.replace('export function ', 'function ').replace('export const ', 'const ')

engine='\n'.join(flatten(p.read_text()) for p in [ROOT/'vendor/stockpyl-eoq.mjs',ROOT/'engine.mjs'])
test_html=(ROOT/'tests/index.html').read_text()
tests=test_html.split('<script type="module">',1)[1].split('const passed=results.filter',1)[0]
tests=flatten(tests)
report=json.loads(evaluate(engine+'\n'+tests+'\nJSON.stringify(results);'))
for item in report:
    print(('PASS' if item['pass'] else 'FAIL')+' '+item['name'])
    if not item['pass']:print(item.get('message',''))
passed=sum(x['pass'] for x in report)
print(f'\n{passed}/{len(report)} model checks passed')

app=flatten((ROOT/'app.mjs').read_text())
evaluate('new Function('+json.dumps(app)+'); "Application JavaScript parses";')
print('PASS Application JavaScript syntax')

standalone=(ROOT/'Atelier_Inventory_Studio.html').read_text()
script=standalone.split('<script type="module">',1)[1].split('</script>',1)[0]
evaluate('new Function('+json.dumps(script)+'); "Standalone JavaScript parses";')
print('PASS Standalone JavaScript syntax')

scenario=json.loads(evaluate(engine+'''
JSON.stringify(Object.fromEntries([
  ['calm',{uplift:0,delay:0,service:90}],
  ['campaign',{uplift:45,delay:7,service:95}],
  ['storm',{uplift:120,delay:14,service:97}]
].map(([name,cfg])=>{const s=simulate(cfg);return [name,Object.fromEntries(['baseline','adaptive'].map(p=>{const r=s[p][60];return [p,{fillRate:r.fillRate,unfulfilled:r.totalLost,economicImpact:r.totalCost,averageCapital:s[p].slice(1).reduce((a,r)=>a+r.stockValue,0)/60}]}))]})));
'''))
print('\nScenario outcomes:\n'+json.dumps(scenario,indent=2))
(ROOT/'tests/verification.json').write_text(json.dumps({'model_checks':report,'syntax_checks':'passed','scenario_outcomes':scenario,'browser_checks':'Not performed: local port binding and file URL preview restricted in agent session.'},indent=2))
if passed != len(report):sys.exit(1)

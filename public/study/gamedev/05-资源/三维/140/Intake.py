"""python -B Intake.py     or    python -B Intake.py approved.json jobs-v1.json
Migrate authorised job requests only. Does not modify an export or sign a publication.
"""
from pathlib import Path
from decimal import Decimal
import re,sys,json

def millimetres(text):
    if not isinstance(text,str) or not re.fullmatch(r'[0-9]{1,3}(?:\.[0-9]{1,8})?',text):
        raise ValueError('expected metres as decimal string')
    n=Decimal(text)*1000
    if n!=n.to_integral_value():raise ValueError('needs an explicit rounding decision')
    return int(n)

def normalize(data):
    if type(data)!=dict or type(data.get('version'))!=int or data['version'] not in (0,1):raise ValueError('version')
    old=data['version']==0
    if data.get('unit')!=('m' if old else 'mm'):raise ValueError('unit')
    result=[];seen=set()
    for item in data['items']:
        if type(item)!=list or len(item)!=3:raise ValueError('row')
        key,L,P=item
        if type(key)!=str or not re.fullmatch(r'[A-Z][A-Z0-9]{0,11}',key) or key in seen:raise ValueError('ID')
        seen.add(key)
        if old:L,P=millimetres(L),millimetres(P)
        if not(type(L)==type(P)==int and 400<=L<=24000 and 400<=P<=2400):raise ValueError('range')
        result.append([key,L,P])
    if not result:raise ValueError('empty')
    return {'version':1,'unit':'mm','items':sorted(result)}

def diff(approved,report):
    if report.get('format')!=1 or report.get('accepted') is not True or report.get('errors'):raise ValueError('needs valid inspection')
    wrong=[];f=report['facts']
    for key,L,P in normalize(approved)['items']:
        n=(L+P-1)//P;name='SM_Quay_Rail_'+key
        if name not in f or abs(f[name]['span']-(L+100)/1000)>1e-5 or f[name]['tri']!=12*(3*n+1):
            wrong.append(name)
    return wrong

if __name__=='__main__':
    if len(sys.argv)==1:
        old={'version':0,'unit':'m','items':[['B','2.401','1.2'],['A','2.400','1.2']]}
        now=normalize(old);assert normalize(now)==now
        for bad in [dict(old,unit=''),dict(old,version=9),dict(old,items=old['items']*2),
                    dict(old,items=[['B','2.4005','1.2']]),dict(now,items=[['A',True,1200]])]:
            try:normalize(bad)
            except ValueError:pass
            else:raise AssertionError(bad)
        report=json.loads(Path(__file__).with_name('Positive.json').read_text(encoding='utf8'))
        assert diff(now,report)==[]
        now['items'][1][1]=2400
        assert diff(now,report)==['SM_Quay_Rail_B']
        print('OK. Five rejects, idempotence, baseline, wrong request')
    else:
        a=json.loads(Path(sys.argv[1]).read_text(encoding='utf-8-sig'))
        new=normalize(a);assert new==normalize(new)
        with Path(sys.argv[2]).open('x',encoding='utf8') as f:json.dump(new,f,indent=2)
        print(json.dumps(new['items']))

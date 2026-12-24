import json,sys,os
for f in sys.argv[2:]:
    if not os.path.exists(f): print(f,'YOK'); continue
    d=json.load(open(f,encoding='utf-8')); print('=====',f[-12:])
    for k in sorted(d):
        v=sorted(d[k],key=lambda x:-len(x[2])); print(f'## {k} ({len(v)})')
        for e,m,u in v[:int(sys.argv[1])]: print('  ',len(u),e[:60],'|',m[:110],'|',u[0])

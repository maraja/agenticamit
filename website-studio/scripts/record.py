#!/usr/bin/env python3
"""Local, allowlisted production records. No third-party packages or network requests."""
import argparse
import csv
import datetime as dt
import hashlib
import json
import os
from pathlib import Path
import re
import time

UTC = dt.timezone.utc
FIELDS = ('input_tokens','cached_input_tokens','output_tokens','total_tokens')
EVENTS = {'CommandExecution':'command','UserMessage':'request','AgentMessage':'update',
          'McpToolCall':'connector','SubAgentActivity':'trial','ImageView':'image review',
          'WebSearch':'research','FileChange':'file edit','BrowserAction':'browser'}
def now():
    return dt.datetime.now(UTC)
def stamp(t):
    return t.astimezone(UTC).isoformat(timespec='milliseconds').replace('+00:00','Z')
def moment(s):
    return dt.datetime.fromisoformat(s.replace('Z','+00:00')).astimezone(UTC)
def write(path, data):
    temp=path.with_suffix(path.suffix+'.tmp')
    temp.write_text(data,encoding='utf-8')
    temp.replace(path)
def save(path,obj):
    write(path,json.dumps(obj,indent=2,ensure_ascii=False)+'\n')
def source(thread):
    if not re.fullmatch(r'[a-fA-F0-9-]{32,36}',thread or ''): return None
    base=Path(os.environ.get('CODEX_HOME',Path.home()/'.codex'))/'sessions'
    return next(base.glob('*/*/*/rollout-*-'+thread+'.jsonl'),None)
def stream(path):
    if not path: return
    with path.open(encoding='utf-8') as f:
        for line in f:
            try:
                obj=json.loads(line)
                if obj['type'] in ('event_msg','turn_context') and isinstance(obj.get('payload'),dict):
                    yield moment(obj['timestamp']),obj['type'],obj['payload']
            except (ValueError,KeyError,TypeError): continue
def latest_start(path):
    start=None
    for at,category,p in stream(path):
        if category!='event_msg': continue
        if p.get('type')=='task_started': start=at
        if p.get('type') in ('task_complete','turn_aborted'): start=None
    return start
def seconds(at, start):
    return round((at-start).total_seconds(),3)
def timeline(path,start,label,include_trials=False,limit=None):
    rows=[]; children={}; finish=None; model=None; previous=None
    for at,cat,p in stream(path):
        if limit and at>limit: break
        if at<start: continue
        if cat=='turn_context':
            if re.fullmatch(r'[A-Za-z0-9._-]{1,80}',str(p.get('model',''))): model=p.get('model')
            continue
        kind=p.get('type')
        if kind=='task_started' and finish: break
        if finish and kind!='token_count': continue
        row={'utc':stamp(at),'elapsed_s':seconds(at,start),'source':label}
        if kind=='token_count':
            info=p.get('info') or {}
            usage=info.get('last_token_usage') or {}
            total=info.get('total_token_usage') or {}
            if not all(isinstance(usage.get(k),int) for k in ('input_tokens','output_tokens','total_tokens')): continue
            fingerprint=tuple(total.get(k) for k in FIELDS)
            if total and previous==fingerprint: continue
            previous=fingerprint
            row.update(event='usage',**{k:usage.get(k) for k in FIELDS})
        elif kind=='item_completed':
            item=p.get('item') or {}
            act=item.get('type')
            if act=='Extension' and item.get('kind')=='web.search': event='research'
            elif act in EVENTS: event=EVENTS[act]
            else: continue
            if act=='AgentMessage' and item.get('phase')=='final_answer': event='answer'
            if act=='SubAgentActivity' and include_trials and item.get('kind')=='started':
                child=item.get('agent_thread_id')
                if isinstance(child,str): children[child]=at
            row.update(event=event)
            begin=p.get('started_at_ms');end=p.get('completed_at_ms')
            if isinstance(begin,int) and isinstance(end,int): row['duration_ms']=max(0,end-begin)
            if isinstance(item.get('exit_code'),int): row['exit']=item['exit_code']
        elif kind in ('task_started','task_complete','turn_aborted'):
            row.update(event=kind)
            if kind!='task_started': finish=at
        else: continue
        rows.append(row)
    return rows,children,finish,model
def usage(rows):
    measurements=[r for r in rows if r['event']=='usage']
    vals={k:sum(r[k] for r in measurements) if measurements and all(isinstance(r.get(k),int) for r in measurements) else None for k in FIELDS}
    vals['uncached_input_tokens']=None if vals['cached_input_tokens'] is None else vals['input_tokens']-vals['cached_input_tokens']
    vals['reports']=len(measurements)
    vals['last_usage_utc']=measurements[-1]['utc'] if measurements else None
    return vals
def table(path, rows):
    tmp=path.with_suffix('.tmp')
    with tmp.open('w',newline='',encoding='utf-8') as f:
        writer=csv.DictWriter(f,fieldnames=['utc','elapsed_s','source','event','duration_ms','exit',*FIELDS])
        writer.writeheader();writer.writerows(rows)
    tmp.replace(path)
def snapshot(out,meta,src):
    start=moment(meta['start_utc'])
    rows,kids,finish,model=timeline(src,start,'main',meta['include_trials'])
    report={'main':{'model':model,**usage(rows)}}
    for n,kid in enumerate(kids,1):
        name='trial-'+str(n)
        part,_,_,m=timeline(source(kid),start,name,False,finish)
        report[name]={'model':m,**usage(part)}
        rows+=part
    rows.sort(key=lambda r:r['utc'])
    end=finish or now()
    stats={'started_utc':stamp(start),'through_utc':stamp(end),'elapsed_s':seconds(end,start),
           'status':'turn ended' if finish else 'checkpoint','sources':report,'observed':usage(rows)}
    chapters=[json.loads(s) for s in (out/'chapters.jsonl').read_text(encoding='utf-8').splitlines() if s.strip()]
    table(out/'events.csv',rows)
    save(out/'usage.json',stats)
    def fmt(n): return f'{n:,}' if n is not None else 'unavailable'
    def clock(s):
        m,t=divmod(max(0,int(s)),60)
        return f'{m:02d}:{t:02d}'
    text=['# Production log','',meta['title'],'',f"**{clock(stats['elapsed_s'])} elapsed** · {stats['status']} · {stamp(start)} to {stamp(end)}",'',
          '| Source | Input | Cached within input | Uncached input | Output | Total |','|---|---:|---:|---:|---:|---:|']
    for name,record in list(report.items())+[('Observed',stats['observed'])]:
        text.append('| '+name+' | '+' | '.join(fmt(record[k]) for k in ['input_tokens','cached_input_tokens','uncached_input_tokens','output_tokens','total_tokens'])+' |')
    text+=['','Source rows use Codex usage reports for this turn. Totals include repeated context. Cached input is a subset of input. Observed counts cover available reports only. Time is elapsed wall time across concurrent work. No dollar cost is inferred.','',
           '## Chapters','']
    for ch in sorted(chapters,key=lambda c:c['at']):
        text+=['**'+clock(seconds(moment(ch['at']),start))+' · '+ch['title']+'**','',ch['note'],'']
    text+=['[Usage by source](usage.json) · [Event ledger](events.csv) · [Chapter notes](chapters.jsonl)','']
    write(out/'Log.md','\n'.join(text))
    return stats
def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('command',choices=['start','mark','snapshot'])
    cli.add_argument('folder',type=Path)
    cli.add_argument('--title',default='Website build')
    cli.add_argument('--note',default='')
    cli.add_argument('--include-trials',action='store_true',help='Include direct child tasks started in this turn')
    cli.add_argument('--wait',type=int,default=0,help='Stop on turn end or after N seconds, maximum 600')
    args=cli.parse_args()
    out=args.folder.resolve()
    thread=os.environ.get('CODEX_THREAD_ID','')
    src=source(thread)
    identity=hashlib.sha256(thread.encode()).hexdigest()[:16] if thread else None
    info=out/'run.json'
    if args.command=='start':
        if out.exists() and any(out.iterdir()): cli.error('Start in an empty folder.')
        out.mkdir(parents=True,exist_ok=True)
        at=latest_start(src) or now()
        save(info,{'title':args.title,'start_utc':stamp(at),'include_trials':args.include_trials,'session_check':identity})
        (out/'chapters.jsonl').touch()
    if not info.exists(): cli.error('Start a log first.')
    meta=json.loads(info.read_text(encoding='utf-8'))
    if meta['session_check']!=identity: cli.error('Use this log in its original session.')
    if args.command=='mark':
        ch={'at':stamp(now()),'title':args.title,'note':args.note}
        with (out/'chapters.jsonl').open('a',encoding='utf-8') as file:
            print(json.dumps(ch,ensure_ascii=False),file=file)
    until=time.monotonic()+min(max(args.wait,0),600)
    while True:
        stats=snapshot(out,meta,src)
        if stats['status']=='turn ended' or time.monotonic()>=until or not src: break
        time.sleep(2)
    print(json.dumps({'elapsed_s':stats['elapsed_s'],'status':stats['status'],**stats['observed']}))
if __name__=='__main__': main()

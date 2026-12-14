from pathlib import Path
import re,json,ast,operator,collections
from fractions import Fraction
root=Path(__file__).resolve().parents[1]
ops={ast.Add:operator.add,ast.Sub:operator.sub,ast.Mult:operator.mul,ast.Div:operator.truediv}
def ev(n):
 if isinstance(n,ast.Constant) and isinstance(n.value,int):return Fraction(n.value)
 if isinstance(n,ast.BinOp) and type(n.op) in ops:return ops[type(n.op)](ev(n.left),ev(n.right))
 raise ValueError(n)
def calc(s):return ev(ast.parse(s.strip().replace('×','*').replace(':','/'),mode='eval').body)
count=0
for p in sorted((root/'lessons').glob('lesson-m3-*.json')):
 l=json.loads(p.read_text());
 for q in l['questions']:
  a=q['answer'] if q['type']=='tl' else q['opts'][q['correct']]
  # Explanation equations must balance. Restrict to expressions made solely of integers and operations.
  eqs=re.findall(r'(?<![\w])([\d(][\d\s()+×:\-]*?)\s*=\s*([\d(][\d\s()+×:\-]*)(?=[.;,]|$)',q['explain'])
  for x,y in eqs:
   try:v,w=calc(x),calc(y)
   except (SyntaxError,ValueError,ZeroDivisionError):continue
   assert v==w,(p.name,q['q'],x,y,v,w);count+=1
  if a.isdigit() and re.fullmatch(r'Tính [\d\s()+×:\-]+\.?(?: \(Chỉ nhập số\.\))?',q['q']):
   expr=q['q'][5:].split(' (Chỉ nhập số.')[0].rstrip('.');assert calc(expr)==int(a),(q,a)
print('balanced equations',count)

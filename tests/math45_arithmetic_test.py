from pathlib import Path
from fractions import Fraction as F
import ast,operator,json,re
root=Path(__file__).resolve().parents[1]
ops={ast.Add:operator.add,ast.Sub:operator.sub,ast.Mult:operator.mul,ast.Div:operator.truediv}
def ev(n):
 if isinstance(n,ast.Constant) and type(n.value)==int:return F(n.value)
 if isinstance(n,ast.BinOp) and type(n.op) in ops:return ops[type(n.op)](ev(n.left),ev(n.right))
 raise ValueError(ast.dump(n))
cases=json.loads((root/'tests/math45_arithmetic_cases.json').read_text())
for ex,answer in cases:assert ev(ast.parse(ex,mode='eval').body)==F(answer),(ex,answer)
print(f'PASS {len(cases)} unique exact arithmetic cases (includes generated candidates not selected for display)')
# Detect duplicate equivalent numeric options, except questions specifically about notation/denominator.
count=0
for p in sorted((root/'lessons').glob('lesson-m[45]-*.json')):
 l=json.loads(p.read_text())
 for q in l['questions']:
  if q['type']!='mc':continue
  opts=q['opts'];
  if all(re.fullmatch(r'\d+(?:[,.]\d+|/\d+)?',s) for s in opts):
   nums=[F(s.replace(',','.')) for s in opts];assert len(set(nums))==3,(p.name,q)
   count+=1
print(f'PASS {count} numeric MC questions with distinct numerical options')

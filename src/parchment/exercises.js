// No quest state or unlocks. Exercises can supply any finite object palette.
export const exercises=[
  ['Specialisation',['∀x (P(x) → Q(x))','P(b)'],'Q(b)',['a','b','c']],
  ['Identity',[],'P → P'],
  ['Keep a premise',[],'P → (Q → P)'],
  ['Projection',[],'(P ∧ Q) → P'],
  ['Exchange',[],'(P ∧ Q) → (Q ∧ P)'],
  ['Pairing',[],'P → (Q → (P ∧ Q))'],
  ['Chain',['P → Q','Q → R'],'P → R'],
  ['Two paths',['P → Q','Q → R','S → T'],'(P ∧ S) → (R ∧ T)'],
  ['Composition',[],'(P → Q) → ((Q → R) → (P → R))'],
  ['Reassociation',[],'(P ∧ (Q ∧ R)) → ((P ∧ Q) ∧ R)'],
  ['Uncurrying',[],'(P → (Q → R)) → ((P ∧ Q) → R)'],
  ['Currying',[],'((P ∧ Q) → R) → (P → (Q → R))'],
  ['Shared premise',[],'(P → Q) → ((P → R) → (P → (Q ∧ R)))'],
  ['Two objects',['∀x P(x)'],'P(a) ∧ P(c)',['a','b','c']],
  ['Ordered pairs',['∀x ∀y R(x,y)'],'R(b,a)',['a','b','c']],
  ['Arbitrary objects',['∀x (P(x) → Q(x))','∀x P(x)'],'∀x Q(x)',['a','b']],
  ['Universal exchange',[],'∀x ((P(x) ∧ Q(x)) → (Q(x) ∧ P(x)))',['a','b']]
].map(([name,givens,goal,objects=['a','b','c']])=>({name,givens,goal,objects}));

// These exercises use the Peano arithmetic definition rules explicitly.
exercises.push(...[
  ['Peano · Identical terms',[],'a = a'],
  ['Peano · Add zero',[],'a + 0 = a'],
  ['Peano · Add a successor',[],'a + S(0) = S(a)'],
  ['Peano · One plus one',[],'1 + 1 = 2'],
  ['Peano · Multiply by zero',[],'a * 0 = 0'],
  ['Peano · Rewrite an equality',['a = b','a + 0 = c'],'b = c'],
  ['Peano · All natural numbers',[],'∀x (x + 0 = x)']
].map(([name,givens,goal])=>({name,givens,goal,objects:['a','b','c'],theory:'peano'})));

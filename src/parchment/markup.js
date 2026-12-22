export const markup=`
<article class="paper parchment-surface">
      <section id="ed-statement" aria-label="Assumptions">
        <button type="button" id="ed-lens" hidden aria-pressed="false" title="Lens of Unbinding" aria-label="Lens of Unbinding"><span></span></button>
        <h2>Assumptions</h2>
        <div id="ed-givens"></div>
      </section>
      <div id="ed-parts" hidden></div>
      <div id="ed-proof" aria-label="Proof lines"></div>
    </article>
    <aside id="ed-desk" class="parchment-surface" aria-label="Proof controls">
      <div id="ed-bar">
        <div class="rules">
          <button id="ed-imp" class="spell" title="Implication" aria-label="Implication">→</button>
          <button id="ed-and" class="spell" title="Conjunction" aria-label="Conjunction">∧</button>
          <button id="ed-or" class="spell" title="Disjunction">∨</button>
          <button id="ed-not" class="spell" title="Negation">¬</button>
          <button id="ed-bottom" class="spell" title="Contradiction">⊥</button>
          <button id="ed-all" class="spell" title="Universal quantifier" aria-label="Universal quantifier">∀</button>
        </div>
        <div id="ed-arithmetic" hidden>
          <button id="ed-equal" title="Equality of identical terms">=</button>
          <button id="ed-definition">Definition</button>
          <button id="ed-rewrite">Rewrite</button>
        </div>
        <form id="ed-assumption" hidden>
          <input id="ed-formula" aria-label="Temporary assumption" placeholder="Statement" maxlength="1200" autocomplete="off" spellcheck="false">
          <button id="ed-assume" type="submit">Assume</button>
        </form>
        <div id="ed-choices" hidden></div>
        <button id="ed-copy">Restate</button>
        <button id="ed-match">Match</button>
      </div>
      <button id="ed-next" hidden>Next exercise →</button>
      <div id="ed-foot">
        <button id="ed-undo" title="Undo (Ctrl Z)">↶ Undo</button>
        <button id="ed-redo" title="Redo (Ctrl Shift Z)">↷ Redo</button>
        <button id="ed-restart">Restart</button>
      </div>
      <div id="ed-hint" role="status"></div>
      <button id="ed-help" title="How to play" aria-label="How to play">?</button>
    </aside>
`;

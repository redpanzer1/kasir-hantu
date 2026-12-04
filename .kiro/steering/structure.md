# Structure Steering — Kasir Hantu

```
kasir-hantu/
├── index.html              # Single page: shift form, denomination counter,
│                           # sales log, ghost mascot, status banner
├── styles.css              # Haunted theme (dark, pumpkin orange, ghost white)
├── src/
│   ├── money.js            # Pure money math: closing cash, variance,
│   │                       # denomination totals, omset, formatting
│   └── app.js              # DOM wiring: reads inputs, renders results,
│                           # drives the ghost's mood
├── tests/
│   ├── money.test.js       # Example-based unit tests
│   └── money.property.test.js  # fast-check property-based tests
├── package.json            # Scripts: test. devDependency: fast-check
├── README.md
├── LICENSE                 # MIT
└── .kiro/
    ├── steering/           # product.md, tech.md, structure.md
    ├── specs/kasir-hantu/  # requirements.md, design.md, tasks.md
    └── hooks/              # Agent hooks (run tests when src/ changes)
```

## Conventions
- `src/money.js` exports pure functions only — no DOM, no globals mutated.
- `src/app.js` is the only file that touches the DOM.
- Every input gets a stable `id`; the denomination counter is generated
  from the `DENOMINATIONS` array exported by `money.js` (single source
  of truth — never hard-code denominations in HTML).
- New money behaviour ⇒ new property test first, then implementation.

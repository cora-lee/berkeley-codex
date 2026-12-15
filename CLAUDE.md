# CLAUDE.md

## Project context

This is a **React prototype of a future native iOS app**. The final app will be built in **SwiftUI**. The React code is a spec-grade prototype: it will be rewritten in Swift, so every structural decision should translate cleanly. When in doubt, ask "how would this look in SwiftUI?" and mirror that.

## Core rules

### 1. One component = one SwiftUI view
- Name components the way the Swift views will be named (`ProfileHeader`, `SessionCard`, `SettingsRow`).
- Components are **presentational**: typed props in, UI out.
- No hidden internal state beyond trivial UI state (e.g. "is this row pressed"). Anything else belongs in a view model.

### 2. Logic lives in view-model hooks
- Each screen gets a hook named `use<Screen>ViewModel` (e.g. `useSessionViewModel`).
- The hook returns `{ state, actions }`: plain state plus functions.
- These map to `@Observable` classes in Swift. Keep them framework-agnostic: no JSX, no DOM access, no styling.
- Data fetching, validation, formatting and business rules go here or in plain TS modules under `src/logic/`, never inside components.

### 3. Layout only through stack primitives
- Compose all layout with the primitives in `src/ui/primitives/`: `VStack`, `HStack`, `ZStack`, `Spacer`.
- They accept SwiftUI-style props: `spacing`, `alignment`, `padding`.
- **Do not use:** CSS grid tricks, absolute positioning hacks, negative margins, cascade-dependent or global styles, or styling that depends on DOM nesting.
- Scrollable lists should behave like SwiftUI `List` / `ScrollView` + `LazyVStack`.

### 4. Tokens for everything
- No raw hex values, pixel font sizes or magic spacing numbers in components.
- Typography uses SF-style text styles only: `largeTitle`, `title`, `title2`, `title3`, `headline`, `body`, `callout`, `subheadline`, `footnote`, `caption`, `caption2`.
- Colors use semantic names: `primary`, `secondary`, `tertiary`, `background`, `secondaryBackground`, `accent`, `separator`, `destructive`.
- Spacing and corner radii come from the tokens file (`src/ui/tokens.ts`), which is the single source of truth and will later be used to generate Swift equivalents.
- The app is light only (ink on paper); there is no dark mode. Colours still come only from tokens.

### 5. Data models that port to Swift structs
- Strict TypeScript. No `any`, no untyped objects, no loose optional bags.
- Define models as `interface`s in `src/models/`. They should read like Swift structs.
- Use string-literal unions for enums (they map to Swift `enum`s).
- Use `id` fields so models are `Identifiable`-ready.

### 6. Think in iOS navigation patterns
- Use navigation stacks (push/pop), sheets, tab bars, lists and grouped forms.
- Avoid web patterns: hover states, dropdown menus, nested modals, breadcrumbs, sidebars on phone layouts.
- Respect safe areas and design at iPhone scale first.

## Interaction and motion

The main reason for going native is feel, so prototype it deliberately.

- **Animation:** spring-based only (Framer Motion or react-spring). Express springs as `response` and `dampingFraction`, the parameters of SwiftUI's `.spring(response:dampingFraction:)`, and keep tuned values in `src/ui/motion.ts`.
- **Gestures:** use real gesture handling (`@use-gesture/react`) for swipes, drags and long-presses. Don't stand in clicks for gestures.
- **Testing:** check interactions in mobile Safari on a real iPhone, not only in a desktop browser.

## Don't fake these: mark as native later

Don't try to imitate these in React. Leave a clearly marked placeholder and add the item to `NATIVE_TODO.md`:

- Haptics
- System sheets and detents
- Context menus
- Keyboard avoidance behavior
- Live Activities and widgets
- HealthKit, camera, location, notifications and other device APIs

Placeholder convention:
```tsx
{/* NATIVE: context menu with Share / Duplicate / Delete — see NATIVE_TODO.md */}
```

## Suggested structure

```
src/
  models/          # TS interfaces → Swift structs
  logic/           # pure TS business logic
  viewmodels/      # use<Screen>ViewModel hooks → @Observable classes
  ui/
    primitives/    # VStack, HStack, ZStack, Spacer
    tokens.ts      # colors, type styles, spacing, radii
    motion.ts      # spring presets
    components/    # presentational views
  screens/         # one file per screen, composes view model + components
NATIVE_TODO.md     # everything deferred to Swift
```

## When writing or reviewing code here

- Prefer the version that is easiest to translate to SwiftUI over the most idiomatic web version.
- If a request would require a web-only pattern, say so and suggest the iOS-native equivalent.
- Keep components small. If a component can't be described as a single SwiftUI view, split it.

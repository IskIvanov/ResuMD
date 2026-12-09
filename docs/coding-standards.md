# Coding standards

Rules for TypeScript in `resumd`. [AGENTS.md](../AGENTS.md) covers the
architecture, naming and testing workflow; where the two differ, this file
wins. Existing code that breaks a rule is fixed when it is next touched.

## Types

### No `any`

Never use `any`. When a type is unknown, use `unknown` and narrow it. A
function that works on many types takes a generic type parameter, named for
what it holds (`TItem`, `TOptions`), since the naming rules forbid single
letters.

```typescript
// ✅ Good
function firstItem<TItem>(items: TItem[]): TItem | undefined {
  return items[0];
}

// ❌ Bad
function firstItem(items: any[]): any {
  return items[0];
}
```

### No `readonly`

Don't mark types read-only: no `readonly` modifier, `Readonly<…>` or
`ReadonlyArray<…>`. Use the plain type.

```typescript
// ✅ Good
type OptionSpecs = Record<string, OptionSpec>;
function firstItem<TItem>(items: TItem[]): TItem | undefined { … }

// ❌ Bad
type OptionSpecs = Readonly<Record<string, OptionSpec>>;
function firstItem<TItem>(items: readonly TItem[]): TItem | undefined { … }
```

### Annotate objects with their type

Declare an object with a type annotation, not `satisfies`.

```typescript
// ✅ Good
const resumeLayout: ResumeLayout = { columns: 2 };

// ❌ Bad
const resumeLayout = { columns: 2 } satisfies ResumeLayout;
```

The exception is an object whose literal keys a generic must infer, such as a
tool's options: `ToolSpec<typeof generateJsonResumeOptions>` reads each flag
from the keys, and a `: OptionSpecs` annotation would erase them. Keep
`satisfies` there.

### Name every object shape

When code uses an object, give its shape a named `type` or `interface` rather
than writing the shape inline.

```typescript
// ✅ Good
interface LetterRecipient {
  name: string;
  company: string;
}
function greet(recipient: LetterRecipient): string { … }

// ❌ Bad
function greet(recipient: { name: string; company: string }): string { … }
```

### Break nested types into parts

A nested shape becomes its own named type.

```typescript
// ✅ Good
type Address = {
  city: string;
  postcode: string;
};

interface Person {
  age: number;
  address: Address;
  name: string;
}

// ❌ Bad
interface Person {
  age: number;
  address: {
    city: string;
    postcode: string;
  };
  name: string;
}
```

### Define a type once

Don't repeat yourself: define each type, interface and enum once and reuse
it, rather than writing a new, similar one. A type shared across folders lives
in `src/packages/core/src/utils/types.ts`; one shared within a folder lives in that folder's
`types.ts`.

### Enums, not `as const`

Fixed value sets, and any value repeated in more than one place, are `enum`s.

```typescript
// ✅ Good
enum CvFormat {
  JSON = "json",
}

// ❌ Bad
const CvFormat = {
  Json: "json",
} as const;
```

### Casing

| What                  | Casing       | Example                 |
| --------------------- | ------------ | ----------------------- |
| Types and interfaces  | `PascalCase` | `ResumeLayout`          |
| Enum names            | `PascalCase` | `CvFormat`              |
| Enum keys             | `UPPER_CASE` | `CvFormat.JSON`         |
| File-level constants  | `UPPER_CASE` | `DEFAULT_RESUME_PATH`   |

## Code structure

### No hard-coded strings in functions

Strings go in constants at the top of the file, not inside function bodies. A
message that needs values becomes a small function next to those constants.

```typescript
// ✅ Good
const DEFAULT_RESUME_PATH = "Resume.md";
const fileExists = (path: string): string =>
  `${path} already exists. Pass --output to write somewhere else.`;

function checkOutput(path: string, exists: boolean): void {
  if (exists) {
    throw new Error(fileExists(path));
  }
}

// ❌ Bad
function checkOutput(path: string, exists: boolean): void {
  if (exists) {
    throw new Error(`${path} already exists. Pass --output …`);
  }
}
```

### Helpers in mapping files

When a mapping file (such as `mapping.ts`) composes helpers, don't repeat
one. Move a helper out of it:

- to `src/packages/core/src/utils/<topic>.ts` when another folder could reuse it;
- to a `utils.ts` in its own folder (for example `src/packages/core/src/json-resume/utils.ts`)
  when only that platform or tool uses it.

### Higher-order functions, not nested loops

Avoid nested `for` loops. Use `.map`, `.filter`, `.reduce`, `.flatMap`,
`.forEach` and similar, so the shape of the work is clear and accidental
quadratic time or extra copies don't creep in.

```typescript
// ✅ Good
const keywords = skills.flatMap((skill) => skill.keywords);

// ❌ Bad
const keywords: string[] = [];
for (const skill of skills) {
  for (const keyword of skill.keywords) {
    keywords.push(keyword);
  }
}
```

### Async code

Always `await` inside `try`/`catch`, and rethrow an error that says what
went wrong and what to do, with the original error as `cause`.

```typescript
// ✅ Good
try {
  return await client.updateResume(resumeId, changes);
} catch (caught) {
  throw new ResumdError(RESUME_UPDATE_FAILED, { cause: caught });
}

// ❌ Bad
return client.updateResume(resumeId, changes).then((updated) => updated);
```

## Errors

### One base error class

The app has one generic base error class, `ResumdError`, in
`src/packages/core/src/utils/error.ts`. Every error the app throws is a `ResumdError` or a
subclass of it, such as `PromptCancelled` or `RxResumeApiError`. Add a
subclass only when callers need to tell that error apart. Its messages are
constants, as above.

### Two levels of logging

- **User logging** is always on. When a user makes a mistake in the CLI, it
  prints one plain message: what went wrong and what to do next. No stack
  traces, no internals.
- **Developer logging** is on only when `RXRESUME_DEBUG` is set. It uses
  [pino](https://www.npmjs.com/package/pino) at the right level (`debug`,
  `info`, `warn`, `error`) for debugging modules and API contracts, and
  always records the path of the module where the error happened. It never
  logs an API key or a resume's contents.

## Comments

Comment less. No line-by-line comments narrating what the code does.

- A shared function (one exported for other folders to reuse) gets a JSDoc
  block on its signature, with `@param`, `@returns`, `@example` and
  `@throws` where relevant, so it's ready to reuse.
- Other functions get a comment only when the *why* isn't clear from the
  code.
- Tests are secondary code: comment them even less.

## Tests

Keep tests direct. Don't build many helper functions inside a test file; a
helper only one test uses is inlined into that test, without a comment
explaining it.

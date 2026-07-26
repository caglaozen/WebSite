# Coding Standards

Follow the principles of "A Philosophy of Software Design" by John Ousterhout.
Optimize for the reader: the person maintaining this code in 6 months must easily understand it.

## 1. Core Design Philosophy

**1.1.** Complexity must pay for itself. Every new function, class, parameter, flag, branch, and
dependency is added complexity; if it does not return depth, reusability, or clarity in exchange,
do not add it.

**1.2.** Minimize cognitive load. Judge designs by reader effort: how many files, reference-jumps,
and hidden facts are needed to understand a call site. Code that requires knowing many details to
use is defective even if it works.

**1.3.** Build deep modules behind narrow interfaces. A module should do substantial work behind a
small, obvious interface. A wide interface over little behavior is a shallow module — restructure
or inline it.

**1.4.** Pull complexity downwards. The implementer absorbs difficulty so callers stay simple: the
response class computes `is_success`, the model normalizes its own fields, the container resolves
configuration. Never make every caller re-implement low-level logic.

**1.5.** Hide information by default. A module must be usable without knowing its internals, and
must not know its callers, its position in a pipeline, or its siblings — in code, names, logs, or
comments. Any leakage is a design bug.

**1.6.** Define errors out of existence. Prefer designs where special cases cannot occur: empty
collections instead of `None`, normalization at the boundary, defaults that erase branches.

**1.7.** Be general-purpose where variation is real, special-purpose where it is not. Generic code
gets a generic name in a generic module; business knowledge stays out of platform layers. Do not
build speculative generality: generalize when the second concrete use case arrives.

**1.8.** Fix root causes, not symptoms. Tactical shortcuts are acceptable only when named as such
and captured as a tracked follow-up task.

**1.9.** If correctness depends on someone remembering a constraint, handle it now — write the
code or comment that removes the need to remember.

**1.10.** Consistency is a feature. Do similar things in similar ways; follow the existing patterns
of the file, the project, and sibling repos. A deviation makes every reader ask whether the
difference is meaningful.

## 2. Architecture and Layering

**2.1.** Enforce strict layer separation. The integration layer must never reference domain
concepts; domain objects are constructed exclusively in the business/domain layer, and the domain
must never know wire formats (payload keys, joined-string formats, provider schemas).

**2.2.** Controllers validate the request and delegate — no business logic, no ID resolution.
Services own business decisions and return domain objects, never `ApiResponse` or status codes.
Repositories only move data: they return data (None/empty/objects) and the service decides whether
absence is an error.

**2.3.** Cache raw objects from external services, not domain-transformed projections. The domain
layer decides how to interpret cached data; new fields will be added to the source object.

**2.4.** Return full domain objects from integration services instead of individual fields. A
narrow getter forces a second request when another field is needed.

**2.5.** When a directory accumulates 4+ related files around a concept, you may extract them into
their own sub-package.

**2.6.** Design cross-cutting concerns (circuit breaker, retry logic) as a single class with
dependency injection and environment-configurable parameters. Do not scatter responsibility across
helper functions.

**2.7.** Place code in the package matching its role: test-only code under `test/`, generic
utilities in generic helpers, feature-specific code in its feature's package. A `@staticmethod` is a
signal the method may belong to another class or module.

**2.8.** Internal codes and details of a module must never appear at call sites. If callers need a
module's constants to use it, wrap them behind a constructor or method.

**2.9.** Each layer must provide a different abstraction from the layer it wraps. A layer whose
interface mirrors the one below — same methods, same signatures, merely forwarding calls — is a
pass-through that adds no value: give it a real responsibility or collapse it. Adjacent layers that
look alike signal a missing abstraction.

## 3. Simplicity and Code Economy

**3.1.** Do not add precondition checks for empty collections before iteration; a for-loop over an
empty list is a no-op, and `"\n".join([])` is an empty string. Only check for `None` when the
value can actually be `None`.

**3.2.** Do not create wrapper functions that merely call another function. Pass-through functions
obscure the call chain and add maintenance burden without adding value — call the underlying
function directly.

**3.3.** Do not fragment logic into shallow helpers. No single-use one-line helpers, no
helper-of-helper chains: a deep call stack of shallow functions is harder to follow than linear
code. Split functions by need (a coherent, independently meaningful unit), not by line count.

**3.4.** Before creating a new exception type, abstract class, flag, or wrapper, ask: "What
happens if we do not add this?" If the simpler path works, take it.

**3.5.** Reduce conditions: prefer code whose natural flow absorbs exceptional cases without
explicit handling. Do not write handling for states that cannot occur, and delete checks made
obsolete by upstream guarantees.

**3.6.** Delete dead code immediately: unused functions, imports, variables, leftover debug
statements, stale config, orphan files, unreachable branches. Never commit commented-out code —
version control remembers.

**3.7.** Keep a single source of truth. Never duplicate values, literals, logic, schemas, or query
fragments; extract change-coupled code into one helper so divergence is structurally impossible.

**3.8.** Derive flags and state from ground-truth data instead of maintaining parallel state
(`has_variants = bool(combinations)`, not a separately managed boolean).

**3.9.** Keep validation lists, registries, and defaults next to what they enumerate, so additions
are automatically covered and cannot be forgotten.

**3.10.** Readability beats micro-DRY. Explicit, mildly repetitive code beats a clever data-driven
construction that requires reading an engine to decode. Measure by reader effort, not repetition
count.

## 4. Function and Interface Design

**4.1.** Never use `**kwargs` in a module's public interface. Always use explicitly typed
parameters; kwargs hides the contract and forces reading the whole call lineage.

**4.2.** When a function takes more than 4 parameters that form a logical group, create a typed
DTO (dataclass or Pydantic model).

**4.3.** If a function operates exclusively on a class's data, move it into that class as a method.
Format conversions belong to the model (`obj.to_openai_format()`), dict parsing to the entity
(`from_dict`).

**4.4.** Place public functions and methods before private/helper ones. Module users should find
the public interface immediately.

**4.5.** Each function does one complete job, and exactly what its name promises. A `create_*`
function must not save to the DB as a side effect; an "add" function adds — deciding whether to
add is the caller's job. Never fuse unrelated behaviors into one function via mode/flag parameters.

**4.6.** Keep the main flow at one level of abstraction: the orchestrating function reads top-down
as the logic flow, with dense details extracted into well-named private helpers.

**4.7.** Do not mutate inputs. Never overwrite fields of an incoming request/object; derive local
variables. If a destructive operation is needed, deepcopy first. Pick one contract: mutate in
place and return nothing, or copy and return — never both.

**4.8.** Pass the narrowest thing a function needs (`required_param: str`, not the whole response).
Do not pass parameters the receiver can derive itself, do not route data through a component that
does not use it, and do not return values the caller can compute trivially.

**4.9.** Defaults on parameters are allowed only when the default is safe, config-like, and >90%
of call sites would use it. Never give defaults to data parameters, business decisions, critical
parameters, or parameter sets that must change together.

**4.10.** Base classes own the shared flow (template method); subclasses implement narrow abstract
hooks. Configure subclasses through their constructors — never silently overwrite base internals
after `super().__init__`.

**4.11.** Do not declare a dependency as an interface the code cannot honor (calling methods not
on the base type), and do not put implementation-specific members (e.g., a Redis client) on a base
class.

**4.12.** Hide data structures behind accessors: callers call a function on the owning module
rather than indexing into a foreign module's dict.

## 5. Dependency Injection and Object Construction

**5.1.** Inject dependencies through constructors, typed as the base class/interface (ABC), never
as the concrete implementation. Never instantiate collaborators inline in business logic.

**5.2.** All object construction, env-var reading, and environment selection happens in one
composition point (the dependency container). Classes receive ready objects, not the materials to
build them.

**5.3.** Constructors take dependencies only; per-request data goes to methods. The request is not
a dependency — the service is. A service object must be reusable across requests.

**5.4.** A class with no instance state should not be a class — make it a module of functions with
`_`-prefixed private helpers, exposing only the entry points users need.

**5.5.** Create expensive shared objects once (module level, `__init__`, or app lifespan) so they
are reused across requests and invocations — never rebuilt per call.

## 6. Naming

**6.1.** Names must be precise about what they hold and truthful about what they do. A misleading
name is a bug: if someone trusts the name and uses it elsewhere, it breaks. `get_` implies
fetching existing data — generation, filtering, or checking must say so.

**6.2.** Name things for what they do, not what they are used for. A library function's name must
mean something standalone.

**6.3.** Rename the moment behavior or context changes. Stale names after refactors actively mislead.

**6.4.** No abbreviations and no single-letter names: `exception` not `e`, `index` not `i`,
`payload` not `p`. Prefer `zip`/destructuring over index variables entirely.

**6.5.** Collections get plural names or a `_list`/`_set` suffix. A single date is `target_date`;
a range is `start_date`/`end_date`.

**6.6.** Booleans are positively phrased (`is_valid`, `ENABLE_X` — never `if not DISABLE_X`) and
accurately describe the condition; choose `has_` vs `is_` by meaning.

**6.7.** Function names use verbs and describe the specific action and scope they operate.

**6.8.** Always assign complex expressions and operation results to a descriptively named
intermediate variable before returning or passing them. Never put a function call or conditional
expression inside `return` — naming the result documents it. Conversely, do not create single-use
locals for trivial constructor arguments such as `name = partner.name` if it is used once or twice.

**6.9.** Follow the established naming convention of the module, project, and upstream APIs:
class name = file name, suffix patterns continued (`*Service`, `*Tool`, `*Pipeline`), parameter
order general-to-specific (`partner, agent, session, message`).

**6.10.** Let names reveal type and scope where it helps (`journey_json` vs `journey_tree`, `_df`
suffix for dataframes) and stay scope-honest: don't name a generic thing after one caller, or a
specific thing generically.

## 7. Imports and Code Style

**7.1.** Import the module, not the function; call as `module.function()`. A bare imported
function reads like a local one. Importing a class directly is OK.

**7.2.** One line or fully multiline. If a call/signature fits on one line (120 characters),
keep it on one line; if not, put every argument on its own line with a trailing magic comma
and let black format it. Never half-wrap, and never remove an intentional magic comma. This
improves the readability.

**7.3.** Maintain consistent number formatting (`1000` vs `1_000` — pick one).

**7.4.** Prefer explicit `else` for main-flow choices, even after `return`. Early returns are only
for short validations at the top of a function; choosing between two main logic flows deserves a
symmetric if/else so both paths are visible together.

**7.5.** Write positive conditions and avoid double negation; name long or compound conditions in
a variable; prefer step-by-step statements over clever compounds.

**7.6.** Use the right built-in structure: `set` for membership/uniqueness, `defaultdict` for
grouped accumulation, `dict` only when keys are dynamic. Rely on truthiness (`if items`,
`bool(x)`) — never `return True if cond else False`, never `is True`.

**7.7.** Use `match/case` for multi-way dispatch over closed sets, with `case _:` raising on
unexpected values. Use enums for any closed set of strings; conversion failure then handles
validation for free (`StrEnum` members need no `.value`).

**7.8.** Replace every magic value with a named constant or enum member referenced from its owning
module — including dict keys, tags, separators, and prompt placeholders.

**7.9.** Use keyword arguments for any literal whose meaning is not obvious at the call site
(`ebs_volume_size=350`, `analytics_params=None`).

**7.10.** Hygiene: no `print` in production code; blank line before `for`/`if` blocks to preserve
logical grouping; EOF newline in every file; empty `__init__.py`; UPPER_CASE only for module-level
constants; snake_case fields even when mirroring external camelCase APIs (convert at the
serialization boundary).

**7.11.** Use Black and isort for code formatting (`make format`).

## 8. Typing and Data Modeling

**8.1.** Type hints on all parameters and returns, and they must tell the truth: `Optional[X]`
exactly when `None` is possible — never as leftovers, never missing when a callee can return None.

**8.2.** House style: `Optional[X]` over `X | None`; parameterized generics (`List[Intent]`, not
bare `List`); concrete classes over `Any`.

**8.3.** Structured data is a dataclass or Pydantic model, never a loose dict or tuple — function
results, API bodies, repository rows, parsed configs. Convert to dict only at the point of use
that needs it; objects travel, serialization is local.

**8.4.** Do not model what cannot happen. If a module cannot do meaningful work without a value,
the parameter is required — fix the whole chain rather than spreading None-checks. Avoid putting
`None` inside collections.

**8.5.** Use `classmethod` for factories returning the class (`from_dict` → `"JourneyTree"`);
derived state belongs in `__post_init__`, not caller-side mutation; use Pydantic after-validators
for normalization so models are always valid by construction.

## 9. Error Handling and Resilience

**9.1.** Exceptions are for the truly exceptional. Manage expected conditions (not found, nothing
to parse, empty input) through return values — `Optional`, empty collections — flowing through
the natural code path.

**9.2.** Handle failures at the orchestration level, where a real recovery decision (abort, retry,
answer the user) is possible — not by patching every downstream function to tolerate broken data.
Helpers report "nothing found" via empty/None; the service decides whether that is fatal.

**9.3.** When a dependency fails and continuing is meaningless, raise one aggregated exception
type (e.g., `AssistantDependencyException`) with a descriptive message, caught once at the top.
Do not mint per-dependency exception types nobody handles differently; if all branches do the same
thing, collapse handlers and log the exception class name.

**9.4.** Optional/auxiliary services (Slack, analytics, cache, monitoring, enrichment, guardrail
checkers) must never crash the main application flow. Wrap them, log at warning level, and degrade:
return `None` and let the caller's no-data path do the rest.

**9.5.** Circuit breakers: pick one strategy and apply it consistently — (a) callers catch
`CircuitBreakerOpenException` for specialized fallback, or (b) the service returns `Optional[T]`
(`None` when open) and callers proceed as if no data exists. Give each independent failure domain
its own breaker. Infrastructure being down on a non-critical path must not stop the primary
function (MySQL down is no obstacle to reaching the LLM).

**9.6.** Validate strictly at the trust boundary, then trust internally. Bad API input gets a 400
— never coerce, truncate, or silently fix user input (silent correction invalidates the user's
assumptions). Downstream code must not re-validate what the boundary guarantees.

**9.7.** Make the unexpected loud. Enumerate known cases explicitly; unknown values raise
`ValueError` (or at minimum log a warning) rather than falling into a silent `else`. "Not WEB
means WhatsApp" becomes a bug the day the enum grows.

**9.8.** Know your None-paths exactly: either a value can be None (check the right object at the
right place) or it cannot (no check). Normalize null/empty once at the source (`COALESCE` in SQL,
`or ""` at parse) so downstream never branches.

**9.9.** try/except must catch a known, named situation for a reason — never wrap code "just in
case", never catch broad classes when you mean one status (404 ≠ any HTTPError). Do not use
exceptions as control flow or for side effects (raising just so a breaker counts a failure);
express intent with explicit calls.

**9.10.** Retries: bounded and provably terminating (increment the counter unconditionally),
transient errors only (explicit allowlist), small data-justified backoffs, fail fast so the caller
can retry. Express config as `MAX_ATTEMPTS`, not retries-plus-arithmetic.

**9.11.** Error messages are accurate, positive-form, name the failing module, and include the
discriminating context (`type(request)`, the failing case).

**9.12.** Handle the application lifecycle deliberately: catch startup failures, shut down
gracefully, await async cleanup so completion is proven.

## 10. Logging and Observability

**10.1.** Log messages must state exactly what happened. Never log success the code did not
achieve, values that differ from what the code did, or knowledge the current scope does not have.
A misleading log is worse than none for someone debugs by it.

**10.2.** Right level, every time: failures at `error`, anomalies and absences at `warning`,
important application state/checkpoint at `info`, development aids at `debug` (run dev environments
at debug level to see debug logs).

**10.3.** Every silent branch — swallowed fallback, automatic repair, "should never happen" path —
logs at least a warning so it can be discovered from logs.

**10.4.** Before adding any log, check whether the information is already in the observability
stack (Langfuse/Datadog traces). Remove redundant logs; keep messages single-line; never log
twice for one event; never log secrets. Avoid passing parameters which are only used for logging.

**10.5.** Include identifying context in every log line: partner, resource IDs, requested vs
returned values — logs must be correlatable during an incident.

**10.6.** Observability is non-negotiable: Sentry wired for exceptions (exclude expected user
errors), alerts configured with sane periods, each app has its own Sentry project/DSN, deployments
notify loudly on rollback start and end.

**10.7.** Curate traces: select meaningful fields instead of raw dumps (storage and readability
cost); preserve token-usage/cost reporting; let the platform compute what it can (cost from
tokens). Observability parameters never pollute core interfaces — default-None, injected tracers.

## 11. Configuration

**11.1.** Externalize what varies; hardcode what does not. Tunables (timeouts, TTLs, hosts, model
names, batch sizes) come from env vars read once in the dependency container. A config knob
without a concrete scenario is false flexibility; values that are application logic (where tuning
would produce wrong results) are constants, not config.

**11.2.** Env var conventions: FULL_CAPS with a consistent per-service/concern prefix; durations
in milliseconds with `_MS` suffix (converted internally); hosts not URLs (protocol hardcoded).

**11.3.** Every new environment variable must be wired end-to-end: `.env` files, `deployment.yaml`
pod env, and buildspec where relevant. Code must remain deployable with configuration-only changes.

**11.4.** Make configuration coupling explicit, never implicit: each purpose gets its own variable
even when values are currently identical (changing the rate-limit Redis must not change the
circuit-breaker Redis as a side effect).

**11.5.** "Integration disabled" is a first-class state: absent/empty config cleanly skips the
integration. Never branch behavior on environment (`if IS_PRODUCTION`) — depend on whether the
config value exists.

**11.6.** Verify every config value against the environment it serves; keep staging and prod in
parity; no wrong-environment values, ever. Roll out contract changes in two phases: add the new
key, deploy, verify, then remove the old.

**11.7.** Keep local, Docker, and production execution paths behaviorally identical — test locally
what ships. Dev environments use real values (real HTTP methods, real flows), not stubs that
diverge.

**11.8.** Dependencies: prefer the latest tested version; patch all flagged vulnerabilities, not
just the one in the diff; remove unused packages; keep test-only dependencies out of the prod
image; verify upgrades in the target runtime; upgrade runtimes aggressively (skip to the newest
supported version instead of the minimum version that fixes the vulnerability).

**11.9.** Reuse the platform/library instead of hand-rolling: Pydantic constraints over custom
validators, retry-capable clients over bespoke loops, `cachetools.TTLCache` over infrastructure
nobody needs, framework sensors over sleeping pods. Manage infrastructure only through IaC.

**11.10.** Vendored/copied library code stays byte-identical except for clearly marked
`# Customization start/end` blocks, so future upstream diffs are tractable.

## 12. API Design and Validation

**12.1.** Use Pydantic's built-in validation types and constraints (`AnyUrl`, `constr`, `conlist`,
min/max lengths verified against real upstream data, enums) instead of bare `str` and manual
checks. Invalid input is rejected at the boundary, not discovered downstream — the system must not
"happily run" with `agent_id="non-existing-id"`.

**12.2.** Do not define `None` or empty-string defaults for fields the sender must always provide.
Make them required; an unexplained default on one of several required siblings is a smell.

**12.3.** Responses are stable, structured contracts decoupled from internals: enums (not class
names) for values, fixed schemas with keys always present (`or []`), allowlists of wanted fields —
avoid blocklists, never "whatever upstream returned". Return canonical raw values (bytes, UTC) and
let consumers format.

**12.4.** Never expose internals in responses: no SQL queries, parameters, raw exception text, or
stack traces — log them, return sanitized messages. Refusal messages should not teach attackers
the validation rules.

**12.5.** Status codes state fault: 4xx only when the client could act differently; internal
dependency failures are 5xx or absorbed (a provider timeout surfacing as 4xx hides under alert
thresholds). Use 424 for upstream provider failures in a gateway. Status code and message must
agree.

**12.6.** Request models stay exactly what the client sent; internally resolved fields travel on
domain entity objects, never stuffed into the request body.

**12.7.** API-facing identifiers use hyphens, not underscores (`web-chat` not `web_chat`); follow the
upstream API's naming conventions when wrapping one.

**12.8.** Streaming APIs preserve error semantics (map status codes to named SSE error events once
200 has been sent) and follow the SSE standard (`event`/`data` fields).

**12.9.** Readiness probes must not check dependencies: a DB incident must not block scaling.
Prefer the app taking traffic and degrading over Kubernetes refusing pods.

## 13. Data, Caching, and Multi-Tenancy

**13.1.** Tenant isolation is absolute. Every read query filters by the full tenant identity
(partner + the entire PK); every cache key, namespace, and stored record is partitioned by
partner. Theoretical cross-tenant collisions are treated as real. Tenant data must never mix.

**13.2.** Cache key design: `:` separators; one consistent ordered scheme (generic to specific:
namespace, partner, resource, date); short segments for keys stored in the tens of millions, readable
segments at smaller scale; a version segment (`:v2:`) bumped whenever the cached data model changes.
The version segment can be introduces after the first bump up as `:v1:` is actually not necessary.

**13.3.** Derive TTLs from the data's actual change rate, with margins against boundary effects —
not from reflex defaults.

**13.4.** Batch everything: no N+1 queries (join and fetch once), `execute_many` for writes, Redis
pipelines for multi-key operations, batch APIs over per-item sends.

**13.5.** Write referenced entities before their referents; never persist incomplete state; never
rely on implicit query ordering — make relationships explicit in the repository. Audit records are
written unconditionally.

**13.6.** Identity keys contain only immutable fields. Use one identifier scheme (UUIDs) consistently
across tables.

**13.7.** Match the storage structure to the usage (plain `SET` over single-field `HSET`); verify
SQL semantics do what is claimed (parallel `GROUP_CONCAT` lists need identical `ORDER BY` and
`COALESCE` everywhere); ship the DB migration with the code that needs it.

**13.8.** Error messages between layers or to users must never contain internal system
information or other tenants' data.

## 14. Performance and Concurrency

**14.1.** When multiple I/O operations are independent, execute them in parallel
(`asyncio.gather()`/tasks). Never sequentially await independent calls; question any sequential
loop over independent network work. Sort parallel output by a stable key so results are
deterministic.

**14.2.** Numbers need evidence. Timeouts from measured p95/p99 plus a buffer (investigate the
tail before raising one); connect timeout 3 seconds maximum; retry backoff 200/400/800 ms; probe
periods × failure thresholds computed into real downtime windows; pool/worker counts justified and
tested in the target runtime.

**14.3.** Select only the fields you need — from database queries, API responses, and analytics
payloads. Bound the data you process (i.e. the first ~1000 characters often suffice for language detection).

**14.4.** Move invariant work out of hot paths: build clients/models/agents once in `__init__` or
the container; hoist loop-invariant computation; never re-fetch or re-evaluate what you already have.

**14.5.** Long-lived objects (tools, agents, services reused across requests and Lambda
containers) hold no per-request state. Request-scoped data travels through invocation
parameters/config — otherwise you get race conditions and untestable code.

**14.6.** Use `orjson` in performance-sensitive paths; for small payloads it does not matter —
calibrate effort to stakes. Async-ness flows from callees, not callers. Rate-limit increments must
be atomic; reads may be stale.

## 15. Testing

**15.1.** Every new function and behavior change gets a test, including regression guards (the
reported bug example becomes a case). Tricky pure logic (regex, parsing, version comparison) gets
5–10 positive and negative cases.

**15.2.** Cover every branch: failure paths, empty inputs, boundaries, the path that returns None,
idempotency (same request twice → same result). In e2e flows, assert invariants on every response,
not only at the step under scrutiny.

**15.3.** Assert exact expected values — never just "not None"/"not empty"/row counts. Build the
full expected object and compare whole structures; a test that passes when the implementation
returns garbage is not a test.

**15.4.** Assert that mocks were called with the exact expected arguments per branch — that is how
you verify data actually flowed. Do not assert results that come straight from a mock.

**15.5.** Choose test data so realistic mistakes fail the test: fields with different values so a
swap is caught; round-trip every save through a fetch or the save is untested.

**15.6.** Mock at the boundary under test, nothing more. A controller test mocks the service
result; a service test lets real collaborator logic run and mocks _their_ dependencies. Prefer
fakes — in-memory implementations of the real interface (a dict-backed repository, a fake
overriding only `_send_request`) — over `patch`. With proper constructor injection, `@patch`
should rarely be needed.

**15.7.** Test the unit, not its dependencies (that is their test) and not the test itself
(re-implementing production logic inline proves nothing).

**15.8.** One logical scenario per test function, named `test_{function}_{case}`, where the name
matches what is actually tested. In negative tests keep everything else valid so the failing
factor is unambiguous. Use loops with `self.subTest` (or parametrize) for case matrices instead of
near-duplicate functions. `test_*` names are reserved for cases, never helpers.

**15.9.** Tests are documentation. Fixtures must be realistic, valid, and minimal: plausible
domain states, real-like model IDs, the smallest structure that serves the purpose, neutral names that
cannot be mistaken for typos.

**15.10.** Keep fixtures at the narrowest scope: data used by one test stays local to that test,
not in `setUp`/`self`. Inline hardcoded named arguments beat fixture indirection — readability
beats DRY in test code.

**15.11.** Determinism is mandatory: no `random` in tests, no time bombs (assertions that break in
January), no dependence on real customers or live data — use the dedicated test tenant and
synthetic data. Never call `setUp` manually; know the framework.

**15.12.** Tests reference the system's source of truth (constants, config lists) instead of
duplicating values — a legitimate change must not break tests by copy-drift, and a forgotten copy
must not pass them.

**15.13.** Test the behavior not implementation details. Behavior-preserving refactors must keep
existing tests passing — those tests are the proof. Never delete tests without stating why.

**15.14.** Verify risky changes empirically beyond unit tests: re-run the original failing cases,
check side effects on adjacent flows, test in staging, compare before/after traces. Make failure
messages name the failing case.

## 16. Documentation and Comments

**16.1.** Comments capture what the code cannot say: the why, the intent ("should", not "will" —
the code already shows the will), the trap, the rationale behind magic numbers and odd-looking
checks, the source URL of copied code or a reference doc. Write for the reader who arrives in
6 months and would otherwise "fix" the code into a bug.

**16.2.** Do not write comments that restate the code or could be true of any class; a
content-free comment dilutes the ones that matter. Do not reference specific default values —
values change, comments rarely do. Every comment ends with a period, when they read like a sentence.

**16.3.** Never delete a comment that still explains a live constraint. If a useful explanation
came up in PR discussion, move it into the code as a comment.

**16.4.** Every class and function gets a docstring in the project's reST format (`:param name:`,
`:return:`), complete (all parameters, return, and only accurate `raises`), with the blank line
after the summary. Docstrings, type hints, and behavior stay in lockstep — a stale doc is
misinformation.

**16.5.** Do not prose-duplicate mechanics (spelling a regex out in words guarantees drift) —
state the meaning. Keep PR descriptions, READMEs, and user-facing text current and grammatical.

## 17. Git, PRs, and Tooling

**17.1.** Do not add `.claude` to `.gitignore`; it contains shared team resources and is
version-controlled. Personal files use the `.local.` naming convention.

**17.2.** Do not use unusual package manager flags (e.g., `--break-system-packages`) without a
comment explaining why.

**17.3.** Keep diffs minimal: no drive-by reformatting, no moving code without need, no IDE
"rearrange code", no unrelated cleanups. If a hunk is not required by the change, roll it back.
Commit bulky generated fixtures minified. Reviewability is a design constraint.

**17.4.** Scope tightly: one task per PR. Improvements discovered along the way become tracked
tasks (with the task ID in any TODO), not scope creep. Working-but-imperfect code may ship when
the debt is named and tracked.

**17.5.** State the why: every non-obvious change must explain what problem it solves and what
evidence supports it. Implementation must match the agreed design; deviations are surfaced, not
slipped in.

**17.6.** When a review comment applies elsewhere, fix every occurrence — in the file, the PR.
Code destined to be copied across repos gets extra design care before propagation.

**17.7.** Verify before merge: run the original failing cases, check the staging deploy, read the
infrastructure plan diff, confirm contracts with the owning team. Do not trust the diff alone.

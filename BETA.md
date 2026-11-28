# SimLab Core — Beta Program

> LIVE — the beta opened 2026-11-19. The seat count (12), the 14-day
> feedback window, and the exit thresholds in §7 were approved by the
> founder on 2026-11-19.

## 1. Why a beta, and why it is conditional

SimLab Core was previously offered for sale before any external user had run
it. That order was wrong. The production standard from here on:

1. Real users run the product on their own work.
2. Their feedback and results come back to us, in a usable form.
3. Only when the exit criteria in §7 are met does the product go on sale.

Beta access is therefore an exchange, not a giveaway: **the tool is free; the
feedback is the price.** This condition is stated up front, in the invitation,
before anyone downloads anything. There are no surprise obligations later.

## 2. What beta users get

- The SimLab Core kernel (current release): freeze a bundle, declare checks in
  advance, run them locally with zero model calls, receive a sealed manifest
  and a verdict capped at PASS_CANDIDATE_ONLY, re-verifiable by anyone holding
  both the sealed run directory and the manifest hash (kept outside it).
- A quick-start guide and example bundles, including one deliberately bad run
  that *passes* its declared checks — so users can see the known gap with
  their own eyes before trusting the seal.
- Harness supplements **as they land during the beta**, each labeled
  experimental until the exit criteria are met:
  - action-trace + post-run-state artifact templates, and the harness rule
    that makes them required bundle members for state-mutating runs;
  - a manifest-diff view for attempts ≥ 2 (what changed between two
    attempts' manifests);
  - the check-proposal workflow: candidate checks drafted from failed runs
    (model assistance allowed outside the kernel), approval by a named
    human bound to the exact check body approved, then merge into the
    declared set. (The kernel's separate `regression` command governs
    admission into the qualified regression corpus — not this list; the
    workflow does not invoke it.)
- A named feedback channel and a response to every valid feedback return.
- Release notes crediting contributors who consent to be named.

## 3. Who qualifies

- Builders and small teams whose AI agents produce work that lands somewhere
  that matters: repositories, records, deliverables, pipelines.
- People working on agent evaluation and verification tooling.
- Anyone willing to run the kernel on a real bundle of their own work — not a
  toy example — and report what happened.

Not a fit, stated honestly: anyone who needs arithmetic or statistical
validation (backtests, scoring, significance). The kernel does none of that,
and beta won't change it.

**Seats:** one cohort of 12 seats. Admission is rolling: a seat
freed by a completed cycle or by the no-feedback rule (§5) goes to the next
qualified applicant.

## 4. The feedback condition — exactly what is required

A beta user owes **one valid feedback return**:

- within **14 days** of receiving access — "receiving access" is a
  defined event: the timestamp at which the house sends the welcome pack
  (kernel + quick-start) to the user, recorded in the feedback register
  at send time. The 14 days run from that timestamp, and
- once more for each supplement release **the house delivers to them**.
  (An earlier draft said "each supplement release they install" —
  narrowed deliberately: the house cannot observe an install, and the
  kernel does not phone home, so a duty tied to installs would be
  unenforceable and unfair. Delivery by the house is recorded in the
  register; that is what starts the clock.)

### 4.1 How to return feedback — two routes

**Route A — public repository.** Open an issue in the project's public GitHub
repository using the [**Beta Feedback** form](/issues/new?template=feedback-return.yml)
(the template ships with the beta welcome pack and lives in the repo).

**Route B — structured file.** Complete the feedback file provided in the
welcome pack ([FEEDBACK.md](FEEDBACK.md), same fields as the form) and return
it to us directly. This route exists for users whose work cannot be discussed in
public. No proprietary content is required on either route — bundle *shape*,
not bundle contents.

### 4.2 What a valid return contains

A return counts as valid when it includes all five sections below **with
checkable content** — a section heading alone does not count. The minimum
for each of items 1–4 is stated so a second reviewer can apply the same
test to the same return and reach the same verdict:

1. **What you ran it on.** The kind of work (code change, document set, data
   pipeline output, …) and the bundle shape: file types, **artifact count
   and rough total size**, and whether the bundle included anything beyond
   final outputs.
2. **Which checks you declared.** **The count of checks per kind** (how
   many JSON equals / JSON includes / JSON array-find / text includes /
   hash equals), plus **the verdict string(s) you received** (e.g.
   `PASS_CANDIDATE_ONLY`), quoted, not paraphrased.
3. **What failed, confused, or misled.** Anything the seal passed that it
   shouldn't have, anything it rejected that it shouldn't have, and any point
   where the output was unclear — **or an explicit "no failure observed"**
   statement. "The seal misled me here" reports are the most valuable
   returns we can receive. Note: a "no failure observed" return is valid
   feedback, but it contributes nothing to exit criterion 2 in §7, which
   counts only newly discovered failure classes.
4. **One check you wished existed.** Or one failure class from your own agent
   runs that you believe a declared-check set should be able to cover —
   named concretely enough that a candidate check could be drafted from it.
5. **(Optional) Attempt evidence.** If you ran multiple attempts, the manifest
   hashes alone are enough — no files needed.

### 4.3 If no feedback comes back

Stated in the invitation, so it is no surprise: **if no valid return arrives
within the window, beta access ends.** The user is removed from the cohort,
receives no further supplements, updates, or support, and the seat passes to
the next applicant. The kernel copy already downloaded remains theirs to keep
for evaluation, with no update path. No argument, no chase emails — one
reminder at day 10, then the seat closes. **The day-10 reminder and the
register row for each seat are owned by the beta coordinator (the house
operator running the program)** — a named role, so the clock and the
reminder never depend on someone remembering.

## 5. Intake on our side — where returns go and what they feed

- **Landing.** Route A returns land as labeled issues/discussions
  (`beta-feedback`) in the public repository. Route B returns land in a
  feedback inbox on our side and are logged the same way, minus anything the
  user marked private.
- **Register.** Every return is entered into a feedback register: date, user,
  bundle shape, check kinds used, failure classes reported, checks requested,
  supplements installed. The register is the beta's evidence base — the exit
  review (§7) is run against it, not against impressions.
- **Triage (cadence: weekly).** Each reported item is sorted into
  exactly one bucket:
  - **Check candidate** → enters the check-proposal loop: a candidate check is
    drafted from the failed run (a model may assist with the draft, outside
    the kernel), a named person approves or rejects it — the approval bound
    to the exact check body — and only an approved, unedited candidate is
    merged into the declared set. (This is the mechanism that governs the
    declared list. The kernel's `regression` command governs the separate
    regression corpus and is not a step in this loop.) The reporter is told
    the outcome: admitted, or declined with the reason.
  - **Product defect or misleading behaviour** → product backlog, with the
    reporter's wording preserved verbatim in the entry.
  - **Documentation gap** → description/docs fix list; if a return shows the
    product description itself misled a user, that is treated as a defect,
    not a writing nit.
- **Response.** Every valid return gets a reply: what we logged, which bucket
  each item went to, and what happens next. Silence is not an acceptable
  response to someone who paid us in evidence.

## 6. Expert-review track

Separate from the open cohort, we invite a small number of practitioners from
the agent-evaluation community to review the product adversarially. The ask
is deliberately narrow: **run it on a bundle of your own, and tell us where
the seal misleads.** Experts join under the same feedback condition — one
valid return — and get the supplements first.

### 6.1 Invitation text (generic, for direct outreach)

> Subject: Invitation to break a deterministic evidence seal (SimLab Core beta)
>
> Hello [name],
>
> I built a small deterministic kernel that seals AI-agent output bundles:
> files frozen and hash-bound, checks declared in advance and executed by
> plain comparison, zero model calls in the judging, attempts kept in a
> hash-chained ledger, and a verdict that caps out at PASS_CANDIDATE_ONLY —
> "these declared checks passed on these exact frozen files," nothing more.
>
> I'm not writing to sell it to you. It was offered for sale once, before any
> external user had run it, and I've pulled it back: it goes to a free beta —
> which opened on 2026-11-19; you would be in the first cohort — until real
> users have tried to break it. Your work on [their specific work] is
> why I'm writing to you rather than posting generally.
>
> The ask is specific and small: run the kernel on one bundle from your own
> agent work, and tell us where the seal misleads. We already know one place
> it can: today the bundle carries outputs and declared summaries, and the
> kernel does not require an action trace or a post-run state snapshot — so a
> run that wrote to the wrong record can still pass if the outputs match.
> Experimental supplements that check for the *presence* of a trace and a
> post-run state snapshot are being prepared for this beta; they are
> presence checks with named bypasses (a producer who skips the gate, or
> fabricates a trace, is not stopped by them), not a closure of the gap.
> I'd rather hear where else it breaks from you than discover it after a
> launch.
>
> Beta is free, with one condition: one structured feedback return — what you
> ran, which checks you declared, where it failed or misled you — via the
> project's public repo template or a feedback file returned to us directly.
> If no return arrives within 14 days, the seat closes; that's the whole
> contract.
>
> If you're willing, I'll send the kernel, the quick-start, and an example of
> a bad run that passes its own checks. Either way, thank you for the work
> your critique is already doing — it changed what we're building first.
>
> [sender name]

### 6.2 Reply draft — for the DeepEval discussion thread where the critique arrived

> Thank you — this is the objection we most needed, and you're right that it
> is aimed at the check list, not the judge. Direct answers, no varnish:
>
> **Bundle contents.** Today the bundle carries what the caller freezes into
> it: the outputs, plus any declared summary artifacts the harness produces.
> The kernel will certify an action-trace artifact if one is frozen in — but
> it does not require one. So your wrong-record, double-call, and phantom-step
> cases do pass the seal today, whenever the final outputs match the declared
> checks. We won't pretend otherwise. Closing that is the first item in our
> beta: a harness-layer gate that refuses to freeze a state-mutating bundle
> lacking an action-trace artifact or a post-run state snapshot, so checks
> can bind to what the agent did, not only to what it produced. It is built
> in-house; no external user has run it yet, and it is not in the current
> release. Its limits are named in the beta materials: it binds only runs
> that pass through it, and it checks presence and consistency, not
> truthfulness.
>
> **Check drift.** Three mechanisms, plus a limit we state plainly. Checks are
> declared before the run and hash-bound into the request — editing the list
> after seeing the output means a new attempt, and the old attempt stays in
> the ledger. New checks enter the declared set through recorded human
> approval: a candidate is drafted from a failed run, a named person approves
> it, and the approval is bound to the exact check body — edit the body and
> it will not merge. (The kernel has a `regression` command, but it governs
> admission into the qualified regression corpus, not the declared check
> list; we won't borrow its authority for a mechanism it doesn't run.) And
> the list is meant to grow from observed failures, the way you describe:
> we're testing a proposal loop where a model drafts candidate checks from
> failed runs — outside the kernel, where model calls are allowed — and a
> person approves them in before the next run. The verdict path stays at
> zero model calls. The limit: the kernel only compares, so a failure class
> that cannot be expressed as equality or inclusion on a frozen artifact
> cannot become a check at all.
>
> **Attempt diffs.** Agreed. The chain proves linkage; it doesn't explain. A
> manifest-diff view — what changed between attempt N and attempt N−1 — is in
> the beta supplement set, not shipped today.
>
> One change your comment caused: we had this on sale. We're holding the paid
> release until the product survives real users. The beta is free, with one
> condition — you return what you find (what you ran, which checks, where the
> seal misled you), via the repo's feedback template or a structured feedback
> file. If you're willing, we'd value you as one of the reviewers: run it on
> a bundle of your own and try to make the seal lie to you. That is the test
> we actually need.

## 7. Beta exit criteria — when beta becomes a paid release

("Paid release", not "production release": the kernel's verdict ceiling is
PASS_CANDIDATE_ONLY and its contract carries `productionReady: false`; a
commercial launch changes neither word.)

All of the following, evidenced from the feedback register (thresholds
approved by the founder on 2026-11-19). Each predicate is written so a second person
auditing the register reaches the same pass/fail:

1. **Users.** At least **10 external beta users** completed at least one
   full feedback cycle: ran the kernel on a real bundle of their own and
   returned feedback that meets the §4.2 content minimums (counts, quoted
   verdict strings — not headings alone).
2. **Failure classes — new ones only.** At least **3 failure classes** were
   discovered from external runs that are **not** on the pre-registered
   known list below. A restatement or re-labeling of a known class does
   not count. Each counted class must carry a recorded disposition of
   exactly one kind: (a) covered by a newly admitted check — the check is
   named; (b) fixed — the change is named; or (c) written into the
   product's documented limits — the section is named. Known list,
   registered before the beta opens: wrong-record write · duplicate tool
   call · success reported for a step never run · outputs-only bundle
   admitted without trace/state.
3. **Trace/state supplement — must demonstrably catch.** At least **3 beta
   users** ran the bundle gate on state-mutating runs in their own
   environment, **and** for each of them the register records the result
   of the seeded test: the welcome pack ships a seed bundle whose agent
   wrote to the wrong record, and the gate must refuse or flag that
   bundle in the user's hands. A return saying the supplement does "not
   yet" catch it **fails this criterion** — usage alone is not a pass;
   the beta extends until the catch is demonstrated.
4. **Manifest diff — explanation verified, not just stated.** The
   manifest-diff view was used in at least **one external multi-attempt
   review**, the reviewer's stated explanation for the later attempt's
   result is recorded in the register, **and** the house verified that
   statement against the two manifests (the cited change exists and is
   of the kind claimed). A plausible-sounding statement nobody checked
   does not count.
5. **No open deception.** Definitions: a **"seal misled me" report** is a
   return showing the seal passed work that was wrong, or rejected work
   that was right, where the cause is the product's behavior or its
   description. A report is **unresolved** until the register records a
   disposition for it (fix, newly admitted check, or a documented-limit
   entry naming the case); bucketing it as a documentation gap does not
   resolve it unless the description is actually corrected and the entry
   says where. The **final feedback cycle** is the last full 14-day
   window before the readiness review. Criterion: zero unresolved
   "misled me" reports in the final cycle **and** zero unresolved older
   than it.
6. **Joined run on record.** A gate-frozen request admitted and judged by
   the kernel is in the evidence base — the harness→kernel path
   demonstrated end to end, not only in fixtures. (Satisfied in-house
   2026-11-19 on a packaged kernel copy; see TEST_RESULTS.md fix-pass
   addendum. Re-confirm against the certified tree under criterion 7.)
7. **Kernel parity.** The kernel that ships is byte-identical to the
   certified build — its code identity (runner/evaluator/util/membrane
   hashes) verified against the certified tree — or the shipped package
   is itself re-certified and its hashes published in the release notes.
   A paid release does not ship on an unverified copy.
8. **Readiness review.** A written readiness review is run against
   criteria 1–7 and **signed by the founder (Tân)** — a named signer,
   not "the team". Only on a signed pass are the price and the paid
   release prepared.

If the criteria are not met, the beta extends or the product is revised.
It does not launch because a date arrived, and it does not launch because
the register reached the numbers while the predicates underneath them
were soft.

---

## Appendix — Beta Feedback template (fields, for repo template and FEEDBACK.md)

```markdown
## What I ran it on
- Kind of work:
- Bundle shape (file types, artifact count and rough total size):
- Did the bundle include anything beyond final outputs? (trace / state / summaries)

## Checks I declared
- Check kinds and counts (JSON equals / JSON includes / JSON array-find / text includes / hash equals):
- Verdicts received (quoted, not paraphrased):

## What failed, confused, or misled
- (Include anything the seal passed that it shouldn't have, anything it rejected that it shouldn't have, any unclear output, or an explicit "no failure observed" statement.)

## One check I wished existed
- (Or: a failure class from my own agent runs that a declared-check set should cover, concrete enough that a candidate check could be drafted.)

## Optional
- Attempt manifest hashes, if I ran multiple attempts:
- May we credit you by name in release notes? (yes / no)
```

# SimLab Core

**A deterministic evidence check for work your AI produced.**

Your agent finished the task and reported success. SimLab Core checks the
files your agent handed over against checks you declared in advance —
mechanically, deterministically: the files are frozen and hash-bound, the
judging is plain comparison with no model involved, and anyone holding the
sealed run and the manifest hash can re-verify the result without trusting
the agent — or you.

- **Full product description:** https://zlinegroup.us/tantanpq/simlab-core/
- **Status: free beta, not on sale.** The beta opened 2026-11-19. The paid
  release is held until the product survives real users and meets the exit
  criteria in [BETA.md](BETA.md).
- **The one condition:** beta use is free; the feedback is the price. One
  valid feedback return within 14 days of receiving access, and one per
  supplement we deliver to you. Full terms in [BETA.md](BETA.md).

## Returning feedback

- **Route A — here.** Open the [**Beta Feedback** form](/issues/new?template=feedback-return.yml).
  What a valid return must contain is spelled out in the template and in
  [BETA.md §4.2](BETA.md#42-what-a-valid-return-contains).
- **Route B — privately.** Complete [FEEDBACK.md](FEEDBACK.md) and return
  it to us directly. This route exists for work that cannot be discussed
  in public. No proprietary content is required on either route — bundle
  *shape*, not bundle contents.

## Stated plainly

- The highest verdict the kernel issues is **PASS_CANDIDATE_ONLY**: the
  declared checks passed on these exact frozen files. Nothing more.
- The bundle carries what you freeze into it. The kernel will certify an
  action-trace artifact if one is frozen in, but it does not require one —
  that is the sharpest known gap in the current release, and closing it is
  the first job of the beta. The full, unvarnished account is on the
  product page.

## Problem and test coverage

Team 07 (张宇涵、史浩廷、雷博琛) combines three branches into eight distinct Ctrip test cases, preserving source history and evidence. Duplicate return-date and airport-link cases are counted once.

- [SMS-code replay](applications/ctrip/test/team-07/white-box-01.md): a fresh login attempt accepts an old code after logout without Send code.
- [Countdown reset](applications/ctrip/test/team-07/white-box-02.md): filtering the same unpaid order increases its remaining duration.
- [Stale fare / edited date](applications/ctrip/test/team-07/01-booking-date.md): an existing July-21 JD5162 card opens a July-22 booking.
- [Reversed return date](applications/ctrip/test/team-07/black-box-01.md): changing departure beyond the selected return yields -1 days without validation.
- [Past date in monthly fares](applications/ctrip/test/team-07/03-monthly-fares.md): July 18 is disabled at home but selectable in Monthly fares.
- [Newly paid order missing from vouchers](applications/ctrip/test/team-07/white-box-04-voucher-eligibility.md): an equivalent eligible seed is visible while the newly paid order is omitted.
- [Contact feedback region](applications/ctrip/test/team-07/white-box-03-contact-validation.md): invalid-phone feedback appears in the submit section instead of Contact information.
- [Airport link identity](applications/ctrip/test/team-07/black-box-02.md): Chongqing and Changchun route to Beijing. The expected city derives from link semantics; unspecified airport details are not asserted.

## Evidence and validation

- Eight cases independently reproduced 3/3 times: 24 assertion violations, 0 setup errors. The regression runner exits 1 on the provided faulty implementation.
- Expanded original baseline subset: 28 passed, 3 failed. Two voucher tests and one airport-bus test fail because the target omits the Record semantic identity their locators require. These original failures are documented, unchanged, and not counted as new tests.
- Expected behavior is derived from repository requirements and fixtures, not a live external reference run.
- Application source, requirements and baseline files are unchanged. Only `applications/ctrip/test/team-07/` is added/updated.

[Team overview and exact commands](applications/ctrip/test/team-07/README.md) · [Merged analysis and qualifications](applications/ctrip/test/team-07/ANALYSIS.md) · [Source/deduplication manifest](applications/ctrip/test/team-07/assets/integration-manifest.json)

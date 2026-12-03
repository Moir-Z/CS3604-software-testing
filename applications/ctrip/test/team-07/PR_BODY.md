## Failures exposed

This PR adds three Team 07 Ctrip test cases with reproduction steps, requirement references, baseline differences, screenshots, and a UI-only automation script:

- [WB-07-01: SMS code reused across login attempts](applications/ctrip/test/team-07/white-box-01.md): after SMS login, logout and reload, a new attempt authenticates with the previous code without sending a new code (REQ-1.4 / REQ-1.13 / REQ-1.8).
- [WB-07-02: payment countdown increases after filtering](applications/ctrip/test/team-07/white-box-02.md): switching the same order from All orders to Pending payment restarts its displayed duration from the cached value (REQ-4.2 / REQ-4.4).
- [BB-07-01: stale return date after departure changes](applications/ctrip/test/team-07/black-box-01.md): changing departure from July 21 to July 26 after choosing a July 25 return retains the reversed dates and shows -1 days without validation (REQ-2.3).

## Validation

- Tested implementation: `cfacdb1322043bbd3b34b90ac74ad65fef9595c7`.
- Each new case independently reproduced 3/3 times: 9 requirement violations, 0 setup errors. The regression runner correctly exits 1 on the faulty implementation.
- Relevant original baseline subset: 15/15 passed across REQ-1.4, REQ-1.8, REQ-1.13, REQ-2.3 and REQ-4.2.
- Expected behavior is derived from the repository requirements; static reference screenshots provide context, not a live external differential run.
- Only `applications/ctrip/test/team-07/` is added. Application source and baseline tests are unchanged.

[Team members, exact setup/run commands, and evidence index](applications/ctrip/test/team-07/README.md)

# Campus Fix example audit

## Scope and decision

Campus Fix is a classroom frontend exercise. Shared staff delivery is a possible release requirement beyond its original browser-demo scope. CF-LOCAL-01 supplied the local report trace. CF-AUDIT-01 supplied the staged keyboard and viewport checks.

**Recommendation** Rebuild a verified frontend baseline in a versioned workspace. Start with the request list and keyboard path. Exercise report data with a local training interface later in the course. Keep real staff delivery as a separate release requirement.

## Findings

| ID | Observation | Where and how to reproduce | Evidence in workshop download | Affected criterion and impact |
| --- | --- | --- | --- | --- |
| A01 | From Urgency, Tab reached the status filter and skipped Submit report. Shift+Tab returned to Urgency. | CF-AUDIT-01 · standalone app · report form. Start with Urgency visibly focused. | focus-urgency.jpg, focus-filter.jpg, observations.json | Sequential keyboard navigation to Submit. Blocks the tested route to a required control. |
| A02 | The marked report appeared in Local Storage, with no matching submission observed in the captured trace. It was missing in the clean context. | CF-LOCAL-01 · submit marker CF-TRACE-204. Check Network, Local Storage, and a clean context. | network.jpg, network-clean.jpg, network-all.jpg, network-storage.jpg, network-trace.json | Shared delivery remains unverified for a staff handoff. Local storage fits the classroom demo. |
| A03 | The status started outside the initial 360 CSS px view. Horizontal scrolling brought it back into view. | CF-AUDIT-01 · request list at 360 CSS px. Compare initial and scrolled states. | phone.jpg, phone-scrolled.jpg, observations.json | Read a status on a narrow screen. Material friction for that condition. |
| A04 | The Console logged a training-map fallback warning. The form remained visible after reload. | CF-AUDIT-01 · clear Console and reload once. | console.jpg, observations.json | Preserve for follow-up. The evidence establishes a repeatable warning and the visible fallback. |

## Passing and excluded checks

- Lighthouse recorded its Accessibility and Best Practices results on the standalone classroom app. The practice-editor.html report was excluded from application evidence.
- The known reference returned a matching report and status in the earlier classroom build. The unknown reference returned a separate no-match result. Keep both checks for the rebuild.

## Retest

1. At Urgency, press Tab and confirm visible focus reaches Submit report. Activate it with the keyboard and verify the resulting marked report.
2. At 360 CSS px, read the report status in the intended layout.
3. Trace a marked submission through the local training data interface. Record the observed destination and response. Test shared staff delivery separately before treating the app as ready for that use.

Screen-reader operation remains an open check. The keyboard finding covers the recorded sequential navigation path.

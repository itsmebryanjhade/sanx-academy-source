# Campus Fix audit worksheet

Use the version in the page header. The staged audit variant is CF-AUDIT-01. Use fictional inputs. Keep results from another build in separate rows.

## Evidence notes for Lesson 1.3

| Check | Do this | Save this |
| --- | --- | --- |
| Elements | Inspect Building and Submit report. Find the label association and read the button’s rendered attributes. | The actual control and selected DOM line. Say what you observed and what needs a keyboard test. |
| Console | Clear the Console and reload the standalone app. If testing Submit, perform one submission after recording the reload baseline. | Exact text, source, trigger and visible result. If nothing relevant appears, record the action and the checked result. |
| Lighthouse | On the app tab, run Desktop, Navigation, Accessibility and Best Practices. Match the audited URL with the intended page. | The report header and one named audit result. Mark a report from the wrong page as excluded. |
| FastPass or direct keyboard | Review Automated Checks, then use Tab Stops. Start with Urgency focused. Press Tab. Then press Shift+Tab from the next stop. | The starting control, next actual control, whether Submit was skipped, the return route and the app URL. Label a direct keyboard check as such. |
| Viewport follow-up | At 360 CSS px, check whether status is readable initially and after horizontal scrolling. | A capture and the width. Record both states. |

For every entry, keep an ID, build and exact URL, tool and settings, initial condition, action, actual result, expected result, attachment, and limit or next check.

## Audit for Lesson 1.4

| ID | Observed | Where and how to reproduce | Evidence IDs | Affected criterion | Impact |
| --- | --- | --- | --- | --- | --- |
| A01 | | | | | |
| A02 | | | | | |
| A03 | | | | | |

Drafting instruction for an AI assistant:

> Turn the supplied Campus Fix notes into the audit fields above. Use only the evidence in the notes. Preserve each build ID, test condition, and evidence ID. Separate actual from expected. Mark unsupported claims open. Keep the intended use beside each severity.

Open every attachment and match its version, action, and result to the row. Add the next check for claims that remain open.

**Decision** Pick patch or rebuild. Explain which observed issue drives the choice, which behaviors you will keep, and which three checks you will rerun.

**Review** Give a teammate three random rows. Can they locate the evidence for each one in under a minute and explain how to reproduce it?

## Tool references

- [Chrome DevTools Elements panel](https://developer.chrome.com/docs/devtools/elements)
- [Chrome DevTools Console reference](https://developer.chrome.com/docs/devtools/console/reference)
- [Chrome Lighthouse Accessibility scoring](https://developer.chrome.com/docs/lighthouse/accessibility/scoring)
- [Microsoft Accessibility Insights for Web FastPass](https://www.accessibilityinsights.io/docs/web/getstarted/fastpass/)

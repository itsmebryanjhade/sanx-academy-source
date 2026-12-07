# Campus Fix · Lessons 1.1 and 1.2

Use fictional data. The SanX workshop app is a staged practice build. Its local-storage and HTTP investigation results apply to the named build and action. Use your own observations if AI Studio produces a different build.

## 1.1 · Build brief

Build Campus Fix, a browser-based classroom demo for reporting routine campus facility issues. Use fictional campus data.

**Report.** A learner can enter a building, room, category, description and urgency, then submit a report. Show the resulting reference so it can be looked up. A newly accepted report starts at Received.

**List.** Show a list of requests with their reference, location, category and status. Use Received, In progress and Fixed. Include a status filter. Make a reset option for the filter visible.

**Lookup.** Accept a request reference and show the matching request and status. Show a clear not-found state for an unknown reference.

**Scope.** This is a frontend workshop build with fake data. Do not add staff identities, sign-in, accounts, AI triage, a database, external services or real report delivery. Keep any state within the browser. Make submit feedback describe what actually happened. Keep the design clear enough to inspect.

### Observation board

Build ID or URL __________________________

Report marker and return reference __________________________

| Seen working, with the action or screenshot | Unconfirmed, with the remaining question |
| --- | --- |
| | |
| | |
| | |

Use separate checks for submit, a new row, filter and reset, a matching reference, and an unknown reference. The staged scope-mismatch illustration adds sign-in, which is outside the brief. Keep findings from that fixture separate from the main app.

## 1.2 · Network finding

1. Open the app itself and note the URL. Open DevTools → Network. Turn on Keep log, which older versions call Preserve log. Start the trace before submitting.
2. Enter a unique synthetic description marker and submit once. Match the marker, not just the timing. If you find a matching request, record method, destination, status, and the relevant payload and response.
3. If Fetch/XHR has no match, check All and relevant traffic. Inspect Application → Local storage or Session storage for the app’s origin. Compare with the same app in a fresh isolated profile or a clean private session. Save the decisive evidence.
4. Record where you saw the data, how you checked, and one remaining limit.

| Field | Observation |
| --- | --- |
| App URL / build ID | |
| Marker / action | |
| Matching request and result | |
| Storage and clean-profile result | |
| Evidence screenshot or trace ID | |
| One-sentence finding and limit | |

**Worked observation for the local fixture.** The marked test report appeared in the original browser’s Local Storage under `sanx.campusFix.reports`. No matching submission was observed and the record was absent in a fresh browser context. The success banner alone does not establish staff delivery.

**Worked observation for the separate HTTP fixture.** The Chromium trace recorded a matching `POST /training/reports` with status `201` and response reference `CF-501`. This observed the training endpoint exchange. Later access by another person remained untested.

# Events and webhooks

Euryale sends an event when something happens, such as `order.placed`. Emails, webhooks and plugins react to them.

- **Without code:** add a webhook in the admin under **Extensions**. See [Plugins](plugins.md#without-go).
- **With Go:** add a subscriber. See [Reacting to an order](plugins.md#reacting-to-an-order).

## Subscribers

`c.Bus.Queue(id, subscriber, names...)` adds a subscriber that a worker runs, with 6 tries. `c.Bus.Subscribe` runs in this
process right after the workflow, once, and nothing is stored. Only events with a queued subscriber are stored: delivered
ones for 7 days and failed ones for 30.

## Look at events

`/admin/events/{summary,subscribers,queue,delivered,failed}` are Medusa's routes, with `failed/retry`, `failed/retry/preview`
and `failed/discard`. Secrets show as `[hidden]` everywhere, also under `/payload`. An event whose secret is older than 24
hours can't be retried.

## Workflow runs

`GET /admin/workflows-executions` lists what workflows did, by name, state and steps, for 7 days and at most 20,000 runs.
Input and output are left out, because they can be secret. Workflows run from start to finish inside one request, so the
routes to run, cancel, confirm or watch one answer 400.

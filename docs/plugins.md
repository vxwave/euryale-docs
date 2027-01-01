# Plugins

A plugin adds something for one client without changing Euryale. It can have its own tables, routes, background work and
admin pages. It is Go code in the client's repository, compiled into their server.

Start from [`euryale-starter`](https://github.com/vxwave/euryale-starter). Its `plugins/loyalty` uses nearly everything
on this page.

## A first plugin

This one lets shoppers ask for an email when a product is back in stock. Put it in `plugins/backinstock/plugin.go`:

```go
package backinstock

import (
	"embed"
	"net/http"

	"github.com/vxwave/Euryale/container"
	"github.com/vxwave/Euryale/framework/errs"
	framework "github.com/vxwave/Euryale/framework/http"
	"github.com/vxwave/Euryale/sdk"
)

//go:embed migrations/*.sql
var migrations embed.FS

func New() sdk.Plugin {
	return sdk.FuncPlugin("backinstock", func(app *sdk.App) error {
		app.AddMigration("client_backinstock", migrations)
		app.StoreRoute("POST /store/custom/back-in-stock", join)
		return nil
	})
}

type joinRequest struct {
	Email     string `json:"email"`
	VariantID string `json:"variant_id"`
}

func join(c *container.Container, w http.ResponseWriter, r *http.Request) error {
	body, err := framework.Body[joinRequest](w, r)
	if err != nil {
		return err
	}
	if !framework.IsEmail(body.Email) || body.VariantID == "" {
		return errs.New(errs.InvalidData, "Send an email and a variant_id")
	}
	_, err = c.DB.Exec(r.Context(),
		"INSERT INTO back_in_stock (email, variant_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", body.Email, body.VariantID)
	if err != nil {
		return err
	}
	return framework.JSON(w, http.StatusOK, map[string]bool{"success": true})
}
```

Its table goes in `plugins/backinstock/migrations/0001_init.sql`:

```sql
CREATE TABLE back_in_stock (
    email      text        NOT NULL,
    variant_id text        NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (email, variant_id)
);
```

Add it in `main.go`, and run `go run . db:migrate`:

```go
sdk.Run(ctx, os.Args[1:], loyalty.New(), backinstock.New())
```

Never change a migration that has run somewhere. Add `0002_....sql` instead.

## What a plugin can add

| Call | What it adds |
| :--- | :--- |
| `app.AddMigration(name, files)` | Tables. `db:migrate` runs them |
| `app.StoreRoute("GET /store/custom/...", fn)` | A route for the website. Needs the publishable key |
| `app.AdminRoute("GET /admin/custom/...", fn)` | A route for staff. Needs a login. Roles and the audit log apply |
| `app.PublicRoute("POST /...", handler)` | A route without any check. Check the caller yourself |
| `app.QueueSubscriber(id, fn, "order.placed")` | Work after an event, up to 6 tries. Use this one normally |
| `app.Subscribe("order.placed", fn)` | Work right after an event. Tried once, and lost in a crash |
| `app.ScheduleJob(name, time.Hour, fn)` | Work that repeats while the server runs |
| `app.AddPaymentProvider(p)` | A way to pay |
| `app.AddNotificationProvider(p)` | A way to send messages, such as SMS |
| `app.AddFulfillmentProvider(p)` | A company that sends parcels, and works out what that costs for each cart |
| `app.SetFileProvider(p)` | Another place for uploads |
| `app.AddAdminWidget(w)` | A box on a page of the admin |
| `app.AddAdminPage(p)` | A page in the admin's menu |
| `app.AddInit(fn)` | Something to do once, before the server starts |

## Reacting to an order

```go
app.QueueSubscriber("client_stock.order_placed", func(ctx context.Context, c *container.Container, e events.Event) error {
	id, _ := e.Data["id"].(string)
	order, err := c.Orders.RetrieveOrder(ctx, id)
	if err != nil {
		return err // tried again later
	}
	return tellWarehouse(ctx, order)
}, "order.placed")
```

The same event can arrive twice. Save which order ids you have handled, as the loyalty plugin does.

## Boxes and pages in the admin

They need no JavaScript. Point one at a route of yours, and the admin draws what it answers:

```go
app.AddAdminWidget(container.UIWidget{
	ID: "loyalty-card", Title: "Loyalty points", Plugin: "loyalty",
	Zone: "customer.details.after", DataURL: "/admin/custom/loyalty/{id}",
})
```

```json
{
  "summary": "Points this customer has saved.",
  "fields": [{ "label": "Points", "value": "150" }],
  "actions": [{ "label": "Give 100 points", "method": "POST", "url": "/admin/custom/loyalty/cus_123/award", "body": { "points": 100 } }]
}
```

- **Zones:** `dashboard.overview`, `order.details.after`, `product.details.after` and `customer.details.after`
- **Pages** answer with `title`, `description`, `columns` and `rows`, and open at `/app/custom/{slug}`
- For anything else, set `IframeURL` in place of `DataURL`
- **Logo:** set `Icon` on a page to show your logo in the menu, in place of the plug. Use a `data:image/` URI, such as an
  SVG built in with `go:embed`, an `https://` address, or a path on the server. The admin can't send its login with an
  image, so don't point it at an `/admin/` route

## Without Go

Other systems can listen in any language. Add a webhook in the admin under **Extensions**, for one event or for a group
such as `order.*`. Check the `X-Euryale-Signature` header before you trust a message. To connect a payment company this
way, see [Payments](payments.md#a-gateway-of-your-own).

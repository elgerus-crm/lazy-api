# lazy-api

A Node.js and TypeScript API whose screens are described by data. Today it has a generator that
turns `openapi.yaml` into TypeScript classes, an Express server that reads and saves an account through
a view, and an Angular page that draws that view. Users sign in with GitHub. Business rules are checked while
editing and when saving. Saved data goes to JSON files or to MongoDB.

<!-- toc -->
<!-- Generated from the headings; run `npm run docs:toc`. -->

## Table of contents

- [Set up the sign-in](#set-up-the-sign-in)
- [Try the example](#try-the-example)
- [Run it with Docker](#run-it-with-docker)
- [Generate the TypeScript model](#generate-the-typescript-model)
- [Architecture](#architecture)
  - [Business entities](#business-entities)
  - [Other data models](#other-data-models)
  - [Tables and rules](#tables-and-rules)
  - [Sign-in](#sign-in)
  - [System tables](#system-tables)
  - [Access to views and records](#access-to-views-and-records)
  - [Storage](#storage)
  - [Entities](#entities)
  - [Page layout](#page-layout)
  - [Menu](#menu)
  - [Events](#events)
  - [State of the web application](#state-of-the-web-application)
  - [API](#api)
- [Scripts](#scripts)
- [Import aliases](#import-aliases)
- [Formatting and commits](#formatting-and-commits)
- [Plan summaries](#plan-summaries)

<!-- /toc -->

## Set up the sign-in

The server starts only when these settings exist. You need them once per computer.

1. In the developer settings of GitHub, create an **OAuth App**. Use `http://localhost:3000` as the homepage
   and `http://localhost:3000/api/v1/auth/callback` as the callback address. It needs no permissions.
2. Copy `.env.example` to `.env`, and enter the client id and a new client secret of that app.
3. Create the value for `SESSION_SECRET` with `openssl rand -hex 32`.
4. Add yourself as the first administrator:

```bash
npm install
npm run user:add -- <github-username> administrator
```

Git ignores `.env` and the list of users in `data/user.json`. Never commit them.

## Try the example

```bash
npm run dev
```

This builds the application, starts the server and opens `http://localhost:3000`. Sign in; the list of accounts
opens. The menu on the left leads to all other pages; on a small screen, a button at the top opens it. Change it, save it and reload
the page. Saved accounts are in `data/account.json`, which Git ignores; delete that file to start again from
`examples/account.json`.

The application is built again after each change; reload the page to see it. To reload by itself, also run
`npm run dev:web` in a second terminal and use port 4200. Sign in on port 3000 first, because GitHub sends you
back there; the session is valid on both ports.

With `NODE_ENV=production`, the server offers only the API: neither the application nor `/docs`. Nginx serves the
application, as the next section shows.

## Run it with Docker

`docker-compose.yml` starts the application as in production: Nginx serves the web application and passes `/api` on to
the API, which keeps its records in MongoDB. You need Docker 25 or later with Compose, and the file `.env` from
[Set up the sign-in](#set-up-the-sign-in).

```bash
npm run dev:stop
npm run docker:build
npm run docker:up
npm run docker:seed
npm run docker:user -- <github-username> administrator
```

Then open `http://localhost:3000`. This is the same address as in development, so the sign-in needs no other OAuth App,
but only one of the two can run at a time.

- `docker:seed` fills the empty tables, also with the example records. Without these: `npm run docker:seed -- --metadata`.
- `docker:down` stops everything and keeps the records. `docker compose down --volumes` also deletes the records.
- After a change to the code, run `docker:build` and `docker:up` again. After a change to the tables in `examples/`, also
  run `npm run docker:seed -- --metadata`, which overwrites changes made in the application.
- `npm run docker:check` tests a running application from outside, for example that `/docs` is not available.
- Only this computer can reach the application, because it has no HTTPS yet. On a server, put a proxy with a certificate
  in front, and set `APP_URL` to the public address; cookies are then sent only through HTTPS. MongoDB has no
  password, but only the API can reach it.

## Generate the TypeScript model

Requires Node.js 24.15 or later, or 22.22.3 or later in version 22. With `nvm`, run `nvm install`.

```bash
npm install
npm run generate
```

This reads `openapi.yaml` and writes one file per schema to `src/generated`, plus an `index.ts`.
Each object schema becomes an interface and a class, for example `IAccount` and
`BusinessModelAccountEntity`. Both extend `BusinessModelItemEntityMetadata`. The interfaces add their
own typed fields; the classes keep values other than `id` and `name` in `attributes`. Schemas whose
name starts with `Ui` extend `UiEntity` instead. Each class sets its own `entityType`, such as
`ui_view_item`. Enums and combined schemas
(`allOf`, `oneOf`) become types. Do not edit these files: change `openapi.yaml` or `templates/` and run
the command again.

The generated interfaces leave out the fields they inherit. If a schema does not have those fields, or
defines them differently, the command prints a warning and continues.

An interface that extends a class also requires its methods, which JSON does not have. Use
`EntityData<IUiView>` for data that was received or stored, and `IUiView` for class instances.

The same command documents each object schema and its class in `docs/entities`, for example
`account.entity.md`, using `templates/entity.md`. Do not edit those files either.

## Architecture

> This describes the target. The [overview](docs/plans/ui-metadata/00-overview-and-audit.md) lists what
> is built. Phase numbers refer to the plans in the same folder.

Screens are described by data, not code. The server combines metadata tables with business data and
sends a view. The Angular application in `src/web` draws that view and sends changes back.

### Business entities

The example model covers customers, sales, service, products, purchasing, stock, finance and projects. The
[business model report](docs/business-model-report.md) shows all entities, their references and their pages. In
`openapi.yaml`, `x-area` puts an entity in the report, and `x-based-on` names its counterparts in other products.

To add an entity, describe it in `openapi.yaml` and run `npm run generate`. Then add its example rows, a business object
and views to `examples/`. It needs no endpoint of its own.

### Other data models

The folder `models` holds data models that stay separate from the one of the application, each with an `openapi.yaml`
and an `examples` folder. The first is Siebel; its [report](docs/siebel/data-model-report.md) shows the tables. A model
has its own addresses, `/api/v1/model/siebel/view/...` and `/model/siebel/view/...`, and its own entry in the menu. It
cannot reach records of the application, and saved rows go to `data/siebel/`.

To add a model, list it in `src/ioc.ts` and `scripts/models.ts`.

### Tables and rules

Tables hold configuration: which fields a view shows, which control each one uses, where it is placed,
how entities are linked, and which rule runs on which event. The rules themselves are tested functions
in `src/rules`.

The tables are JSON files in `examples/`, named after their entity type, such as `view_item.json`.
`MetadataService` combines them. Rows do not need `entityType` and `attributes`, because both are added
when a row is read.

When the server starts, it checks that the tables refer only to entities, fields, views and rules that
exist. If not, it lists every wrong row and stops.

To add a rule:

1. Write a function that receives an entity and returns messages, for example in
   `src/rules/account.rules.ts`. Rules must not use server code, so that the browser can run them later.
2. For the first rule of an entity, register the entity in `src/rules/rules.ts`.
3. Add rows to `examples/entity_event.json`. With a `targetField`, the rule runs only if that field
   changed. A rule that compares two fields therefore needs a row for each. With `uiEvents`, such as `blur`,
   the page also runs the rule while someone edits.

Rules with the event `validate` or `save` run before an entity is written. A broken rule stops the save.

These rules exist:

| Records                                             | Rule                                                                    |
| --------------------------------------------------- | ----------------------------------------------------------------------- |
| Account                                             | Only an active account can have credit                                  |
| Quote, contract, project, price list                | The end is not before the start                                         |
| Sales order, purchase order, invoice                | The delivery or due date is not before the order or invoice date        |
| Lines of opportunities, quotes, orders, invoices and contracts | The quantity is above 0                                      |
| Lead                                                | A converted lead needs its account                                      |
| Stock movement                                      | The quantity is not 0, and both warehouses differ                       |

Limits of a single field, such as a discount from 0 to 100, belong in `openapi.yaml` and need no rule.

To add a screen, add only table rows:

1. `business_model_object.json`: which entity the screen shows, unless a row exists.
2. `view.json`: the view. With the `viewType` `list` it starts with a list of records; with `main` it shows one.
3. `view_template_slot.json`: the places on the page. See "Page layout" below.
4. `view_item.json`: the parts of the view. The `itemType` is `form` or `list`. For linked records, see "Entities" below.
   With `openView`, a click on a row of a list opens another view, as for accounts.
5. `view_item_control.json`: the fields of each part. A list shows them as columns.

A field with the control `select` needs either fixed values (`enum`) or `x-references` in `openapi.yaml`. The server
sends up to 200 choices. Fields that refer to a system table have choices only in views of system tables, because
other users must not see the names of users and roles.

### Sign-in

Every path below `/api` needs a signed-in user, apart from the sign-in itself. `createApp` checks this in
front of all endpoints, so a new endpoint is protected without further work. The user is in
`response.locals.user`.

- Only people in the user table can sign in; with JSON files, this is `data/user.json`. `npm run user:add -- <github-username>` adds someone or changes
  only their role; the role is `user` unless you add `administrator`. Do not run it while an administrator
  is changing users in the application, because one of the changes could be lost.
- To block someone, delete them on the page "Users". This works immediately.
- A session ends after 8 hours. Changing `SESSION_SECRET` ends all sessions.
- Users are recognised by their GitHub number, so a changed username does not matter.

### System tables

Tables with settings are marked with `x-system: true` in `openapi.yaml`: users, roles, organizations,
positions, responsibilities, and all metadata tables. Only administrators can read and change them, through
`/api/v1/system/view`. The normal views never show them. Mark new tables of this kind in the same way.

Administrators manage them on pages with a list and a form, at `/system/view/<viewId>`:

| View                                                                                                 | Fields                                                |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `system-user-view`                                                                                   | Name, role, organization, position and responsibility |
| `system-role-view`, `system-organization-view`, `system-position-view`, `system-responsibility-view` | Name and description                                  |

- When the server starts, it creates the roles `user` and `administrator`, and a default organization, position
  and responsibility, unless they exist. Every new user belongs to them. You can rename them.
- Only the role with the id `administrator` opens the system tables. Positions are stored, but have no effect yet.
- A field marked with `x-references` must contain the id of a row in the named table.
- Nobody can change their own role.
- New users are added only with `npm run user:add`, because their id is the number of their GitHub account. This
  page therefore has no "New" button.

#### Metadata pages

Under "Metadata" in the menu, administrators edit the tables that describe the screens of the application: business
objects, views, template slots, view items, controls and the rules of fields.

- Only the button "Save metadata" saves a row; the enter key does not. A change works with the next request.
- The button calls `MetadataSaveService`, and no other endpoint accepts these rows. For now, it refuses rows that refer to
  something unknown, and saves the others. A later plan adds a full validation and the generation of the code there.
- Values that contain other values, such as the links of a business object, are JSON text. Lists show their name.
- The id is chosen when the row is created, because other rows refer to it. It cannot be changed.
- A row that others need cannot be deleted. To build a new screen, start with the business object and end with the controls.
- The changes are in the storage and not in Git. To go back to the files in `examples/`, delete the files of these
  tables in `data/`, or run `npm run db:seed -- --metadata` with MongoDB.
- The metadata of additional data models, such as Siebel, has no pages.

### Access to views and records

Administrators manage this on the system pages. A change works with the next request.

- **Views:** the responsibility of a user decides which views the user can open. "Opens all views" on the
  responsibility gives all of them; otherwise "View access" (`responsibility_view`) lists them. A list and the page of
  its records are two views, so a user normally needs both.
- **Records:** every business record belongs to an organization (`ownerOrganizationId`). Users reach the records of
  their own organization and of all organizations below it (`parentOrganizationId`). A new record belongs to the
  organization of the user who creates it.
- Views and records that a user cannot reach answer with 404, as if they did not exist. A field that refers to such a
  record shows "Not available".
- Administrators follow the same rules for business records. The default responsibility opens all views, and the
  default organization owns the example records.

`loadUserAccess` reads the rights, and `GenericDataSourceService.withAccess` applies them to every request for business
records. Without `withAccess`, such a request fails, so a new endpoint cannot forget them.

### Storage

`GenericDataSourceService` in `src/services/data` reads and writes every entity. It checks the data
against `openapi.yaml`, which the server therefore needs when it runs.

- Rows come from `data/<entity type>.json` or, until the first save, from `examples/<entity type>.json`.
  After that, changes to the example file have no effect until you delete the file in `data/`.
- `update` takes only the changed fields, so simultaneous changes of different fields are all kept. If
  two users change the same field, the last save wins. With JSON files, this works within one server
  process; with MongoDB, also with several.
- `delete` keeps the row and hides it. `create` can use its id again.
- `find` accepts the filters and the order described for `/records` in `openapi.yaml`. `=contains=` on a field that
  refers to another table searches the names of its records.
- `DATA_SOURCE` in `.env` selects the storage: `json`, which is the default, or `mongodb`. `DataStorage` creates the
  adapter. For another database, write an `IDataSourceAdapter`, and run the tests in
  `src/services/data/testing/data-source.contract.ts` against it.

To use MongoDB, set `DATA_SOURCE=mongodb` and `MONGODB_URL` in `.env`. Without a MongoDB of your own, run
`npm run db:start` in a second terminal: it starts the copy that the tests use, and keeps the records in
`data/mongodb`. Then fill the database once:

| Command                         | What it does                                                                        |
| ------------------------------- | ----------------------------------------------------------------------------------- |
| `npm run build:all`                                     | Build the server and the web application                                                       |
| `npm run docker:build`                                  | Build the images; see [Run it with Docker](#run-it-with-docker)                                 |
| `npm run docker:up`, `docker:down`, `docker:logs`       | Start and stop Nginx, the API and MongoDB, or follow their messages                            |
| `npm run docker:seed`, `docker:user`                    | Like `db:seed` and `user:add`, but for the application in Docker                               |
| `npm run docker:check`                                  | Test a running application from outside                                                         |
| `npm run db:seed`               | Copies the example rows into every empty table. Tables with rows stay as they are   |
| `npm run db:seed -- --metadata` | Replaces the tables that describe the screens with the files in Git, and only these |

- The second command overwrites changes made in the application, so it asks first; `--yes` answers for you. Use it after
  changing the tables in `examples/`, because MongoDB does not read these files.
- Each table is a collection, and each additional data model has a database of its own, such as `lazy_api_siebel`.
- Users are not copied. Add yourself with `npm run user:add` again.
- The server tests start a MongoDB of their own. The first run downloads it, about 90 MB, to
  `~/.cache/mongodb-binaries`.

### Entities

| Class                                                        | Written   | State  | Purpose                                                                                            |
| ------------------------------------------------------------ | --------- | ------ | -------------------------------------------------------------------------------------------------- |
| `BaseEntity`                                                 | By hand   | Exists | Interface with only `id` and `name`                                                                |
| `EntityEntityMetadata`                                       | By hand   | Exists | Root class: adds `attributes`                                                                      |
| `BusinessModelItemEntityMetadata`                            | By hand   | Exists | Adds `entityType`; base of business entities such as `Account`                                     |
| `UiEntity`                                                   | By hand   | Exists | Adds UI events and UI logic; base of every `Ui...` entity                                          |
| `Account`, `UiView`, `UiViewItem`...                         | Generated | Exists | One per object schema in `openapi.yaml`, each with its own `entityType`                            |
| `View`, `ViewItem`, `ViewItemControl`, `ViewTemplateSlot`    | Generated | Exists | Rows of the view tables                                                                            |
| `User`, `Role`, `Organization`, `Position`, `Responsibility` | Generated | Exists | Rows of the system tables                                                                          |
| `EntityEvent`                                                | Generated | Exists | Row of the event table: which rule runs when                                                       |
| `BusinessModelObject`                                        | Generated | Exists | Groups a main item with its linked items                                                           |
| `EntityMetadata`                                             | By hand   | Exists | All metadata tables; response of `/api/v1/metadata`; described in `openapi.yaml` but not generated |

Generated entities are listed by schema name: `Account` becomes the class `BusinessModelAccountEntity`
and the interface `IAccount`.

A link in a `BusinessModelObject` names the fields that join two entities, never record ids.
Many-to-many links also name an intermediate entity, such as `AccountAddress`. `EntityLinkService` loads
the linked entities. A view contains them if one of its items names the link in `objectItem`. The page shows them
as a list below the record, with 50 rows on each page, and they cannot be edited there. With `openView`, a click on a
row opens the linked record in that view, as for the contacts of an account.

"Add" opens an empty record of that view, with the parent filled in. It appears if the form of that view has the field
for the parent. Many-to-many links have "Link" and "Unlink" instead: these change only the row in the intermediate
entity, and both records stay.

Generated documentation for all entities is listed in the
[business model report](docs/business-model-report.md) and in the [entities folder](docs/entities/):

- **Business entities:**
  [Account](docs/entities/account.entity.md),
  [AccountAddress](docs/entities/account-address.entity.md),
  [Activity](docs/entities/activity.entity.md),
  [Address](docs/entities/address.entity.md),
  [Asset](docs/entities/asset.entity.md),
  [Campaign](docs/entities/campaign.entity.md),
  [Contact](docs/entities/contact.entity.md),
  [Contract](docs/entities/contract.entity.md),
  [ContractLine](docs/entities/contract-line.entity.md),
  [Employee](docs/entities/employee.entity.md),
  [Entitlement](docs/entities/entitlement.entity.md),
  [Invoice](docs/entities/invoice.entity.md),
  [InvoiceLine](docs/entities/invoice-line.entity.md),
  [Lead](docs/entities/lead.entity.md),
  [Opportunity](docs/entities/opportunity.entity.md),
  [OpportunityLine](docs/entities/opportunity-line.entity.md),
  [Payment](docs/entities/payment.entity.md),
  [PriceList](docs/entities/price-list.entity.md),
  [PriceListItem](docs/entities/price-list-item.entity.md),
  [Product](docs/entities/product.entity.md),
  [ProductCategory](docs/entities/product-category.entity.md),
  [Project](docs/entities/project.entity.md),
  [ProjectTask](docs/entities/project-task.entity.md),
  [PurchaseOrder](docs/entities/purchase-order.entity.md),
  [PurchaseOrderLine](docs/entities/purchase-order-line.entity.md),
  [Quote](docs/entities/quote.entity.md),
  [QuoteLine](docs/entities/quote-line.entity.md),
  [SalesOrder](docs/entities/sales-order.entity.md),
  [SalesOrderLine](docs/entities/sales-order-line.entity.md),
  [Shipment](docs/entities/shipment.entity.md),
  [StockLevel](docs/entities/stock-level.entity.md),
  [StockMovement](docs/entities/stock-movement.entity.md),
  [SupportCase](docs/entities/support-case.entity.md),
  [Warehouse](docs/entities/warehouse.entity.md)
- **Metadata and configuration:**
  [BusinessModelObject](docs/entities/business-model-object.entity.md),
  [BusinessModelObjectItem](docs/entities/business-model-object-item.entity.md),
  [BusinessModelObjectLink](docs/entities/business-model-object-link.entity.md),
  [EntityEvent](docs/entities/entity-event.entity.md),
  [View](docs/entities/view.entity.md),
  [ViewItem](docs/entities/view-item.entity.md),
  [ViewItemControl](docs/entities/view-item-control.entity.md),
  [ViewTemplateSlot](docs/entities/view-template-slot.entity.md)
- **System tables:**
  [Organization](docs/entities/organization.entity.md),
  [Position](docs/entities/position.entity.md),
  [Responsibility](docs/entities/responsibility.entity.md),
  [Role](docs/entities/role.entity.md),
  [User](docs/entities/user.entity.md)
- **UI entities:**
  [UiMenuItem](docs/entities/ui-menu-item.entity.md),
  [UiView](docs/entities/ui-view.entity.md),
  [UiViewEntity](docs/entities/ui-view-entity.entity.md),
  [UiViewEntityAttributeChoices](docs/entities/ui-view-entity-attribute-choices.entity.md),
  [UiViewEntityAttributes](docs/entities/ui-view-entity-attributes.entity.md),
  [UiViewEntityBusinessLogic](docs/entities/ui-view-entity-business-logic.entity.md),
  [UiViewEntityItem](docs/entities/ui-view-entity-item.entity.md),
  [UiViewItem](docs/entities/ui-view-item.entity.md),
  [UiViewItemControl](docs/entities/ui-view-item-control.entity.md),
  [UiViewSlot](docs/entities/ui-view-slot.entity.md)

### Page layout

A view has a header, a central area and, for messages, a footer. The header shows the path from the menu, the name of
the record, and the buttons. The central area has numbered slots, and each view
item is placed in the slot with its number. A row has 12 columns; on small screens, the slots are below each other. An
item without a matching slot is shown at the end, with a warning in the console of the browser.

| Address                         | Shows                                                  |
| ------------------------------- | ------------------------------------------------------ |
| `/view/contact-list-view`       | A list. `?record=<id>` opens a record below it         |
| `/view/contact-main-view/<id>`  | One record, with buttons for the previous and next one |
| `/view/contact-main-view`       | The first record                                       |
| `/system/view/system-role-view` | A list of a system table; administrators only          |

`new` instead of an id creates a record. The "New" button appears only if the forms of the view have every field
that a new record needs; the server reports this in `canCreate`. The page asks before unsaved changes are lost. The
buttons for the previous and next record follow the search and the order of the list from which the user came.

A select field shows the first 50 choices, sorted by name. If there are more (`hasMoreChoices`), the user searches them
by typing, and the server answers.

The server searches, filters and sorts a list, so this covers all records and not only the shown page. The search field
looks in every column with text, and in number columns if the text is a number. "Filters" opens a field for each column;
number columns also accept `>`, `>=`, `<` and `<=`. A click on a column title sorts. Columns that refer to another
record cannot be sorted. The application remembers all this for each list until the page is loaded again.

The "Delete" button asks first, and then returns to the list. The server only marks the row with `deletedAt`: no page
shows it any more, but fields that refer to it show its name with "(deleted)". The button is missing where `canDelete` is
false: for your own account, for the default rows, and for roles, organizations, positions and responsibilities that a
record still needs. There is no page to restore a record; to do so, remove `deletedAt` from the row.

A list always has one selected row: at first the first one, then the one that the user clicks. The name in the first
column opens the record. If the list has no `openView`, the form is on the same page and shows the selected record. The
arrow keys move between the rows, and Enter selects one.

The layout is compact. The "Compact layout" switch in the user menu changes to a roomier one, and the browser remembers
the choice. Both layouts are sets of CSS variables in `src/web/styles.css`; components use the variables for their
spacing. On touch screens, rows and fields stay large enough for a finger.

The components in `src/web/app/ui` draw all this. They only receive data and report events; a lint rule prevents them
from using the store or HTTP. `ViewPage` connects them to the store.

### Menu

The menu shows every view with data, in the order of `view.json`. Use `"isInMenu": false` for a view that people open
from a list, and `"menuGroup"` for the title under which the menu lists it. Only administrators receive the views of system tables. `/` opens the first view of the menu.

### Events

Controls emit UI events such as `focus` or `change`. A table translates them into business events:
`validate`, `change`, `submit` and `save`. `UiEventTranslationService` does this on the server.

The view lists the rules of each field in `businessLogic`. The page sends a UI event to the server only if one of
them needs it, together with the unsaved values. It shows the messages below the fields that the user has
already left. If the server cannot be reached, it shows nothing, because saving checks everything again.

### State of the web application

The open view, the signed-in user, the menu and the layout are in one NgRx store, which `src/web/app/app.state.ts` sets
up. Components use only facades such as `UiViewFacade` and `SessionFacade`, never the store itself. Effects send the requests. The store holds
plain data: during development, NgRx reports class instances and direct changes as errors. For each list, it holds the id
of the selected record (`selections`); selectors calculate `isSelected` for each row from it.

### API

| Path                                      | State  | Purpose                                                         |
| ----------------------------------------- | ------ | --------------------------------------------------------------- |
| `/api/v1/auth`                            | Exists | Sign in with GitHub, sign out, and the current user             |
| `/api/v1/menu`                            | Exists | Views that the signed-in user may open                          |
| `/api/v1/metadata`                        | Exists | Metadata tables; administrators only                            |
| `/api/v1/metadata/{viewId}/...`           | Exists | What "Save metadata" does: create or save one row               |
| `/api/v1/view/{viewId}`                   | Exists | Empty record with defaults and choices; `POST` creates a record |
| `/api/v1/view/{viewId}/records`           | Exists | List of records, with filter, order and paging                  |
| `/api/v1/view/{viewId}/{entityId}`        | Exists | Read, change and delete one record                              |
| `/api/v1/view/{viewId}/choices/{field}`   | Exists | Search the choices of a select field                            |
| `/api/v1/view/{viewId}/{entityId}/events` | Exists | Run the rules of a UI event without saving                      |
| `.../{viewId}/{entityId}/neighbours`      | Exists | Ids of the previous and next record in a list                   |
| `.../{viewId}/{entityId}/linked/{item}`   | Exists | Pages of linked records; link and unlink                        |
| `/api/v1/model/{modelId}/view/...`        | Exists | The same for another data model, such as `siebel`               |
| `/api/v1/system/view/...`                 | Exists | The same for system tables; administrators only                 |

## Scripts

| Command                                                 | Purpose                                                                                         |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `npm run dev`                                           | Build the application, start the server and open port 3000; the API documentation is at `/docs` |
| `npm run dev:stop`                                      | Stop this repository's local Angular and server development processes                           |
| `npm run dev:web`                                       | Also show the application on port 4200, where it reloads after each change; needs `npm run dev` |
| `npm run db:start`                                      | Start a MongoDB for development; see [Storage](#storage)                                        |
| `npm run db:seed`                                       | Fill the empty tables of MongoDB; see [Storage](#storage)                                       |
| `npm run user:add -- <github-username> [administrator]` | Let someone sign in, or change their role                                                       |
| `npm run prepare:web-app`                               | Add Account/Contact data, two default views and examples, then regenerate the model             |
| `npm start`                                             | Run the compiled server; run `npm run build` first                                              |
| `npm run generate`                                      | Validate `openapi.yaml`, generate the model and its documentation, and type-check it            |
| `npm run report:business-model`                         | Write the report on the business entities to `docs/business-model-report.md`                    |
| `npm run report:siebel`                                 | Write the report on the Siebel tables to `docs/siebel/data-model-report.md`                     |
| `npm run lint:api`                                      | Validate `openapi.yaml`; the rules are in `redocly.yaml`                                        |
| `npm run check`                                         | Format check, lint, type check and tests                                                        |
| `npm test`                                              | Jest tests of the server and scripts (`test:watch`, `test:coverage`)                            |
| `npm run test:web`                                      | Jest tests of the web application                                                               |
| `npm run test:e2e`                                      | Builds the web application and tests it in a real browser; needs `npx playwright install chromium` once |
| `npm run lint`                                          | Report lint problems without changing files                                                     |
| `npm run lint:fix` / `npm run format`                   | Fix lint and formatting problems                                                                |
| `npm run build`                                         | Compile the server to `dist`                                                                    |
| `npm run build:web`                                     | Build the web application in `dist-web`                                                         |
| `npm run docs:html`                                     | Build the API documentation in `docs/api.html`                                                  |
| `npm run docs:toc`                                      | Update the table of contents of this README; each commit of it does this too                    |
| `npm run docs:repository`                               | Copy the Markdown files of the repository to `docs/repository/`                                 |
| `npm run build:api`                                     | Generate, document and build                                                                    |

In development, `/docs` opens this README. It is a copy: `npm run docs:repository` copies the Markdown files of the
repository to `docs/repository/`, and `npm run dev` does that at its start. Git ignores the copies, so change only the
originals.
`/docs/swagger` opens Swagger UI. A folder, such as `/docs/repository/`, shows a list of its files. The other files in `docs` have the same path in the browser, for example
`/docs/entities/contact.entity.md` and `/docs/business-model-report.md`.

## Import aliases

Use an alias to import from another folder in `src`, and `./` for files in the same folder. Include the
file extension:

```ts
import { UiLabelsService } from '@api/service/ui.label.service.ts';
```

| Alias                             | Folder                |
| --------------------------------- | --------------------- |
| `@api/model/metadata/`            | `src/model/metadata/` |
| `@api/service/`                   | `src/services/`       |
| `@api/model/entity/`              | `src/generated/`      |
| `@api/routes/`                    | `src/routes/`         |
| `@api/rules/`                     | `src/rules/`          |
| `@api/auth/`                      | `src/auth/`           |

The web application can use only the first and third of these, to import types. They are defined again in
`src/web/tsconfig.json` and `jest.web.config.js`. It must not import server code.

To add one, define it in `tsconfig.json` (two entries, like the existing ones) and in
`jest.config.js`. `npm run build` replaces the aliases with relative paths in `dist`. Files in
`scripts/` cannot use them, because Node.js runs those files directly.

## Formatting and commits

VS Code formats TypeScript, JavaScript, JSON and YAML files with Prettier when you save them. Install
the extensions it recommends for this workspace.

`npm install` also sets up a Git pre-commit hook. It fixes lint and formatting problems in the staged
files and adds the fixes to the commit. If a lint problem cannot be fixed automatically, the commit is
rejected. The hook does not run the type check or the tests: use `npm run check` for those.

## Plan summaries

Each approved Claude plan is summarised in `docs/plans`, using `docs/plans/TEMPLATE.md`. The hook
that requests it is in `.claude/settings.json`.

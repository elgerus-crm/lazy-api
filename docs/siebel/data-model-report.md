# Siebel data model report

This report is generated from `models/siebel/openapi.yaml`. Do not edit it; run `npm run report:siebel`.

## Resume

This is a model of its own, with **48 tables** in 7 areas and 126 references. It does not share
records with the model of the application, which the
[business model report](../business-model-report.md) describes.

- **Parties:** accounts, contacts, positions, business units and households are all parties. Their tables extend
  `S_PARTY`, and `PAR_ROW_ID` leads to the row there.
- **Selling:** a source brings a lead, which becomes an opportunity with revenues. A quote and an order follow.
- **Orders:** sales, service and purchase orders and returns are in one table. `S_ORDER_TYPE` tells them apart.
- **Service:** an asset is a product at a customer. An agreement gives entitlements, and a service request uses them.
- **Inventory:** only transactions change the quantity of a product at a location.
- **Positions:** opportunities and accounts belong to a position, not to a person.

## How sure the names are

Oracle's Data Model Reference names the tables and their relationships, but does not list all columns. **293 of 418
columns** do not appear in the pages that were checked. They are marked with (?) and come from general knowledge of
Siebel. Compare them with the "Tables Report" of a Siebel system before you use them for an integration. Lists of values,
such as states and priorities, are examples too, because each company sets its own.

In the diagrams, `||` marks a required reference and `|o` an optional one.

## Parties

| Table | Class | Purpose | In the model of the application |
| --- | --- | --- | --- |
| `S_PARTY` | [SiebelParty](entities/siebel-party.entity.md) | Base of all people and groups; other party tables extend it | - |
| `S_ORG_EXT` | [SiebelOrgExt](entities/siebel-org-ext.entity.md) | Accounts, divisions and organizations: every group that can be sold to, or that belongs to the own company | Account |
| `S_CONTACT` | [SiebelContact](entities/siebel-contact.entity.md) | People: contacts at accounts, and also employees | Contact, Employee |
| `S_EMP_PER` | [SiebelEmpPer](entities/siebel-emp-per.entity.md) | Values of a person that only employees have | Employee |
| `S_USER` | [SiebelUser](entities/siebel-user.entity.md) | Login of a person in Siebel. Example data only; it does not give access to this application | - |
| `S_POSTN` | [SiebelPostn](entities/siebel-postn.entity.md) | Job in a division. Records belong to positions, so they stay when an employee leaves | - |
| `S_BU` | [SiebelBu](entities/siebel-bu.entity.md) | Organization whose people see only their own data | - |
| `S_ORG_GROUP` | [SiebelOrgGroup](entities/siebel-org-group.entity.md) | People who live together or buy together | - |
| `S_PARTY_PER` | [SiebelPartyPer](entities/siebel-party-per.entity.md) | Joins parties and their people where access rights matter, such as an account and its contacts | - |
| `S_PARTY_REL` | [SiebelPartyRel](entities/siebel-party-rel.entity.md) | Any other relationship between two parties | - |
| `S_ADDR_PER` | [SiebelAddrPer](entities/siebel-addr-per.entity.md) | Addresses of people and, in the industry applications, of accounts | Address |

```mermaid
erDiagram
    S_PARTY |o--o{ S_PARTY : PAR_PARTY_ID
    S_PARTY ||--o{ S_ORG_EXT : PAR_ROW_ID
    S_ORG_EXT |o--o{ S_ORG_EXT : PAR_OU_ID
    S_CONTACT |o--o{ S_ORG_EXT : PR_CON_ID
    S_POSTN |o--o{ S_ORG_EXT : PR_POSTN_ID
    S_ADDR_PER |o--o{ S_ORG_EXT : PR_ADDR_ID
    S_BU |o--o{ S_ORG_EXT : BU_ID
    S_PARTY ||--o{ S_CONTACT : PAR_ROW_ID
    S_ORG_EXT |o--o{ S_CONTACT : PR_DEPT_OU_ID
    S_POSTN |o--o{ S_CONTACT : PR_HELD_POSTN_ID
    S_PARTY ||--o{ S_EMP_PER : PAR_ROW_ID
    S_PARTY ||--o{ S_USER : PAR_ROW_ID
    S_PARTY ||--o{ S_POSTN : PAR_ROW_ID
    S_POSTN |o--o{ S_POSTN : PAR_POSTN_ID
    S_ORG_EXT |o--o{ S_POSTN : OU_ID
    S_CONTACT |o--o{ S_POSTN : PR_EMP_ID
    S_BU |o--o{ S_POSTN : BU_ID
    S_PARTY ||--o{ S_BU : PAR_ROW_ID
    S_PARTY ||--o{ S_ORG_GROUP : PAR_ROW_ID
    S_CONTACT |o--o{ S_ORG_GROUP : PR_CON_ID
    S_PARTY ||--o{ S_PARTY_PER : PARTY_ID
    S_PARTY ||--o{ S_PARTY_PER : PERSON_ID
    S_PARTY ||--o{ S_PARTY_REL : PARTY_ID
    S_PARTY ||--o{ S_PARTY_REL : REL_PARTY_ID
    S_PARTY |o--o{ S_ADDR_PER : PER_ID
```

<details>
<summary>Columns of S_PARTY</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `PARTY_TYPE_CD` | `partyType` | - | Kind of party |
| `PARTY_UID` | `partyUid` | - | Unique number of the party |
| `PAR_PARTY_ID` (?) | `parentPartyId` | `S_PARTY` | Party to which this one belongs |
| `ROOT_PARTY_FLG` (?) | `isRootParty` | - | Whether it is the top of a hierarchy |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_ORG_EXT</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` | `name` | - | Name that people see |
| `PAR_ROW_ID` | `parRowId` | `S_PARTY` | Party that this row extends |
| `LOC` | `location` | - | Site, which tells accounts with the same name apart |
| `OU_NUM` (?) | `accountNumber` | - | Number of the account |
| `OU_TYPE_CD` (?) | `accountType` | - | Kind of account |
| `CUST_STAT_CD` (?) | `status` | - | State of the account |
| `PAR_OU_ID` (?) | `parentAccountId` | `S_ORG_EXT` | Account to which this one belongs |
| `PR_CON_ID` | `primaryContactId` | `S_CONTACT` | Main contact |
| `PR_POSTN_ID` | `primaryPositionId` | `S_POSTN` | Main position of the account team |
| `PR_ADDR_ID` (?) | `primaryAddressId` | `S_ADDR_PER` | Main address |
| `BU_ID` | `businessUnitId` | `S_BU` | Business unit that owns the account |
| `MAIN_PH_NUM` (?) | `mainPhone` | - | Main phone number |
| `URL` (?) | `website` | - | Address of the website |
| `BASE_CURCY_CD` (?) | `currency` | - | Usual currency |
| `INT_ORG_FLG` (?) | `isInternal` | - | Whether it belongs to the own company |
| `PRTNR_FLG` (?) | `isPartner` | - | Whether it is a partner |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_CONTACT</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `PAR_ROW_ID` | `parRowId` | `S_PARTY` | Party that this row extends |
| `FST_NAME` (?) | `firstName` | - | First name |
| `LAST_NAME` (?) | `lastName` | - | Last name |
| `PR_DEPT_OU_ID` (?) | `accountId` | `S_ORG_EXT` | Main account of the person |
| `PR_HELD_POSTN_ID` | `primaryPositionId` | `S_POSTN` | Main position that an employee holds |
| `JOB_TITLE` (?) | `jobTitle` | - | Title of the job |
| `EMAIL_ADDR` (?) | `email` | - | Email address |
| `WORK_PH_NUM` (?) | `workPhone` | - | Business phone number |
| `CELL_PH_NUM` (?) | `mobilePhone` | - | Mobile phone number |
| `EMP_FLG` (?) | `isEmployee` | - | Whether the person works for the own company |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_EMP_PER</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `PAR_ROW_ID` (?) | `parRowId` | `S_PARTY` | Party that this row extends |
| `EMPLMNT_STAT_CD` (?) | `employmentStatus` | - | State of the employment |
| `HIRE_DT` (?) | `hireDate` | - | First day at the company |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_USER</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `PAR_ROW_ID` | `parRowId` | `S_PARTY` | Party that this row extends |
| `LOGIN` (?) | `login` | - | Name for signing in to Siebel |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_POSTN</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `PAR_ROW_ID` | `parRowId` | `S_PARTY` | Party that this row extends |
| `POSTN_TYPE_CD` (?) | `positionType` | - | Kind of position |
| `PAR_POSTN_ID` (?) | `parentPositionId` | `S_POSTN` | Position to which this one reports |
| `OU_ID` | `divisionId` | `S_ORG_EXT` | Division that has the position |
| `PR_EMP_ID` | `primaryEmployeeId` | `S_CONTACT` | Employee who mainly holds it |
| `BU_ID` | `businessUnitId` | `S_BU` | Business unit of the position |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_BU</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` | `name` | - | Name that people see |
| `PAR_ROW_ID` | `parRowId` | `S_PARTY` | Party that this row extends |
| `DESC_TEXT` (?) | `description` | - | What the unit does |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_ORG_GROUP</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `PAR_ROW_ID` | `parRowId` | `S_PARTY` | Party that this row extends |
| `ORG_GROUP_TYPE_CD` (?) | `householdType` | - | Kind of household |
| `PR_CON_ID` (?) | `primaryContactId` | `S_CONTACT` | Main person |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_PARTY_PER</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `PARTY_ID` (?) | `partyId` | `S_PARTY` | Party that has the member |
| `PERSON_ID` (?) | `personId` | `S_PARTY` | Party of the person |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_PARTY_REL</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `PARTY_ID` (?) | `partyId` | `S_PARTY` | First party |
| `REL_PARTY_ID` (?) | `relatedPartyId` | `S_PARTY` | Second party |
| `REL_TYPE_CD` (?) | `relationType` | - | What the second party is to the first |
| `START_DT` (?) | `startDate` | - | First day |
| `END_DT` (?) | `endDate` | - | Last day |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_ADDR_PER</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `ADDR_NAME` (?) | `name` | - | Name that people see |
| `PER_ID` (?) | `partyId` | `S_PARTY` | Party that has the address |
| `ADDR` (?) | `street` | - | Street and number |
| `CITY` (?) | `city` | - | City |
| `ZIPCODE` (?) | `postalCode` | - | Postal code |
| `STATE` (?) | `state` | - | State or province |
| `COUNTRY` (?) | `country` | - | Country |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

## Marketing and sales

| Table | Class | Purpose | In the model of the application |
| --- | --- | --- | --- |
| `S_SRC` | [SiebelSrc](entities/siebel-src.entity.md) | Campaigns, events and other origins of leads and opportunities | Campaign |
| `S_CAMP_CON` | [SiebelCampCon](entities/siebel-camp-con.entity.md) | Person whom a campaign addresses | - |
| `S_LEAD` | [SiebelLead](entities/siebel-lead.entity.md) | Interest of a new or existing customer, which can become an opportunity | Lead |
| `S_OPTY` | [SiebelOpty](entities/siebel-opty.entity.md) | Possible sale to an account | Opportunity |
| `S_REVN` | [SiebelRevn](entities/siebel-revn.entity.md) | Expected revenue of an opportunity for a product, also the base of forecasts | OpportunityLine |
| `S_STG` | [SiebelStg](entities/siebel-stg.entity.md) | Step of a sales method | - |
| `S_ASGN_GRP` | [SiebelAsgnGrp](entities/siebel-asgn-grp.entity.md) | Rules that decide who is responsible for new records | - |

```mermaid
erDiagram
    S_ASGN_GRP
    S_SRC |o--o{ S_SRC : PAR_SRC_ID
    S_SRC ||--o{ S_CAMP_CON : SRC_ID
    S_CONTACT ||--o{ S_CAMP_CON : CON_PER_ID
    S_ORG_EXT |o--o{ S_LEAD : ACCNT_ID
    S_CONTACT |o--o{ S_LEAD : CON_ID
    S_SRC |o--o{ S_LEAD : SRC_ID
    S_OPTY |o--o{ S_LEAD : OPTY_ID
    S_ORG_EXT ||--o{ S_OPTY : PR_DEPT_OU_ID
    S_CONTACT |o--o{ S_OPTY : PR_CON_ID
    S_POSTN |o--o{ S_OPTY : PR_POSTN_ID
    S_STG |o--o{ S_OPTY : CURR_STG_ID
    S_SRC |o--o{ S_OPTY : PR_SRC_ID
    S_OPTY |o--o{ S_OPTY : PAR_OPTY_ID
    S_BU |o--o{ S_OPTY : BU_ID
    S_OPTY ||--o{ S_REVN : OPTY_ID
    S_PROD_INT ||--o{ S_REVN : PROD_ID
```

<details>
<summary>Columns of S_SRC</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` | `name` | - | Name that people see |
| `SRC_NUM` (?) | `sourceNumber` | - | Number of the source |
| `SRC_CD` (?) | `sourceType` | - | Kind of source |
| `STATUS_CD` (?) | `status` | - | State of the source |
| `PAR_SRC_ID` (?) | `parentSourceId` | `S_SRC` | Larger campaign to which it belongs |
| `PROG_START_DT` (?) | `startDate` | - | First day |
| `PROG_END_DT` (?) | `endDate` | - | Last day |
| `BUDGET_AMT` (?) | `budgetAmount` | - | Planned cost |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_CAMP_CON</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `SRC_ID` (?) | `sourceId` | `S_SRC` | Campaign |
| `CON_PER_ID` (?) | `contactId` | `S_CONTACT` | Person |
| `OUTCOME_CD` (?) | `outcome` | - | Result of the contact |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_LEAD</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `LEAD_NUM` (?) | `leadNumber` | - | Number of the lead |
| `STATUS_CD` (?) | `status` | - | State of the lead |
| `QUALITY_CD` (?) | `quality` | - | How promising it is |
| `ACCNT_ID` (?) | `accountId` | `S_ORG_EXT` | Account |
| `CON_ID` (?) | `contactId` | `S_CONTACT` | Person who is interested |
| `SRC_ID` (?) | `sourceId` | `S_SRC` | Origin of the lead |
| `OPTY_ID` (?) | `opportunityId` | `S_OPTY` | Opportunity that it became |
| `DESC_TEXT` (?) | `description` | - | What the person needs |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_OPTY</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `PR_DEPT_OU_ID` (?) | `accountId` | `S_ORG_EXT` | Account that may buy |
| `PR_CON_ID` | `contactId` | `S_CONTACT` | Main contact |
| `PR_POSTN_ID` (?) | `positionId` | `S_POSTN` | Main position of the sales team |
| `CURR_STG_ID` (?) | `stageId` | `S_STG` | Current step of the sales method |
| `PR_SRC_ID` (?) | `sourceId` | `S_SRC` | Main origin |
| `PAR_OPTY_ID` (?) | `parentOpportunityId` | `S_OPTY` | Larger opportunity to which it belongs |
| `BU_ID` (?) | `businessUnitId` | `S_BU` | Business unit that owns it |
| `STATUS_CD` (?) | `status` | - | Result |
| `SUM_WIN_PROB` (?) | `winProbability` | - | Chance of winning in percent |
| `SUM_REVN_AMT` (?) | `revenueAmount` | - | Expected revenue |
| `SUM_EFFECTIVE_DT` (?) | `closeDate` | - | Day on which the decision is expected |
| `DESC_TEXT` (?) | `description` | - | Needs and next steps |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_REVN</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `OPTY_ID` (?) | `opportunityId` | `S_OPTY` | Opportunity |
| `PROD_ID` (?) | `productId` | `S_PROD_INT` | Product |
| `QTY` (?) | `quantity` | - | Expected quantity |
| `PRICE` (?) | `price` | - | Expected price of one unit |
| `REVN_AMT` (?) | `revenueAmount` | - | Quantity times price |
| `EFFECTIVE_DT` (?) | `effectiveDate` | - | Day on which the revenue is expected |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_STG</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `STG_ORDER` (?) | `sequence` | - | Position in the sales method |
| `WIN_PROB` (?) | `winProbability` | - | Usual chance of winning in percent |
| `DESC_TEXT` (?) | `description` | - | What must be done |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_ASGN_GRP</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `EFF_START_DT` (?) | `startDate` | - | First day |
| `EFF_END_DT` (?) | `endDate` | - | Last day |
| `DESC_TEXT` (?) | `description` | - | Which records belong to it |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

## Quotes, orders and agreements

| Table | Class | Purpose | In the model of the application |
| --- | --- | --- | --- |
| `S_DOC_QUOTE` | [SiebelDocQuote](entities/siebel-doc-quote.entity.md) | Offer with a guaranteed price | Quote |
| `S_QUOTE_ITEM` | [SiebelQuoteItem](entities/siebel-quote-item.entity.md) | Product in a quote | QuoteLine |
| `S_ORDER` | [SiebelOrder](entities/siebel-order.entity.md) | Sales orders, service orders, purchase orders and returns; the type tells them apart | SalesOrder, PurchaseOrder |
| `S_ORDER_ITEM` | [SiebelOrderItem](entities/siebel-order-item.entity.md) | Product in an order | SalesOrderLine, PurchaseOrderLine |
| `S_ORDER_TYPE` | [SiebelOrderType](entities/siebel-order-type.entity.md) | Kind of order, such as a purchase order | - |
| `S_DOC_AGREE` | [SiebelDocAgree](entities/siebel-doc-agree.entity.md) | Contract with an account, such as a service agreement | Contract |
| `S_AGREE_ITEM` | [SiebelAgreeItem](entities/siebel-agree-item.entity.md) | Product or service that an agreement covers | ContractLine |
| `S_PAYMENT_TERM` | [SiebelPaymentTerm](entities/siebel-payment-term.entity.md) | When an amount must be paid | - |

```mermaid
erDiagram
    S_ORG_EXT ||--o{ S_DOC_QUOTE : TARGET_OU_ID
    S_CONTACT |o--o{ S_DOC_QUOTE : CON_PER_ID
    S_OPTY |o--o{ S_DOC_QUOTE : OPTY_ID
    S_PRI_LST |o--o{ S_DOC_QUOTE : PRI_LST_ID
    S_PAYMENT_TERM |o--o{ S_DOC_QUOTE : PAYMENT_TERM_ID
    S_DOC_QUOTE ||--o{ S_QUOTE_ITEM : SD_ID
    S_PROD_INT ||--o{ S_QUOTE_ITEM : PROD_ID
    S_ORDER_TYPE ||--o{ S_ORDER : ORDER_TYPE_ID
    S_ORG_EXT ||--o{ S_ORDER : ACCNT_ID
    S_CONTACT |o--o{ S_ORDER : CONTACT_ID
    S_DOC_QUOTE |o--o{ S_ORDER : QUOTE_ID
    S_OPTY |o--o{ S_ORDER : OPTY_ID
    S_SRV_REQ |o--o{ S_ORDER : SR_ID
    S_ADDR_PER |o--o{ S_ORDER : BL_ADDR_ID
    S_ADDR_PER |o--o{ S_ORDER : SHIP_ADDR_ID
    S_PAYMENT_TERM |o--o{ S_ORDER : PAYMENT_TERM_ID
    S_ORDER ||--o{ S_ORDER_ITEM : ORDER_ID
    S_PROD_INT ||--o{ S_ORDER_ITEM : PROD_ID
    S_ASSET |o--o{ S_ORDER_ITEM : ASSET_ID
    S_ORG_EXT ||--o{ S_DOC_AGREE : TARGET_OU_ID
    S_CONTACT |o--o{ S_DOC_AGREE : CON_PER_ID
    S_PAYMENT_TERM |o--o{ S_DOC_AGREE : PAYMENT_TERM_ID
    S_DOC_AGREE ||--o{ S_AGREE_ITEM : DOC_AGREE_ID
    S_PROD_INT ||--o{ S_AGREE_ITEM : PROD_ID
```

<details>
<summary>Columns of S_DOC_QUOTE</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `QUOTE_NUM` (?) | `quoteNumber` | - | Number of the quote |
| `REV_NUM` (?) | `revision` | - | Version of the quote |
| `TARGET_OU_ID` (?) | `accountId` | `S_ORG_EXT` | Account that receives it |
| `CON_PER_ID` (?) | `contactId` | `S_CONTACT` | Person who receives it |
| `OPTY_ID` (?) | `opportunityId` | `S_OPTY` | Opportunity to which it belongs |
| `PRI_LST_ID` (?) | `priceListId` | `S_PRI_LST` | Prices that were used |
| `PAYMENT_TERM_ID` (?) | `paymentTermId` | `S_PAYMENT_TERM` | When to pay |
| `STAT_CD` (?) | `status` | - | State of the quote |
| `EFF_START_DT` (?) | `validFrom` | - | First day |
| `EFF_END_DT` (?) | `validUntil` | - | Last day |
| `CURCY_CD` (?) | `currency` | - | Currency of all amounts |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_QUOTE_ITEM</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `SD_ID` (?) | `quoteId` | `S_DOC_QUOTE` | Quote that has the item |
| `PROD_ID` (?) | `productId` | `S_PROD_INT` | Product |
| `LN_NUM` (?) | `lineNumber` | - | Position in the quote |
| `QTY_REQ` (?) | `quantity` | - | Requested quantity |
| `BASE_UNIT_PRI` (?) | `listPrice` | - | Price of one unit in the price list |
| `NET_PRI` (?) | `netPrice` | - | Price of one unit after discounts |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_ORDER</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `ORDER_NUM` (?) | `orderNumber` | - | Number of the order |
| `REV_NUM` (?) | `revision` | - | Version of the order |
| `ORDER_TYPE_ID` (?) | `orderTypeId` | `S_ORDER_TYPE` | Kind of order |
| `ACCNT_ID` (?) | `accountId` | `S_ORG_EXT` | Customer, or supplier of a purchase order |
| `CONTACT_ID` (?) | `contactId` | `S_CONTACT` | Person who ordered |
| `QUOTE_ID` (?) | `quoteId` | `S_DOC_QUOTE` | Quote that was accepted |
| `OPTY_ID` (?) | `opportunityId` | `S_OPTY` | Opportunity that was won |
| `SR_ID` (?) | `serviceRequestId` | `S_SRV_REQ` | Service request that needs it |
| `BL_ADDR_ID` | `billingAddressId` | `S_ADDR_PER` | Address for the invoice |
| `SHIP_ADDR_ID` (?) | `shippingAddressId` | `S_ADDR_PER` | Address for the delivery |
| `PAYMENT_TERM_ID` (?) | `paymentTermId` | `S_PAYMENT_TERM` | When to pay |
| `STATUS_CD` (?) | `status` | - | State of the order |
| `ORDER_DT` (?) | `orderDate` | - | Date of the order |
| `REQ_SHIP_DT` (?) | `requestedShipDate` | - | Day on which it should leave |
| `CURCY_CD` (?) | `currency` | - | Currency of all amounts |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_ORDER_ITEM</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `ORDER_ID` (?) | `orderId` | `S_ORDER` | Order that has the item |
| `PROD_ID` (?) | `productId` | `S_PROD_INT` | Product |
| `ASSET_ID` (?) | `assetId` | `S_ASSET` | Asset that is serviced or returned |
| `LN_NUM` (?) | `lineNumber` | - | Position in the order |
| `QTY_REQ` (?) | `quantity` | - | Requested quantity |
| `QTY_SHIPPED` (?) | `shippedQuantity` | - | Quantity that has left |
| `NET_PRI` (?) | `netPrice` | - | Price of one unit after discounts |
| `STATUS_CD` (?) | `status` | - | State of the item |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_ORDER_TYPE</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `ORDER_CAT_CD` (?) | `category` | - | Group to which the type belongs |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_DOC_AGREE</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `AGREE_NUM` (?) | `agreementNumber` | - | Number of the agreement |
| `AGREE_CD` (?) | `agreementType` | - | Kind of agreement |
| `TARGET_OU_ID` (?) | `accountId` | `S_ORG_EXT` | Account |
| `CON_PER_ID` (?) | `contactId` | `S_CONTACT` | Person who signed |
| `PAYMENT_TERM_ID` (?) | `paymentTermId` | `S_PAYMENT_TERM` | When to pay |
| `STAT_CD` (?) | `status` | - | State of the agreement |
| `EFF_START_DT` (?) | `validFrom` | - | First day |
| `EFF_END_DT` (?) | `validUntil` | - | Last day |
| `CURCY_CD` (?) | `currency` | - | Currency of all amounts |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_AGREE_ITEM</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `DOC_AGREE_ID` (?) | `agreementId` | `S_DOC_AGREE` | Agreement that has the item |
| `PROD_ID` (?) | `productId` | `S_PROD_INT` | Product or service |
| `LN_NUM` (?) | `lineNumber` | - | Position in the agreement |
| `QTY_REQ` (?) | `quantity` | - | Agreed quantity |
| `NET_PRI` (?) | `netPrice` | - | Price of one unit after discounts |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_PAYMENT_TERM</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `NUM_DAYS` (?) | `numberOfDays` | - | Days until the payment |
| `DESC_TEXT` (?) | `description` | - | Text for documents |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

## Service

| Table | Class | Purpose | In the model of the application |
| --- | --- | --- | --- |
| `S_SRV_REQ` | [SiebelSrvReq](entities/siebel-srv-req.entity.md) | Question or problem of a customer, handled through activities | SupportCase |
| `S_EVT_ACT` | [SiebelEvtAct](entities/siebel-evt-act.entity.md) | Tasks, calls, meetings and visits, for every other record | Activity, ProjectTask |
| `S_ASSET` | [SiebelAsset](entities/siebel-asset.entity.md) | Single product that a customer has, often with a serial number | Asset |
| `S_ENTLMNT` | [SiebelEntlmnt](entities/siebel-entlmnt.entity.md) | Right to support that an agreement gives | Entitlement |
| `S_ENTLMNT_ITEM` | [SiebelEntlmntItem](entities/siebel-entlmnt-item.entity.md) | Product or asset that an entitlement covers | - |
| `S_WRNTY_CVRG` | [SiebelWrntyCvrg](entities/siebel-wrnty-cvrg.entity.md) | Conditions under which defects are repaired free of charge | - |

```mermaid
erDiagram
    S_ORG_EXT ||--o{ S_SRV_REQ : CST_OU_ID
    S_CONTACT |o--o{ S_SRV_REQ : CST_CON_ID
    S_ASSET |o--o{ S_SRV_REQ : ASSET_ID
    S_PROD_INT |o--o{ S_SRV_REQ : PROD_ID
    S_DOC_AGREE |o--o{ S_SRV_REQ : AGREEMENT_ID
    S_ENTLMNT |o--o{ S_SRV_REQ : ENTL_ID
    S_CONTACT |o--o{ S_SRV_REQ : OWNER_EMP_ID
    S_CONTACT |o--o{ S_EVT_ACT : OWNER_PER_ID
    S_ORG_EXT |o--o{ S_EVT_ACT : TARGET_OU_ID
    S_CONTACT |o--o{ S_EVT_ACT : TARGET_PER_ID
    S_OPTY |o--o{ S_EVT_ACT : OPTY_ID
    S_LEAD |o--o{ S_EVT_ACT : LEAD_ID
    S_SRV_REQ |o--o{ S_EVT_ACT : SRA_SR_ID
    S_ASSET |o--o{ S_EVT_ACT : ASSET_ID
    S_PROJ |o--o{ S_EVT_ACT : PROJ_ID
    S_PROD_INT ||--o{ S_ASSET : PROD_ID
    S_ORG_EXT |o--o{ S_ASSET : OWNER_ACCNT_ID
    S_CONTACT |o--o{ S_ASSET : OWNER_CON_ID
    S_ASSET |o--o{ S_ASSET : PAR_ASSET_ID
    S_ASSET |o--o{ S_ASSET : ROOT_ASSET_ID
    S_WRNTY_CVRG |o--o{ S_ASSET : WRNTY_CVRG_ID
    S_DOC_AGREE ||--o{ S_ENTLMNT : AGREE_ID
    S_ORG_EXT |o--o{ S_ENTLMNT : ACCNT_ID
    S_ENTLMNT ||--o{ S_ENTLMNT_ITEM : ENTLMNT_ID
    S_PROD_INT |o--o{ S_ENTLMNT_ITEM : PROD_ID
    S_ASSET |o--o{ S_ENTLMNT_ITEM : ASSET_ID
    S_ORG_EXT |o--o{ S_WRNTY_CVRG : OU_ID
```

<details>
<summary>Columns of S_SRV_REQ</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `SR_TITLE` (?) | `name` | - | Name that people see |
| `SR_NUM` (?) | `requestNumber` | - | Number of the request |
| `CST_OU_ID` (?) | `accountId` | `S_ORG_EXT` | Customer |
| `CST_CON_ID` (?) | `contactId` | `S_CONTACT` | Person who reported it |
| `ASSET_ID` (?) | `assetId` | `S_ASSET` | Installed product in question |
| `PROD_ID` (?) | `productId` | `S_PROD_INT` | Product in question |
| `AGREEMENT_ID` (?) | `agreementId` | `S_DOC_AGREE` | Agreement that covers it |
| `ENTL_ID` (?) | `entitlementId` | `S_ENTLMNT` | Right to support that was used |
| `OWNER_EMP_ID` (?) | `ownerId` | `S_CONTACT` | Employee who is responsible |
| `SR_AREA` (?) | `area` | - | Topic |
| `SR_SEV_CD` (?) | `severity` | - | Effect on the customer |
| `SR_PRIO_CD` (?) | `priority` | - | How urgent it is |
| `SR_STAT_ID` (?) | `status` | - | State of the request |
| `SR_SUB_STAT_ID` (?) | `subStatus` | - | Detail of the state |
| `ACT_CLOSE_DT` (?) | `closedDate` | - | Day on which it was closed |
| `DESC_TEXT` (?) | `description` | - | What happened |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_EVT_ACT</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `TODO_CD` (?) | `activityType` | - | Kind of activity |
| `EVT_STAT_CD` (?) | `status` | - | State of the activity |
| `EVT_PRIORITY_CD` (?) | `priority` | - | How urgent it is |
| `TODO_PLAN_START_DT` (?) | `plannedDate` | - | Planned day |
| `TODO_ACTL_END_DT` (?) | `completedDate` | - | Day on which it was done |
| `OWNER_PER_ID` (?) | `ownerId` | `S_CONTACT` | Employee who is responsible |
| `TARGET_OU_ID` (?) | `accountId` | `S_ORG_EXT` | Account |
| `TARGET_PER_ID` (?) | `contactId` | `S_CONTACT` | Person who takes part |
| `OPTY_ID` (?) | `opportunityId` | `S_OPTY` | Opportunity |
| `LEAD_ID` (?) | `leadId` | `S_LEAD` | Lead |
| `SRA_SR_ID` (?) | `serviceRequestId` | `S_SRV_REQ` | Service request |
| `ASSET_ID` (?) | `assetId` | `S_ASSET` | Asset |
| `PROJ_ID` (?) | `projectId` | `S_PROJ` | Project |
| `COMMENTS_LONG` (?) | `description` | - | Contents or result |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_ASSET</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `ASSET_NUM` (?) | `assetNumber` | - | Number of the asset |
| `SERIAL_NUM` (?) | `serialNumber` | - | Number of this single piece |
| `PROD_ID` (?) | `productId` | `S_PROD_INT` | Product |
| `OWNER_ACCNT_ID` (?) | `accountId` | `S_ORG_EXT` | Account that has it |
| `OWNER_CON_ID` (?) | `contactId` | `S_CONTACT` | Person who has it |
| `PAR_ASSET_ID` (?) | `parentAssetId` | `S_ASSET` | Asset of which it is a part |
| `ROOT_ASSET_ID` (?) | `rootAssetId` | `S_ASSET` | Top of the hierarchy of assets |
| `WRNTY_CVRG_ID` (?) | `warrantyId` | `S_WRNTY_CVRG` | Warranty |
| `STATUS_CD` (?) | `status` | - | State of the asset |
| `INSTALL_DT` (?) | `installedDate` | - | Day of the installation |
| `QTY` (?) | `quantity` | - | Quantity, if it has no serial number |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_ENTLMNT</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `AGREE_ID` (?) | `agreementId` | `S_DOC_AGREE` | Agreement that gives the right |
| `ACCNT_ID` (?) | `accountId` | `S_ORG_EXT` | Customer who has the right |
| `ENTL_TYPE_CD` (?) | `serviceType` | - | Kind of support |
| `EFF_START_DT` (?) | `startDate` | - | First day |
| `EFF_END_DT` (?) | `endDate` | - | Last day |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_ENTLMNT_ITEM</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `ENTLMNT_ID` (?) | `entitlementId` | `S_ENTLMNT` | Entitlement |
| `PROD_ID` (?) | `productId` | `S_PROD_INT` | Product that is covered |
| `ASSET_ID` (?) | `assetId` | `S_ASSET` | Single asset that is covered |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_WRNTY_CVRG</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `WRNTY_TYPE_CD` (?) | `warrantyType` | - | What limits the warranty |
| `DURATION` (?) | `durationMonths` | - | Months after the installation |
| `OU_ID` (?) | `providerId` | `S_ORG_EXT` | Organization that gives the warranty |
| `DESC_TEXT` (?) | `description` | - | What is covered |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

## Products and prices

| Table | Class | Purpose | In the model of the application |
| --- | --- | --- | --- |
| `S_PROD_INT` | [SiebelProdInt](entities/siebel-prod-int.entity.md) | Goods and services of the own company | Product |
| `S_PROD_LN` | [SiebelProdLn](entities/siebel-prod-ln.entity.md) | Products that belong together | - |
| `S_CTLG` | [SiebelCtlg](entities/siebel-ctlg.entity.md) | Collection of product categories for customers or employees | - |
| `S_CTLG_CAT` | [SiebelCtlgCat](entities/siebel-ctlg-cat.entity.md) | Group of products in a catalog | ProductCategory |
| `S_PRI_LST` | [SiebelPriLst](entities/siebel-pri-lst.entity.md) | Set of prices for some customers or a period | PriceList |
| `S_PRI_LST_ITEM` | [SiebelPriLstItem](entities/siebel-pri-lst-item.entity.md) | Price of a product in a price list | PriceListItem |

```mermaid
erDiagram
    S_PROD_LN |o--o{ S_PROD_INT : PR_PROD_LN_ID
    S_CTLG_CAT |o--o{ S_PROD_INT : PR_CATEGORY_ID
    S_ORG_EXT |o--o{ S_PROD_INT : VENDR_OU_ID
    S_PROD_LN |o--o{ S_PROD_LN : PAR_PROD_LN_ID
    S_CTLG ||--o{ S_CTLG_CAT : CTLG_ID
    S_CTLG_CAT |o--o{ S_CTLG_CAT : PAR_CAT_ID
    S_PRI_LST ||--o{ S_PRI_LST_ITEM : PRI_LST_ID
    S_PROD_INT ||--o{ S_PRI_LST_ITEM : PROD_ID
```

<details>
<summary>Columns of S_PROD_INT</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `PART_NUM` (?) | `partNumber` | - | Article number |
| `PROD_CD` (?) | `productType` | - | Kind of product |
| `UOM_CD` (?) | `unit` | - | Unit of all quantities |
| `PR_PROD_LN_ID` | `productLineId` | `S_PROD_LN` | Main product line |
| `PR_CATEGORY_ID` (?) | `categoryId` | `S_CTLG_CAT` | Main category in a catalog |
| `VENDR_OU_ID` (?) | `vendorId` | `S_ORG_EXT` | Account that supplies it |
| `SALES_PROD_FLG` (?) | `isSold` | - | Whether it can be sold |
| `SALES_SRVC_FLG` | `isServicePart` | - | Whether it is a service |
| `DESC_TEXT` (?) | `description` | - | Text for offers |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_PROD_LN</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `PAR_PROD_LN_ID` (?) | `parentLineId` | `S_PROD_LN` | Larger product line |
| `DESC_TEXT` (?) | `description` | - | What belongs to it |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_CTLG</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` | `name` | - | Name that people see |
| `CTLG_TYPE_CD` | `catalogType` | - | For whom it is |
| `VERSION_NUM` | `version` | - | Version of the catalog |
| `EFF_START_DT` (?) | `startDate` | - | First day |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_CTLG_CAT</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` | `name` | - | Name that people see |
| `CTLG_ID` | `catalogId` | `S_CTLG` | Catalog that has the category |
| `PAR_CAT_ID` (?) | `parentCategoryId` | `S_CTLG_CAT` | Larger category |
| `EFF_END_DT` | `endDate` | - | Last day |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_PRI_LST</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `CURCY_CD` (?) | `currency` | - | Currency of all prices |
| `EFF_START_DT` (?) | `startDate` | - | First day |
| `EFF_END_DT` (?) | `endDate` | - | Last day |
| `DESC_TEXT` (?) | `description` | - | For whom the prices are |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_PRI_LST_ITEM</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `PRI_LST_ID` (?) | `priceListId` | `S_PRI_LST` | Price list |
| `PROD_ID` (?) | `productId` | `S_PROD_INT` | Product |
| `STD_PRI_UNIT` (?) | `listPrice` | - | Usual price of one unit |
| `MIN_PRI_UNIT` (?) | `minimumPrice` | - | Lowest price that is allowed |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

## Inventory

| Table | Class | Purpose | In the model of the application |
| --- | --- | --- | --- |
| `S_INVLOC` | [SiebelInvloc](entities/siebel-invloc.entity.md) | Place with products, such as a warehouse or the van of an engineer | Warehouse |
| `S_PROD_INVLOC` | [SiebelProdInvloc](entities/siebel-prod-invloc.entity.md) | Product that is kept at an inventory location | - |
| `S_PROD_INV` | [SiebelProdInv](entities/siebel-prod-inv.entity.md) | Quantity of a product at a location, by condition and availability. Only transactions change it | StockLevel |
| `S_INV_TXN` | [SiebelInvTxn](entities/siebel-inv-txn.entity.md) | Movement of products between locations, conditions or availabilities | StockMovement |
| `S_SHIPMENT` | [SiebelShipment](entities/siebel-shipment.entity.md) | Products of an order that travel together | Shipment |

```mermaid
erDiagram
    S_INVLOC |o--o{ S_INVLOC : PAR_INVLOC_ID
    S_ORG_EXT |o--o{ S_INVLOC : OU_ID
    S_ADDR_PER |o--o{ S_INVLOC : ADDR_ID
    S_PROD_INT ||--o{ S_PROD_INVLOC : PROD_ID
    S_INVLOC ||--o{ S_PROD_INVLOC : INVLOC_ID
    S_PROD_INVLOC ||--o{ S_PROD_INV : PROD_INVLOC_ID
    S_PROD_INT ||--o{ S_INV_TXN : PROD_ID
    S_INVLOC |o--o{ S_INV_TXN : SRC_INVLOC_ID
    S_INVLOC |o--o{ S_INV_TXN : DEST_INVLOC_ID
    S_ORDER_ITEM |o--o{ S_INV_TXN : ORDER_ITEM_ID
    S_SHIPMENT |o--o{ S_INV_TXN : SHIPMENT_ID
    S_ORDER ||--o{ S_SHIPMENT : ORDER_ID
    S_INVLOC |o--o{ S_SHIPMENT : SRC_INVLOC_ID
```

<details>
<summary>Columns of S_INVLOC</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `INVLOC_TYPE_CD` (?) | `locationType` | - | Kind of place |
| `PAR_INVLOC_ID` (?) | `parentLocationId` | `S_INVLOC` | Place from which it is filled |
| `OU_ID` (?) | `organizationId` | `S_ORG_EXT` | Account or division that owns it |
| `ADDR_ID` (?) | `addressId` | `S_ADDR_PER` | Address |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_PROD_INVLOC</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `PROD_ID` (?) | `productId` | `S_PROD_INT` | Product |
| `INVLOC_ID` (?) | `locationId` | `S_INVLOC` | Inventory location |
| `MIN_QTY` (?) | `minimumQuantity` | - | Order again below this quantity |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_PROD_INV</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `PROD_INVLOC_ID` (?) | `productLocationId` | `S_PROD_INVLOC` | Product at a location |
| `AVAIL_CD` (?) | `availability` | - | Whether it can be used |
| `STATUS_CD` (?) | `condition` | - | Condition of the products |
| `QTY` (?) | `quantity` | - | Quantity |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_INV_TXN</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `TXN_NUM` (?) | `transactionNumber` | - | Number of the transaction |
| `INV_TXN_TYPE_CD` (?) | `transactionType` | - | Kind of movement |
| `PROD_ID` (?) | `productId` | `S_PROD_INT` | Product |
| `SRC_INVLOC_ID` (?) | `sourceLocationId` | `S_INVLOC` | Place that the products leave |
| `DEST_INVLOC_ID` (?) | `destinationLocationId` | `S_INVLOC` | Place that the products reach |
| `ORDER_ITEM_ID` (?) | `orderItemId` | `S_ORDER_ITEM` | Order item that caused it |
| `SHIPMENT_ID` (?) | `shipmentId` | `S_SHIPMENT` | Shipment that contains it |
| `QTY` (?) | `quantity` | - | Quantity |
| `TXN_DT` (?) | `transactionDate` | - | Day of the movement |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_SHIPMENT</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `SHIPMENT_NUM` (?) | `shipmentNumber` | - | Number of the shipment |
| `ORDER_ID` (?) | `orderId` | `S_ORDER` | Order that is delivered |
| `SRC_INVLOC_ID` (?) | `sourceLocationId` | `S_INVLOC` | Place from which it leaves |
| `STATUS_CD` (?) | `status` | - | State of the shipment |
| `SHIP_DT` (?) | `shippedDate` | - | Day on which it left |
| `CARRIER_CD` (?) | `carrier` | - | Company that transports it |
| `WAYBILL_NUM` (?) | `trackingNumber` | - | Number with which the carrier finds it |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

## Finance and projects

| Table | Class | Purpose | In the model of the application |
| --- | --- | --- | --- |
| `S_INVOICE` | [SiebelInvoice](entities/siebel-invoice.entity.md) | Amount that a customer owes, or that the own company owes | Invoice |
| `S_INVOICE_ITEM` | [SiebelInvoiceItem](entities/siebel-invoice-item.entity.md) | Product in an invoice | InvoiceLine |
| `S_SRC_PAYMENT` | [SiebelSrcPayment](entities/siebel-src-payment.entity.md) | Money that was received or paid, for invoices or directly for an order | Payment |
| `S_PROJ` | [SiebelProj](entities/siebel-proj.entity.md) | Work for a customer or for the own company | Project |
| `S_PROJ_RSRC` | [SiebelProjRsrc](entities/siebel-proj-rsrc.entity.md) | Role in a project, and the person who has it | - |

```mermaid
erDiagram
    S_ORG_EXT ||--o{ S_INVOICE : ACCNT_ID
    S_ORDER |o--o{ S_INVOICE : ORDER_ID
    S_DOC_AGREE |o--o{ S_INVOICE : AGREEMENT_ID
    S_PROJ |o--o{ S_INVOICE : PROJ_ID
    S_INVOICE ||--o{ S_INVOICE_ITEM : INVOICE_ID
    S_PROD_INT |o--o{ S_INVOICE_ITEM : PROD_ID
    S_ORG_EXT ||--o{ S_SRC_PAYMENT : ACCNT_ID
    S_INVOICE |o--o{ S_SRC_PAYMENT : INVOICE_ID
    S_ORDER |o--o{ S_SRC_PAYMENT : ORDER_ID
    S_ORG_EXT |o--o{ S_PROJ : CLIENT_OU_ID
    S_OPTY |o--o{ S_PROJ : OPTY_ID
    S_PROJ ||--o{ S_PROJ_RSRC : PROJ_ID
    S_CONTACT |o--o{ S_PROJ_RSRC : EMP_ID
```

<details>
<summary>Columns of S_INVOICE</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `INVC_NUM` (?) | `invoiceNumber` | - | Number of the invoice |
| `INVC_TYPE_CD` (?) | `invoiceType` | - | Who must pay |
| `ACCNT_ID` (?) | `accountId` | `S_ORG_EXT` | Customer or supplier |
| `ORDER_ID` (?) | `orderId` | `S_ORDER` | Order that is billed |
| `AGREEMENT_ID` (?) | `agreementId` | `S_DOC_AGREE` | Agreement that is billed |
| `PROJ_ID` (?) | `projectId` | `S_PROJ` | Project that is billed |
| `STATUS_CD` (?) | `status` | - | State of the invoice |
| `INVC_DT` (?) | `invoiceDate` | - | Date of the invoice |
| `DUE_DT` (?) | `dueDate` | - | Last day to pay |
| `TTL_INVC_AMT` (?) | `totalAmount` | - | Amount to pay |
| `AMT_CURCY_CD` (?) | `currency` | - | Currency of all amounts |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_INVOICE_ITEM</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `INVOICE_ID` (?) | `invoiceId` | `S_INVOICE` | Invoice that has the item |
| `PROD_ID` (?) | `productId` | `S_PROD_INT` | Product |
| `QTY` (?) | `quantity` | - | Quantity |
| `UNIT_PRI` (?) | `unitPrice` | - | Price of one unit |
| `ITEM_AMT` (?) | `itemAmount` | - | Quantity times price |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_SRC_PAYMENT</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `ACCNT_ID` (?) | `accountId` | `S_ORG_EXT` | Who paid or was paid |
| `INVOICE_ID` (?) | `invoiceId` | `S_INVOICE` | Invoice that is settled |
| `ORDER_ID` (?) | `orderId` | `S_ORDER` | Order that is settled directly |
| `PAY_TYPE_CD` (?) | `paymentMethod` | - | How it was paid |
| `PAY_STAT_CD` (?) | `status` | - | State of the payment |
| `PAY_DT` (?) | `paymentDate` | - | Day of the payment |
| `PAY_AMT` (?) | `amount` | - | Amount of the payment |
| `PAY_CURCY_CD` (?) | `currency` | - | Currency of the amount |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_PROJ</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `NAME` (?) | `name` | - | Name that people see |
| `PROJ_NUM` (?) | `projectNumber` | - | Number of the project |
| `CLIENT_OU_ID` (?) | `accountId` | `S_ORG_EXT` | Customer |
| `OPTY_ID` (?) | `opportunityId` | `S_OPTY` | Opportunity from which it came |
| `STATUS_CD` (?) | `status` | - | State of the project |
| `PLAN_START_DT` (?) | `startDate` | - | Planned first day |
| `PLAN_END_DT` (?) | `endDate` | - | Planned last day |
| `DESC_TEXT` (?) | `description` | - | Goal and scope |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

<details>
<summary>Columns of S_PROJ_RSRC</summary>

| Column | Field | Refers to | Description |
| --- | --- | --- | --- |
| `ROW_ID` | `id` | - | Unique identifier, assigned by the server |
| `PROJ_ID` (?) | `projectId` | `S_PROJ` | Project |
| `EMP_ID` (?) | `employeeId` | `S_CONTACT` | Person who has the role |
| `ROLE_CD` (?) | `role` | - | Role |
| `PLAN_HOURS` (?) | `plannedHours` | - | Expected work in hours |
| `CREATED` | `createdAt` | - | Creation date and time, assigned by the server |

</details>

## Pages and endpoints

Each table has a list and a page for one row. Their addresses begin with `/model/siebel/view/`, and those of the
endpoints with `/api/v1/model/siebel/view/`. The rows are in `models/siebel/examples/`; saved rows go to
`data/siebel/`.

## Sources

- [Siebel Data Model Reference](https://docs.oracle.com/cd/F26413_61/books/DMR/index.html): tables, relationships and
  system columns
- [Configuring Siebel Business Applications](https://docs.oracle.com/cd/B40099_02/books/ConfigApps/ConfigApps_TablesColumns9.html):
  the party tables
- [Siebel Enterprise Integration Manager Administration Guide](https://docs.oracle.com/cd/F14158_13/books/EIMAdm/eim-examples-of-common-usage.html):
  some columns

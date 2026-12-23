# Business model report

This report is generated from `openapi.yaml` and the tables in `examples/`. Do not edit it; run
`npm run report:business-model`.

## Resume

The model has **34 entities** in 10 areas, with 105 references between them. It combines
what Salesforce, Dynamics 365, HubSpot, Siebel, Odoo and ERPNext have in common.

- **Selling:** a campaign brings a lead. A good lead becomes an account, a contact and an opportunity. The opportunity
  leads to a quote, the quote to a sales order, and the order to deliveries, invoices and payments.
- **Buying:** a purchase order goes to a supplier. Its goods arrive as stock movements, and the supplier sends an
  invoice.
- **After the sale:** the installed products are assets. Contracts, entitlements, support cases, activities and
  projects belong to the same account.
- **Accounts** are customers, prospects, suppliers and partners. The field `accountType` tells them apart.
- **Documents** (opportunity, quote, sales order, purchase order and invoice) have lines, each with a product.
- **Employees** own records. They are not the users who sign in.
- **Amounts** are stored, not calculated. The example rows add up, but the server does not check this.

## Entities by area

In the diagrams, `||` marks a required reference and `|o` an optional one.

### Customers

| Entity | Purpose | Own fields | Based on |
| --- | --- | --- | --- |
| [Account](entities/account.entity.md) | Company or person with whom the own company works: customer, prospect, supplier or partner | 16 | Salesforce Account<br>Dynamics 365 Account<br>HubSpot Company<br>Odoo res.partner (company)<br>ERPNext Customer and Supplier<br>Siebel Account (S_ORG_EXT) |
| [Contact](entities/contact.entity.md) | Person linked to an account | 6 | Salesforce Contact<br>Dynamics 365 Contact<br>HubSpot Contact<br>Odoo res.partner (person)<br>ERPNext Contact<br>Siebel Contact (S_CONTACT) |
| [Address](entities/address.entity.md) | Postal address | 5 | Dynamics 365 CustomerAddress<br>Odoo res.partner (address)<br>ERPNext Address<br>Siebel Address (S_ADDR_ORG and S_ADDR_PER) |
| [AccountAddress](entities/account-address.entity.md) | Joins an account and an address | 3 | ERPNext Dynamic Link |

```mermaid
erDiagram
    account |o--o{ account : parentAccountId
    employee |o--o{ account : ownerId
    account ||--o{ contact : accountId
    account ||--o{ account_address : accountId
    address ||--o{ account_address : addressId
```

### Marketing

| Entity | Purpose | Own fields | Based on |
| --- | --- | --- | --- |
| [Campaign](entities/campaign.entity.md) | Marketing action that creates leads | 11 | Salesforce Campaign<br>Dynamics 365 Campaign<br>HubSpot Marketing event<br>Odoo utm.campaign<br>ERPNext Campaign<br>Siebel Campaign and source (S_SRC) |

```mermaid
erDiagram
    employee |o--o{ campaign : ownerId
```

### Sales

| Entity | Purpose | Own fields | Based on |
| --- | --- | --- | --- |
| [Lead](entities/lead.entity.md) | Possible customer who is not checked yet. A good lead becomes an account, a contact and an opportunity | 17 | Salesforce Lead<br>Dynamics 365 Lead<br>HubSpot Lead<br>Odoo crm.lead (type lead)<br>ERPNext Lead<br>Siebel Lead (S_LEAD) |
| [Opportunity](entities/opportunity.entity.md) | Possible sale to an account, followed through the stages of the sales process | 17 | Salesforce Opportunity<br>Dynamics 365 Opportunity<br>HubSpot Deal<br>Odoo crm.lead (type opportunity)<br>ERPNext Opportunity<br>Siebel Opportunity (S_OPTY) |
| [OpportunityLine](entities/opportunity-line.entity.md) | Product in an opportunity | 8 | Salesforce OpportunityLineItem<br>Dynamics 365 OpportunityProduct<br>HubSpot Line item<br>ERPNext Opportunity Item<br>Siebel Opportunity Product (S_REVN) |
| [Quote](entities/quote.entity.md) | Offer with fixed prices that is sent to an account | 15 | Salesforce Quote<br>Dynamics 365 Quote<br>HubSpot Quote<br>Odoo sale.order (state draft or sent)<br>ERPNext Quotation<br>Siebel Quote (S_DOC_QUOTE) |
| [QuoteLine](entities/quote-line.entity.md) | Product in a quote | 9 | Salesforce QuoteLineItem<br>Dynamics 365 QuoteProduct<br>HubSpot Line item<br>Odoo sale.order.line<br>ERPNext Quotation Item<br>Siebel Quote Item (S_QUOTE_ITEM) |
| [SalesOrder](entities/sales-order.entity.md) | Order of a customer that must be delivered and invoiced | 21 | Salesforce Order<br>Dynamics 365 Order<br>HubSpot Order<br>Odoo sale.order<br>ERPNext Sales Order<br>Siebel Order (S_ORDER) |
| [SalesOrderLine](entities/sales-order-line.entity.md) | Product in a sales order | 11 | Salesforce OrderItem<br>Dynamics 365 OrderProduct<br>HubSpot Line item<br>Odoo sale.order.line<br>ERPNext Sales Order Item<br>Siebel Order Item (S_ORDER_ITEM) |
| [Contract](entities/contract.entity.md) | Agreement with an account over a period, such as a subscription | 14 | Salesforce Contract<br>Dynamics 365 Contract<br>HubSpot Subscription<br>ERPNext Contract<br>Siebel Agreement (S_DOC_AGREE) |
| [ContractLine](entities/contract-line.entity.md) | Product or service in a contract | 8 | Salesforce ContractLineItem<br>Dynamics 365 ContractDetail<br>Siebel Agreement Line Item (S_AGREE_ITEM) |

```mermaid
erDiagram
    campaign |o--o{ lead : campaignId
    employee |o--o{ lead : ownerId
    account |o--o{ lead : convertedAccountId
    opportunity |o--o{ lead : convertedOpportunityId
    account ||--o{ opportunity : accountId
    contact |o--o{ opportunity : contactId
    lead |o--o{ opportunity : leadId
    campaign |o--o{ opportunity : campaignId
    employee |o--o{ opportunity : ownerId
    price_list |o--o{ opportunity : priceListId
    opportunity ||--o{ opportunity_line : opportunityId
    product ||--o{ opportunity_line : productId
    account ||--o{ quote : accountId
    contact |o--o{ quote : contactId
    opportunity |o--o{ quote : opportunityId
    price_list |o--o{ quote : priceListId
    employee |o--o{ quote : ownerId
    quote ||--o{ quote_line : quoteId
    product ||--o{ quote_line : productId
    account ||--o{ sales_order : accountId
    contact |o--o{ sales_order : contactId
    quote |o--o{ sales_order : quoteId
    opportunity |o--o{ sales_order : opportunityId
    employee |o--o{ sales_order : ownerId
    warehouse |o--o{ sales_order : warehouseId
    address |o--o{ sales_order : billingAddressId
    address |o--o{ sales_order : shippingAddressId
    sales_order ||--o{ sales_order_line : salesOrderId
    product ||--o{ sales_order_line : productId
    account ||--o{ contract : accountId
    contact |o--o{ contract : contactId
    sales_order |o--o{ contract : salesOrderId
    employee |o--o{ contract : ownerId
    contract ||--o{ contract_line : contractId
    product ||--o{ contract_line : productId
    asset |o--o{ contract_line : assetId
```

### Service

| Entity | Purpose | Own fields | Based on |
| --- | --- | --- | --- |
| [SupportCase](entities/support-case.entity.md) | Question, problem or request of a customer | 17 | Salesforce Case<br>Dynamics 365 Case<br>HubSpot Ticket<br>Odoo helpdesk.ticket<br>ERPNext Issue<br>Siebel Service Request (S_SRV_REQ) |
| [Activity](entities/activity.entity.md) | Task, call, meeting, email or note about another record | 15 | Salesforce Task and Event<br>Dynamics 365 Activity<br>HubSpot Call, Meeting, Task, Email and Note<br>Odoo mail.activity<br>ERPNext ToDo and Event<br>Siebel Activity (S_EVT_ACT) |
| [Asset](entities/asset.entity.md) | Product that is installed at a customer, often with a serial number | 12 | Salesforce Asset<br>Dynamics 365 Customer Asset<br>Odoo stock.lot<br>ERPNext Serial No<br>Siebel Asset (S_ASSET) |
| [Entitlement](entities/entitlement.entity.md) | Right of a customer to support, with the time in which the own company must answer | 11 | Salesforce Entitlement<br>Dynamics 365 Entitlement<br>Siebel Agreement Entitlement (S_ENTLMNT) |

```mermaid
erDiagram
    account ||--o{ support_case : accountId
    contact |o--o{ support_case : contactId
    product |o--o{ support_case : productId
    contract |o--o{ support_case : contractId
    asset |o--o{ support_case : assetId
    entitlement |o--o{ support_case : entitlementId
    employee |o--o{ support_case : ownerId
    employee |o--o{ activity : ownerId
    account |o--o{ activity : accountId
    contact |o--o{ activity : contactId
    lead |o--o{ activity : leadId
    opportunity |o--o{ activity : opportunityId
    support_case |o--o{ activity : supportCaseId
    asset |o--o{ activity : assetId
    account ||--o{ asset : accountId
    contact |o--o{ asset : contactId
    product ||--o{ asset : productId
    asset |o--o{ asset : parentAssetId
    sales_order |o--o{ asset : salesOrderId
    address |o--o{ asset : addressId
    account ||--o{ entitlement : accountId
    contract |o--o{ entitlement : contractId
    product |o--o{ entitlement : productId
```

### Products

| Entity | Purpose | Own fields | Based on |
| --- | --- | --- | --- |
| [ProductCategory](entities/product-category.entity.md) | Group of products; groups can contain others | 3 | Dynamics 365 Product (family)<br>Odoo product.category<br>ERPNext Item Group<br>Siebel Catalog Category (S_CTLG_CAT) |
| [Product](entities/product.entity.md) | Good or service that is bought or sold | 16 | Salesforce Product2<br>Dynamics 365 Product<br>HubSpot Product<br>Odoo product.template<br>ERPNext Item<br>Siebel Internal Product (S_PROD_INT) |
| [PriceList](entities/price-list.entity.md) | Set of prices for a group of customers or a period | 7 | Salesforce Pricebook2<br>Dynamics 365 Price list<br>Odoo product.pricelist<br>ERPNext Price List<br>Siebel Price List (S_PRI_LST) |
| [PriceListItem](entities/price-list-item.entity.md) | Price of a product in a price list | 6 | Salesforce PricebookEntry<br>Dynamics 365 PriceListItem<br>Odoo product.pricelist.item<br>ERPNext Item Price<br>Siebel Price List Item (S_PRI_LST_ITEM) |

```mermaid
erDiagram
    product_category |o--o{ product_category : parentCategoryId
    product_category |o--o{ product : productCategoryId
    account |o--o{ product : supplierId
    price_list ||--o{ price_list_item : priceListId
    product ||--o{ price_list_item : productId
```

### Purchasing

| Entity | Purpose | Own fields | Based on |
| --- | --- | --- | --- |
| [PurchaseOrder](entities/purchase-order.entity.md) | Order that the own company sends to a supplier | 17 | Odoo purchase.order<br>ERPNext Purchase Order<br>Siebel Order of type purchase order (S_ORDER) |
| [PurchaseOrderLine](entities/purchase-order-line.entity.md) | Product in a purchase order | 11 | Odoo purchase.order.line<br>ERPNext Purchase Order Item<br>Siebel Order Item (S_ORDER_ITEM) |

```mermaid
erDiagram
    account ||--o{ purchase_order : supplierId
    contact |o--o{ purchase_order : contactId
    employee |o--o{ purchase_order : ownerId
    warehouse |o--o{ purchase_order : warehouseId
    purchase_order ||--o{ purchase_order_line : purchaseOrderId
    product ||--o{ purchase_order_line : productId
```

### Inventory

| Entity | Purpose | Own fields | Based on |
| --- | --- | --- | --- |
| [Warehouse](entities/warehouse.entity.md) | Place where products are stored | 6 | Odoo stock.warehouse<br>ERPNext Warehouse<br>Siebel Inventory Location (S_INVLOC) |
| [StockLevel](entities/stock-level.entity.md) | Quantity of a product in a warehouse | 7 | Odoo stock.quant<br>ERPNext Bin<br>Siebel Product Inventory (S_PROD_INV) |
| [StockMovement](entities/stock-movement.entity.md) | Change of a stock level, such as a receipt or a delivery | 11 | Odoo stock.move<br>ERPNext Stock Entry and Delivery Note<br>Siebel Inventory Transaction (S_INV_TXN) |
| [Shipment](entities/shipment.entity.md) | Products that leave a warehouse together for a customer | 11 | Salesforce Shipment<br>Odoo stock.picking<br>ERPNext Delivery Note and Shipment<br>Siebel Shipment (S_SHIPMENT) |

```mermaid
erDiagram
    address |o--o{ warehouse : addressId
    employee |o--o{ warehouse : managerId
    product ||--o{ stock_level : productId
    warehouse ||--o{ stock_level : warehouseId
    product ||--o{ stock_movement : productId
    warehouse |o--o{ stock_movement : sourceWarehouseId
    warehouse |o--o{ stock_movement : targetWarehouseId
    sales_order |o--o{ stock_movement : salesOrderId
    purchase_order |o--o{ stock_movement : purchaseOrderId
    shipment |o--o{ stock_movement : shipmentId
    sales_order ||--o{ shipment : salesOrderId
    warehouse |o--o{ shipment : warehouseId
    address |o--o{ shipment : addressId
```

### Finance

| Entity | Purpose | Own fields | Based on |
| --- | --- | --- | --- |
| [Invoice](entities/invoice.entity.md) | Bill to a customer or from a supplier, or a credit | 17 | Dynamics 365 Invoice<br>HubSpot Invoice<br>Odoo account.move<br>ERPNext Sales Invoice and Purchase Invoice<br>Siebel Invoice (S_INVOICE) |
| [InvoiceLine](entities/invoice-line.entity.md) | Product in an invoice | 9 | Dynamics 365 InvoiceProduct<br>HubSpot Line item<br>Odoo account.move.line<br>ERPNext Sales Invoice Item<br>Siebel Invoice Item (S_INVOICE_ITEM) |
| [Payment](entities/payment.entity.md) | Money that was received or paid | 10 | HubSpot Payment<br>Odoo account.payment<br>ERPNext Payment Entry<br>Siebel Payment (S_SRC_PAYMENT) |

```mermaid
erDiagram
    account ||--o{ invoice : accountId
    contact |o--o{ invoice : contactId
    sales_order |o--o{ invoice : salesOrderId
    purchase_order |o--o{ invoice : purchaseOrderId
    contract |o--o{ invoice : contractId
    invoice ||--o{ invoice_line : invoiceId
    product ||--o{ invoice_line : productId
    account ||--o{ payment : accountId
    invoice |o--o{ payment : invoiceId
```

### Projects

| Entity | Purpose | Own fields | Based on |
| --- | --- | --- | --- |
| [Project](entities/project.entity.md) | Work with a goal, a period and a budget, often for a customer | 13 | HubSpot Project<br>Odoo project.project<br>ERPNext Project<br>Siebel Project (S_PROJ) |
| [ProjectTask](entities/project-task.entity.md) | Part of the work in a project | 11 | HubSpot Task<br>Odoo project.task<br>ERPNext Task<br>Siebel Activity (S_EVT_ACT) |

```mermaid
erDiagram
    account |o--o{ project : accountId
    sales_order |o--o{ project : salesOrderId
    contract |o--o{ project : contractId
    employee |o--o{ project : managerId
    project ||--o{ project_task : projectId
    employee |o--o{ project_task : assigneeId
```

### Company

| Entity | Purpose | Own fields | Based on |
| --- | --- | --- | --- |
| [Employee](entities/employee.entity.md) | Person who works for the own company; owner of records. Not the same as a user who signs in | 7 | Salesforce User<br>Dynamics 365 User<br>HubSpot User<br>Odoo hr.employee<br>ERPNext Employee<br>Siebel Employee (S_EMP_PER and S_CONTACT) |

```mermaid
erDiagram
    employee |o--o{ employee : managerId
```

## Pages and endpoints

Every entity uses the same endpoints. They need the id of a view from the table below:

| Request | Purpose |
| --- | --- |
| `GET /api/v1/view/{viewId}/records` | List, filter and page the records |
| `GET /api/v1/view/{viewId}` | Empty record with its default values |
| `POST /api/v1/view/{viewId}` | Create a record |
| `GET /api/v1/view/{viewId}/{entityId}` | Read a record with its linked lists |
| `PUT /api/v1/view/{viewId}/{entityId}` | Change a record |
| `POST /api/v1/view/{viewId}/{entityId}/events` | Check values before they are saved |

| Entity | Views | Templates |
| --- | --- | --- |
| Account | `account-list-view` (menu)<br>`account-view` | `account-list-template`<br>`account-view-template` |
| Contact | `contact-list-view` (menu)<br>`contact-main-view` | `contact-list-template`<br>`contact-main-template` |
| Address | `address-list-view` (menu) | `master-detail-template` |
| AccountAddress | - | - |
| Campaign | `campaign-list-view` (menu)<br>`campaign-main-view` | `list-template`<br>`record-template` |
| Lead | `lead-list-view` (menu)<br>`lead-main-view` | `list-template`<br>`record-template` |
| Opportunity | `opportunity-list-view` (menu)<br>`opportunity-main-view` | `list-template`<br>`record-template` |
| OpportunityLine | `opportunity-line-list-view`<br>`opportunity-line-main-view` | `list-template`<br>`record-template` |
| Quote | `quote-list-view` (menu)<br>`quote-main-view` | `list-template`<br>`document-template` |
| QuoteLine | `quote-line-list-view`<br>`quote-line-main-view` | `list-template`<br>`record-template` |
| SalesOrder | `sales-order-list-view` (menu)<br>`sales-order-main-view` | `list-template`<br>`document-template` |
| SalesOrderLine | `sales-order-line-list-view`<br>`sales-order-line-main-view` | `list-template`<br>`record-template` |
| Contract | `contract-list-view` (menu)<br>`contract-main-view` | `list-template`<br>`record-template` |
| ContractLine | `contract-line-list-view`<br>`contract-line-main-view` | `list-template`<br>`record-template` |
| SupportCase | `support-case-list-view` (menu)<br>`support-case-main-view` | `list-template`<br>`record-template` |
| Activity | `activity-list-view` (menu)<br>`activity-main-view` | `list-template`<br>`record-template` |
| Asset | `asset-list-view` (menu)<br>`asset-main-view` | `list-template`<br>`record-template` |
| Entitlement | `entitlement-list-view` (menu)<br>`entitlement-main-view` | `list-template`<br>`record-template` |
| ProductCategory | `product-category-list-view` (menu) | `master-detail-template` |
| Product | `product-list-view` (menu)<br>`product-main-view` | `list-template`<br>`record-template` |
| PriceList | `price-list-list-view` (menu)<br>`price-list-main-view` | `list-template`<br>`record-template` |
| PriceListItem | `price-list-item-list-view`<br>`price-list-item-main-view` | `list-template`<br>`record-template` |
| PurchaseOrder | `purchase-order-list-view` (menu)<br>`purchase-order-main-view` | `list-template`<br>`document-template` |
| PurchaseOrderLine | `purchase-order-line-list-view`<br>`purchase-order-line-main-view` | `list-template`<br>`record-template` |
| Warehouse | `warehouse-list-view` (menu) | `master-detail-template` |
| StockLevel | `stock-level-list-view` (menu)<br>`stock-level-main-view` | `list-template`<br>`record-template` |
| StockMovement | `stock-movement-list-view` (menu)<br>`stock-movement-main-view` | `list-template`<br>`record-template` |
| Shipment | `shipment-list-view` (menu)<br>`shipment-main-view` | `list-template`<br>`record-template` |
| Invoice | `invoice-list-view` (menu)<br>`invoice-main-view` | `list-template`<br>`document-template` |
| InvoiceLine | `invoice-line-list-view`<br>`invoice-line-main-view` | `list-template`<br>`record-template` |
| Payment | `payment-list-view` (menu)<br>`payment-main-view` | `list-template`<br>`record-template` |
| Project | `project-list-view` (menu)<br>`project-main-view` | `list-template`<br>`record-template` |
| ProjectTask | `project-task-list-view` (menu)<br>`project-task-main-view` | `list-template`<br>`record-template` |
| Employee | `employee-list-view` (menu) | `master-detail-template` |

## Page templates

| Template | Views | Slots |
| --- | --- | --- |
| `account-list-template` | 1 | 1. Accounts (row 1, 12 of 12) |
| `account-view-template` | 1 | 1. Main data (row 1, 6 of 12)<br>2. Contacts (row 2, 12 of 12)<br>3. Addresses (row 3, 12 of 12)<br>4. Classification (row 1, 6 of 12)<br>5. Opportunities (row 4, 12 of 12)<br>6. Sales orders (row 5, 12 of 12)<br>7. Invoices (row 6, 12 of 12)<br>8. Support cases (row 7, 12 of 12)<br>9. Assets (row 8, 12 of 12) |
| `contact-list-template` | 1 | 1. Contact grid (row 1, 12 of 12)<br>2. Selected contact (row 2, 12 of 12) |
| `contact-main-template` | 1 | 1. Contact (row 1, 12 of 12) |
| `master-detail-template` | 4 | 1. List (row 1, 5 of 12)<br>2. Selected record (row 1, 7 of 12) |
| `list-template` | 27 | 1. List (row 1, 12 of 12) |
| `record-template` | 23 | 1. Main data (row 1, 6 of 12)<br>2. State and values (row 1, 6 of 12)<br>3. Texts (row 2, 12 of 12)<br>4. Linked list 1 (row 3, 12 of 12)<br>5. Linked list 2 (row 4, 12 of 12)<br>6. Linked list 3 (row 5, 12 of 12)<br>7. Linked list 4 (row 6, 12 of 12) |
| `document-template` | 4 | 1. Head of the document (row 1, 8 of 12)<br>2. State and amounts (row 1, 4 of 12)<br>3. Terms (row 2, 12 of 12)<br>4. Lines (row 3, 12 of 12)<br>5. Linked list 1 (row 4, 6 of 12)<br>6. Linked list 2 (row 4, 6 of 12)<br>7. Linked list 3 (row 5, 12 of 12) |

## Siebel

The names in brackets in the column "Based on" are the Siebel tables. Siebel differs from this model in
these points:

| Topic | Siebel | This model |
| --- | --- | --- |
| People and companies | Accounts, contacts, employees and positions are all parties, with the shared table `S_PARTY` | An entity for each; there is no shared one |
| Orders | Sales, service and purchase orders and returns are in `S_ORDER`, with a type | Sales and purchase orders are two entities; there are no service orders or returns |
| Employees | An employee is a contact with more fields | An entity of its own |
| Lines of an opportunity | Revenue records in `S_REVN` | Lines, as in the other documents |
| Project tasks | Activities | An entity of its own, with hours and progress |
| Accounts of an asset | Several accounts, contacts and employees | One account and one contact |

Not included: positions, territories, households, access groups, revenue forecasts, warranty claims, work orders and the
industry models, such as insurance or vehicles.

## Sources

The column "Based on" names the nearest counterpart in each product. It is a guide for people who know that product, not
a complete mapping of fields.

- Dynamics 365, in the Microsoft Common Data Model:
  [sales](https://learn.microsoft.com/en-us/common-data-model/schema/core/applicationcommon/foundationcommon/crmcommon/sales/overview)
  and [customers and service](https://learn.microsoft.com/en-us/common-data-model/schema/core/applicationcommon/foundationcommon/crmcommon/overview)
- Siebel: [Data Model Reference](https://docs.oracle.com/cd/F26413_61/books/DMR/index.html) by Oracle, January 2020
- HubSpot: [CRM objects](https://developers.hubspot.com/docs/api-reference/latest/crm/understanding-the-crm.md)
- ERPNext: [concepts](https://docs.frappe.io/erpnext/concepts-and-terms) and
  [source code](https://github.com/frappe/erpnext/tree/develop/erpnext)
- Odoo: [source code](https://github.com/odoo/odoo/tree/17.0/addons)
- Salesforce: [Sales Cloud data model](https://architect.salesforce.com/diagrams/data-models/sales-cloud/sales-cloud-overview).
  The page could not be opened by the tool that collected the sources, so only the names of the objects were compared.

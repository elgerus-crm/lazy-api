---
type: object
description: Single product that a customer has, often with a serial number
x-table: S_ASSET
x-area: Service
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - assetNumber
  - productId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-AST1
  name:
    type: string
    pattern: \S
    description: Name that people see; the table in Siebel has no such column
    example: Valve group hall A
  entityType:
    type: string
    description: Kind of entity
    example: siebel_asset
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  ownerOrganizationId:
    type: string
    readOnly: true
    description: Id of the organization that owns the record; the server sets it
    default: default-organization
    example: default-organization
  assetNumber:
    type: string
    pattern: \S
    description: Number of the asset
    x-column: ASSET_NUM
    x-unconfirmed: true
    example: AS-7001
  serialNumber:
    type: string
    description: Number of this single piece
    x-column: SERIAL_NUM
    x-unconfirmed: true
    example: VLV-20-0001
  productId:
    type: string
    description: Product
    x-column: PROD_ID
    x-unconfirmed: true
    x-references: siebel_prod_int
    example: 1-PRD1
  accountId:
    type: string
    description: Account that has it
    x-column: OWNER_ACCNT_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG1
  contactId:
    type: string
    description: Person who has it
    x-column: OWNER_CON_ID
    x-unconfirmed: true
    x-references: siebel_contact
    example: 1-CON1
  parentAssetId:
    type: string
    description: Asset of which it is a part
    x-column: PAR_ASSET_ID
    x-unconfirmed: true
    x-references: siebel_asset
    example: 1-AST1
  rootAssetId:
    type: string
    description: Top of the hierarchy of assets
    x-column: ROOT_ASSET_ID
    x-unconfirmed: true
    x-references: siebel_asset
    example: 1-AST1
  warrantyId:
    type: string
    description: Warranty
    x-column: WRNTY_CVRG_ID
    x-unconfirmed: true
    x-references: siebel_wrnty_cvrg
    example: 1-WAR1
  status:
    type: string
    description: State of the asset
    x-column: STATUS_CD
    x-unconfirmed: true
    enum:
      - Active
      - Inactive
      - Defective
    default: Active
    example: Active
  installedDate:
    type: string
    format: date
    description: Day of the installation
    x-column: INSTALL_DT
    x-unconfirmed: true
    example: '2026-05-14'
  quantity:
    type: number
    format: double
    minimum: 0
    description: Quantity, if it has no serial number
    x-column: QTY
    x-unconfirmed: true
    example: 1
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelAsset Entity Documentation

**Domain:** #api/v1/siebel-asset  
**Version:** v1.0.0

## Overview

Single product that a customer has, often with a serial number

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-AST1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Valve group hall A"` | Name that people see; the table in Siebel has no such column |
| `entityType` | `string` | Yes | Any | `"siebel_asset"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `assetNumber` | `string` | Yes | matches `\S` | `"AS-7001"` | Number of the asset |
| `serialNumber` | `string` | No | Any | `"VLV-20-0001"` | Number of this single piece |
| `productId` | `string` | Yes | Any | `"1-PRD1"` | Product |
| `accountId` | `string` | No | Any | `"1-ORG1"` | Account that has it |
| `contactId` | `string` | No | Any | `"1-CON1"` | Person who has it |
| `parentAssetId` | `string` | No | Any | `"1-AST1"` | Asset of which it is a part |
| `rootAssetId` | `string` | No | Any | `"1-AST1"` | Top of the hierarchy of assets |
| `warrantyId` | `string` | No | Any | `"1-WAR1"` | Warranty |
| `status` | `string` | No | `Active`, `Inactive`, `Defective`; default `"Active"` | `"Active"` | State of the asset |
| `installedDate` | `string` (date) | No | Valid date | `"2026-05-14"` | Day of the installation |
| `quantity` | `number` (double) | No | 0 or more | `1` | Quantity, if it has no serial number |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelAssetEntity` extends `BusinessModelItemEntityMetadata<SiebelAssetAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_ASSET` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.

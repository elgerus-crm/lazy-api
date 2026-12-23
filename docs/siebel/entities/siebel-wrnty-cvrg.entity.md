---
type: object
description: Conditions under which defects are repaired free of charge
x-table: S_WRNTY_CVRG
x-area: Service
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    x-column: ROW_ID
    example: 1-WAR1
  name:
    type: string
    pattern: \S
    description: Name that people see
    x-column: NAME
    x-unconfirmed: true
    example: Two years from the factory
  entityType:
    type: string
    description: Kind of entity
    example: siebel_wrnty_cvrg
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
  warrantyType:
    type: string
    description: What limits the warranty
    x-column: WRNTY_TYPE_CD
    x-unconfirmed: true
    enum:
      - Date
      - Usage
    default: Date
    example: Date
  durationMonths:
    type: integer
    minimum: 0
    description: Months after the installation
    x-column: DURATION
    x-unconfirmed: true
    example: 24
  providerId:
    type: string
    description: Organization that gives the warranty
    x-column: OU_ID
    x-unconfirmed: true
    x-references: siebel_org_ext
    example: 1-ORG3
  description:
    type: string
    description: What is covered
    x-column: DESC_TEXT
    x-unconfirmed: true
    example: Leaks and broken electronics
  createdAt:
    type: string
    format: date-time
    readOnly: true
    description: Creation date and time, assigned by the server
    x-column: CREATED
    example: '2026-01-15T09:30:00Z'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# SiebelWrntyCvrg Entity Documentation

**Domain:** #api/v1/siebel-wrnty-cvrg  
**Version:** v1.0.0

## Overview

Conditions under which defects are repaired free of charge

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"1-WAR1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Two years from the factory"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"siebel_wrnty_cvrg"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `warrantyType` | `string` | No | `Date`, `Usage`; default `"Date"` | `"Date"` | What limits the warranty |
| `durationMonths` | `integer` | No | 0 or more | `24` | Months after the installation |
| `providerId` | `string` | No | Any | `"1-ORG3"` | Organization that gives the warranty |
| `description` | `string` | No | Any | `"Leaks and broken electronics"` | What is covered |
| `createdAt` | `string` (date-time) | No | Valid date-time | `"2026-01-15T09:30:00Z"` | Creation date and time, assigned by the server |

### Model entity fields

The class `BusinessModelSiebelWrntyCvrgEntity` extends `BusinessModelItemEntityMetadata<SiebelWrntyCvrgAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `SIEBEL_WRNTY_CVRG` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.
- **`createdAt`:** Read-only. Clients cannot set it.

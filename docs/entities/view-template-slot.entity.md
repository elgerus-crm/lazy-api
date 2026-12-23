---
type: object
x-system: true
description: Table row that places a numbered slot in a page template
required:
  - id
  - name
  - entityType
  - attributes
  - template
  - slotNumber
  - row
  - column
  - columnSpan
properties:
  id:
    type: string
    example: account-view-template-1
  name:
    type: string
    example: Main data
  entityType:
    type: string
    description: Kind of entity
    example: view_template_slot
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  template:
    type: object
    description: Page template that has the slot
    required:
      - id
      - name
    properties:
      id:
        type: string
        example: account-view-template
      name:
        type: string
        example: Account View Template
  slotNumber:
    type: integer
    minimum: 1
    description: Number of the slot in its template
    example: 1
  row:
    type: integer
    minimum: 1
    description: Row of the slot
    example: 1
  column:
    type: integer
    minimum: 1
    description: First column of the slot
    example: 1
  columnSpan:
    type: integer
    minimum: 1
    description: Number of columns that the slot takes, out of 12
    example: 1
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# ViewTemplateSlot Entity Documentation

**Domain:** #api/v1/view-template-slot  
**Version:** v1.0.0

## Overview

Table row that places a numbered slot in a page template

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"account-view-template-1"` | - |
| `name` | `string` | Yes | Any | `"Main data"` | - |
| `entityType` | `string` | Yes | Any | `"view_template_slot"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `template` | `object` | Yes | Any | - | Page template that has the slot |
| `slotNumber` | `integer` | Yes | 1 or more | `1` | Number of the slot in its template |
| `row` | `integer` | Yes | 1 or more | `1` | Row of the slot |
| `column` | `integer` | Yes | 1 or more | `1` | First column of the slot |
| `columnSpan` | `integer` | Yes | 1 or more | `1` | Number of columns that the slot takes, out of 12 |

### Model entity fields

The class `BusinessModelViewTemplateSlotEntity` extends `BusinessModelItemEntityMetadata<ViewTemplateSlotAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `VIEW_TEMPLATE_SLOT` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

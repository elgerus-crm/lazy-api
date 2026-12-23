---
type: object
x-system: true
description: Table row that defines a part of a view
required:
  - id
  - name
  - entityType
  - attributes
  - view
  - uiElement
  - slotNumber
properties:
  id:
    type: string
    example: view-item-003
  name:
    type: string
    example: AccountDetails
  entityType:
    type: string
    description: Kind of entity
    example: view_item
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  view:
    type: object
    description: View that has the item
    required:
      - id
      - name
    properties:
      id:
        type: string
        example: account-view
      name:
        type: string
        example: Account View
  uiElement:
    type: object
    description: Element that draws the item
    required:
      - id
      - name
    properties:
      id:
        type: string
        example: ui-element-003
      name:
        type: string
        example: AccountDetailsPanel
  objectItem:
    type: string
    description: Id of the linked item in the business object; left out for the main item
    example: account-addresses
  openView:
    type: object
    description: View that opens a linked record; left out if its rows cannot be opened
    required:
      - id
      - name
    properties:
      id:
        type: string
        example: contact-main-view
      name:
        type: string
        example: Contact
  itemType:
    description: A form if left out
    allOf:
      - $ref: '#/components/schemas/ViewItemType'
  slotNumber:
    type: integer
    minimum: 1
    description: Number of the slot in the page template
    example: 1
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# ViewItem Entity Documentation

**Domain:** #api/v1/view-item  
**Version:** v1.0.0

## Overview

Table row that defines a part of a view

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"view-item-003"` | - |
| `name` | `string` | Yes | Any | `"AccountDetails"` | - |
| `entityType` | `string` | Yes | Any | `"view_item"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `view` | `object` | Yes | Any | - | View that has the item |
| `uiElement` | `object` | Yes | Any | - | Element that draws the item |
| `objectItem` | `string` | No | Any | `"account-addresses"` | Id of the linked item in the business object; left out for the main item |
| `openView` | `object` | No | Any | - | View that opens a linked record; left out if its rows cannot be opened |
| `itemType` | `unknown` | No | Any | - | A form if left out |
| `slotNumber` | `integer` | Yes | 1 or more | `1` | Number of the slot in the page template |

### Model entity fields

The class `BusinessModelViewItemEntity` extends `BusinessModelItemEntityMetadata<ViewItemAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `VIEW_ITEM` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

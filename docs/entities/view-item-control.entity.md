---
type: object
x-system: true
description: Table row that defines a control of a view item
required:
  - id
  - name
  - entityType
  - attributes
  - viewItem
  - attributeName
  - controlType
properties:
  id:
    type: string
    example: accountEmailTextBox
  name:
    type: string
    example: accountEmailTextBox
  entityType:
    type: string
    description: Kind of entity
    example: view_item_control
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  viewItem:
    type: object
    description: View item that has the control
    required:
      - id
      - name
    properties:
      id:
        type: string
        example: view-item-003
      name:
        type: string
        example: AccountDetails
  attributeName:
    type: string
    description: Entity attribute that the control edits
    example: email
  controlType:
    $ref: '#/components/schemas/ControlType'
  label:
    type: string
    description: Text next to the control; the attribute name if left out
    example: Email
  requiredLevel:
    $ref: '#/components/schemas/UiViewItemControlRequired'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# ViewItemControl Entity Documentation

**Domain:** #api/v1/view-item-control  
**Version:** v1.0.0

## Overview

Table row that defines a control of a view item

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"accountEmailTextBox"` | - |
| `name` | `string` | Yes | Any | `"accountEmailTextBox"` | - |
| `entityType` | `string` | Yes | Any | `"view_item_control"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `viewItem` | `object` | Yes | Any | - | View item that has the control |
| `attributeName` | `string` | Yes | Any | `"email"` | Entity attribute that the control edits |
| `controlType` | `ControlType` | Yes | `text`, `textarea`, `select`, `dropdown`, `checkbox`, `toggle`, `date`, `button` | `"text"` | Kind of control that edits an attribute |
| `label` | `string` | No | Any | `"Email"` | Text next to the control; the attribute name if left out |
| `requiredLevel` | `UiViewItemControlRequired` | No | `REQUIRED`, `RECOMMENDED` | `"REQUIRED"` | Requirement level for a UI view item control |

### Model entity fields

The class `BusinessModelViewItemControlEntity` extends `BusinessModelItemEntityMetadata<ViewItemControlAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `VIEW_ITEM_CONTROL` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

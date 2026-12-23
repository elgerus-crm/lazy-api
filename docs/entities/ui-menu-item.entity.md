---
type: object
description: Entry of the menu, which opens a view
required:
  - id
  - name
  - entityType
  - attributes
  - area
properties:
  id:
    type: string
    description: Id of the view
    example: account-list-view
  name:
    type: string
    example: Accounts
  entityType:
    type: string
    description: Kind of entity
    example: ui_menu_item
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  area:
    type: string
    description: Whether the view shows business data or a system table
    enum:
      - business
      - system
    example: business
  group:
    type: string
    description: Title in the menu under which the view is listed
    example: Sales
  recordViewId:
    type: string
    description: Id of the view that opens a record of this list, if there is one
    example: account-view
  model:
    type: object
    description: The other data model that has the view; left out for the model of the application
    required:
      - id
      - name
    properties:
      id:
        type: string
        example: siebel
      name:
        type: string
        example: Siebel
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# UiMenuItem Entity Documentation

**Domain:** #api/v1/ui-menu-item  
**Version:** v1.0.0

## Overview

Entry of the menu, which opens a view

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"account-list-view"` | Id of the view |
| `name` | `string` | Yes | Any | `"Accounts"` | - |
| `entityType` | `string` | Yes | Any | `"ui_menu_item"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `area` | `string` | Yes | `business`, `system` | `"business"` | Whether the view shows business data or a system table |
| `group` | `string` | No | Any | `"Sales"` | Title in the menu under which the view is listed |
| `recordViewId` | `string` | No | Any | `"account-view"` | Id of the view that opens a record of this list, if there is one |
| `model` | `object` | No | Any | - | The other data model that has the view; left out for the model of the application |

### Model entity fields

The class `BusinessModelUiMenuItemEntity` extends `UiEntity<UiMenuItemAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `UI_MENU_ITEM` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

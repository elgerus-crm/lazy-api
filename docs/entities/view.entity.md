---
type: object
x-system: true
description: Table row that defines a view
required:
  - id
  - name
  - entityType
  - attributes
  - viewUiTemplate
properties:
  id:
    type: string
    example: account-view
  name:
    type: string
    example: Account View
  entityType:
    type: string
    description: Kind of entity
    example: view
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  description:
    type: string
    description: Purpose of the view
    example: A view for editing the main data of an account
  object:
    type: object
    description: Business object that the view shows
    required:
      - id
      - name
    properties:
      id:
        type: string
        example: account-object
      name:
        type: string
        example: Account
  viewType:
    type: string
    description: Default layout for this entity view
    enum:
      - list
      - main
    example: main
  isInMenu:
    type: boolean
    description: Whether the menu shows the view; true if left out
    example: false
  menuGroup:
    type: string
    description: Title in the menu under which the view is listed; without a title if left out
    example: Sales
  viewUiTemplate:
    type: object
    description: Page template of the view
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
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# View Entity Documentation

**Domain:** #api/v1/view  
**Version:** v1.0.0

## Overview

Table row that defines a view

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"account-view"` | - |
| `name` | `string` | Yes | Any | `"Account View"` | - |
| `entityType` | `string` | Yes | Any | `"view"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `description` | `string` | No | Any | `"A view for editing the main data of an account"` | Purpose of the view |
| `object` | `object` | No | Any | - | Business object that the view shows |
| `viewType` | `string` | No | `list`, `main` | `"main"` | Default layout for this entity view |
| `isInMenu` | `boolean` | No | `true`, `false` | `false` | Whether the menu shows the view; true if left out |
| `menuGroup` | `string` | No | Any | `"Sales"` | Title in the menu under which the view is listed; without a title if left out |
| `viewUiTemplate` | `object` | Yes | Any | - | Page template of the view |

### Model entity fields

The class `BusinessModelViewEntity` extends `BusinessModelItemEntityMetadata<ViewAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `VIEW` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

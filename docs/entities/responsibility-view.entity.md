---
type: object
x-system: true
description: View that the users with a responsibility can open
required:
  - id
  - name
  - entityType
  - attributes
  - responsibilityId
  - viewId
properties:
  id:
    type: string
    example: sales-accounts
  name:
    type: string
    pattern: \S
    default: View access
    example: View access
  entityType:
    type: string
    description: Kind of entity
    example: responsibility_view
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  responsibilityId:
    type: string
    x-references: responsibility
    description: Id of the responsibility
    example: default-responsibility
  viewId:
    type: string
    x-choices: views
    description: Id of the view; for a view of another data model, with its id in front, such as `siebel/contact-list-view`
    example: account-list-view
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# ResponsibilityView Entity Documentation

**Domain:** #api/v1/responsibility-view  
**Version:** v1.0.0

## Overview

View that the users with a responsibility can open

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"sales-accounts"` | - |
| `name` | `string` | Yes | matches `\S`; default `"View access"` | `"View access"` | - |
| `entityType` | `string` | Yes | Any | `"responsibility_view"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `responsibilityId` | `string` | Yes | Any | `"default-responsibility"` | Id of the responsibility |
| `viewId` | `string` | Yes | Any | `"account-list-view"` | Id of the view; for a view of another data model, with its id in front, such as `siebel/contact-list-view` |

### Model entity fields

The class `BusinessModelResponsibilityViewEntity` extends `BusinessModelItemEntityMetadata<ResponsibilityViewAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `RESPONSIBILITY_VIEW` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

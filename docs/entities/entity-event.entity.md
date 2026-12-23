---
type: object
x-system: true
description: Table row that says when a rule runs
required:
  - id
  - name
  - entityType
  - attributes
  - targetEntity
  - uiEvents
  - event
  - rule
  - order
properties:
  id:
    type: string
    example: account-credit-limit
  name:
    type: string
    example: Check credit limit
  entityType:
    type: string
    description: Kind of entity
    example: entity_event
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  targetEntity:
    type: string
    description: Entity type that the rule checks
    example: account
  targetField:
    type: string
    description: Runs the rule only for this field; left out for the whole entity
    example: creditLimit
  uiEvents:
    type: array
    description: UI events that run the rule; empty if it runs only when saving
    items:
      $ref: '#/components/schemas/UiEventType'
  event:
    $ref: '#/components/schemas/EntityEventType'
  rule:
    type: string
    description: Name of the rule in the code
    example: creditNeedsActiveAccount
  order:
    type: integer
    description: Rules with a lower number run first
    example: 10
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# EntityEvent Entity Documentation

**Domain:** #api/v1/entity-event  
**Version:** v1.0.0

## Overview

Table row that says when a rule runs

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"account-credit-limit"` | - |
| `name` | `string` | Yes | Any | `"Check credit limit"` | - |
| `entityType` | `string` | Yes | Any | `"entity_event"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `targetEntity` | `string` | Yes | Any | `"account"` | Entity type that the rule checks |
| `targetField` | `string` | No | Any | `"creditLimit"` | Runs the rule only for this field; left out for the whole entity |
| `uiEvents` | array of `UiEventType` | Yes | Any | - | UI events that run the rule; empty if it runs only when saving |
| `event` | `EntityEventType` | Yes | `validate`, `change`, `submit`, `save` | `"validate"` | Business event that runs rules |
| `rule` | `string` | Yes | Any | `"creditNeedsActiveAccount"` | Name of the rule in the code |
| `order` | `integer` | Yes | Any | `10` | Rules with a lower number run first |

### Model entity fields

The class `BusinessModelEntityEventEntity` extends `BusinessModelItemEntityMetadata<EntityEventAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `ENTITY_EVENT` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

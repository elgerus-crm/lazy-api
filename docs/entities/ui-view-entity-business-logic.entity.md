---
type: object
description: A rule for an attribute, and the UI events that run it
required:
  - id
  - name
  - entityType
  - attributes
  - events
  - uiEvents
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
    example: ui_view_entity_business_logic
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  events:
    type: array
    description: Business events that the UI events stand for
    items:
      $ref: '#/components/schemas/EntityEventType'
  uiEvents:
    type: array
    description: A page sends only these UI events to the events endpoint
    items:
      $ref: '#/components/schemas/UiEventType'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# UiViewEntityBusinessLogic Entity Documentation

**Domain:** #api/v1/ui-view-entity-business-logic  
**Version:** v1.0.0

## Overview

A rule for an attribute, and the UI events that run it

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"account-credit-limit"` | - |
| `name` | `string` | Yes | Any | `"Check credit limit"` | - |
| `entityType` | `string` | Yes | Any | `"ui_view_entity_business_logic"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `events` | array of `EntityEventType` | Yes | Any | - | Business events that the UI events stand for |
| `uiEvents` | array of `UiEventType` | Yes | Any | - | A page sends only these UI events to the events endpoint |

### Model entity fields

The class `BusinessModelUiViewEntityBusinessLogicEntity` extends `UiEntity<UiViewEntityBusinessLogicAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `UI_VIEW_ENTITY_BUSINESS_LOGIC` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

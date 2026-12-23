---
type: object
description: UI view entity data
required:
  - id
  - name
  - entityType
  - attributes
  - value
  - type
  - businessLogic
properties:
  id:
    type: string
    example: customer-view
  name:
    type: string
    example: attribute name
  entityType:
    type: string
    description: Kind of entity
    example: ui_view_entity_attributes
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  value:
    type: string
    example: anything can come here
  type:
    $ref: '#/components/schemas/UiViewEntityAttributesTypes'
  choices:
    type: array
    description: Options of a select field. A list row contains only the chosen one
    items:
      $ref: '#/components/schemas/UiViewEntityAttributeChoices'
  hasMoreChoices:
    type: boolean
    description: Whether `choices` leaves some out, so that the user has to search for them
    example: false
  businessLogic:
    type: array
    items:
      $ref: '#/components/schemas/UiViewEntityBusinessLogic'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# UiViewEntityAttributes Entity Documentation

**Domain:** #api/v1/ui-view-entity-attributes  
**Version:** v1.0.0

## Overview

UI view entity data

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"customer-view"` | - |
| `name` | `string` | Yes | Any | `"attribute name"` | - |
| `entityType` | `string` | Yes | Any | `"ui_view_entity_attributes"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `value` | `string` | Yes | Any | `"anything can come here"` | - |
| `type` | `UiViewEntityAttributesTypes` | Yes | `string`, `single-select`, `multi-select`, `number`, `boolean`, `lookup` | - | - |
| `choices` | array of [UiViewEntityAttributeChoices](ui-view-entity-attribute-choices.entity.md) | No | Any | - | Options of a select field. A list row contains only the chosen one |
| `hasMoreChoices` | `boolean` | No | `true`, `false` | `false` | Whether `choices` leaves some out, so that the user has to search for them |
| `businessLogic` | array of [UiViewEntityBusinessLogic](ui-view-entity-business-logic.entity.md) | Yes | Any | - | - |

### Model entity fields

The class `BusinessModelUiViewEntityAttributesEntity` extends `UiEntity<UiViewEntityAttributesAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `UI_VIEW_ENTITY_ATTRIBUTES` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

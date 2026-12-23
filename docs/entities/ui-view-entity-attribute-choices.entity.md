---
type: object
description: UI view choices
required:
  - id
  - name
  - entityType
  - attributes
  - label
  - isVisible
  - isInactive
properties:
  id:
    type: string
    example: key
  name:
    type: string
    example: val
  entityType:
    type: string
    description: Kind of entity
    example: ui_view_entity_attribute_choices
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  label:
    type: string
    example: Value
  isInactive:
    type: boolean
    example: false
  isVisible:
    type: boolean
    example: true
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# UiViewEntityAttributeChoices Entity Documentation

**Domain:** #api/v1/ui-view-entity-attribute-choices  
**Version:** v1.0.0

## Overview

UI view choices

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"key"` | - |
| `name` | `string` | Yes | Any | `"val"` | - |
| `entityType` | `string` | Yes | Any | `"ui_view_entity_attribute_choices"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `label` | `string` | Yes | Any | `"Value"` | - |
| `isInactive` | `boolean` | Yes | `true`, `false` | `false` | - |
| `isVisible` | `boolean` | Yes | `true`, `false` | `true` | - |

### Model entity fields

The class `BusinessModelUiViewEntityAttributeChoicesEntity` extends `UiEntity<UiViewEntityAttributeChoicesAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `UI_VIEW_ENTITY_ATTRIBUTE_CHOICES` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

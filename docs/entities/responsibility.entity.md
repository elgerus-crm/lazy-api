---
type: object
x-system: true
description: Responsibility that a user has. It decides which views the user can open
required:
  - id
  - name
  - entityType
  - attributes
properties:
  id:
    type: string
    example: default-responsibility
  name:
    type: string
    pattern: \S
    example: Default responsibility
  entityType:
    type: string
    description: Kind of entity
    example: responsibility
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  description:
    type: string
    description: What it is for
  hasAllViews:
    type: boolean
    description: Whether its users can open every view; otherwise only those of `ResponsibilityView`
    example: true
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Responsibility Entity Documentation

**Domain:** #api/v1/responsibility  
**Version:** v1.0.0

## Overview

Responsibility that a user has. It decides which views the user can open

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"default-responsibility"` | - |
| `name` | `string` | Yes | matches `\S` | `"Default responsibility"` | - |
| `entityType` | `string` | Yes | Any | `"responsibility"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `description` | `string` | No | Any | - | What it is for |
| `hasAllViews` | `boolean` | No | `true`, `false` | `true` | Whether its users can open every view; otherwise only those of `ResponsibilityView` |

### Model entity fields

The class `BusinessModelResponsibilityEntity` extends `BusinessModelItemEntityMetadata<ResponsibilityAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `RESPONSIBILITY` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

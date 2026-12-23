---
type: object
x-system: true
description: What a user may do. Only the role `administrator` gives rights
required:
  - id
  - name
  - entityType
  - attributes
properties:
  id:
    type: string
    example: administrator
  name:
    type: string
    pattern: \S
    example: Administrator
  entityType:
    type: string
    description: Kind of entity
    example: role
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  description:
    type: string
    description: What it is for
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Role Entity Documentation

**Domain:** #api/v1/role  
**Version:** v1.0.0

## Overview

What a user may do. Only the role `administrator` gives rights

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"administrator"` | - |
| `name` | `string` | Yes | matches `\S` | `"Administrator"` | - |
| `entityType` | `string` | Yes | Any | `"role"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `description` | `string` | No | Any | - | What it is for |

### Model entity fields

The class `BusinessModelRoleEntity` extends `BusinessModelItemEntityMetadata<RoleAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `ROLE` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

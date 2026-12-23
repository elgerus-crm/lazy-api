---
type: object
x-system: true
description: Organization that users and records belong to. Organizations form a tree
required:
  - id
  - name
  - entityType
  - attributes
properties:
  id:
    type: string
    example: default-organization
  name:
    type: string
    pattern: \S
    example: Default organization
  entityType:
    type: string
    description: Kind of entity
    example: organization
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  description:
    type: string
    description: What it is for
  parentOrganizationId:
    type: string
    x-references: organization
    description: Id of the organization above this one, whose users also see the records of this one
    example: default-organization
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Organization Entity Documentation

**Domain:** #api/v1/organization  
**Version:** v1.0.0

## Overview

Organization that users and records belong to. Organizations form a tree

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"default-organization"` | - |
| `name` | `string` | Yes | matches `\S` | `"Default organization"` | - |
| `entityType` | `string` | Yes | Any | `"organization"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `description` | `string` | No | Any | - | What it is for |
| `parentOrganizationId` | `string` | No | Any | `"default-organization"` | Id of the organization above this one, whose users also see the records of this one |

### Model entity fields

The class `BusinessModelOrganizationEntity` extends `BusinessModelItemEntityMetadata<OrganizationAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `ORGANIZATION` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

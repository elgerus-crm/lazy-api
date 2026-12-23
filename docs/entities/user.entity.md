---
type: object
description: Person who may sign in
required:
  - id
  - name
  - entityType
  - attributes
  - login
  - role
properties:
  id:
    type: string
    description: The number of the GitHub account, which never changes, after `github_`
    pattern: ^github_[0-9]+$
    example: github_583231
  name:
    type: string
    example: The Octocat
  entityType:
    type: string
    description: Kind of entity
    example: user
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  login:
    type: string
    description: GitHub username when the user was added
    example: octocat
  role:
    $ref: '#/components/schemas/UserRole'
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# User Entity Documentation

**Domain:** #api/v1/user  
**Version:** v1.0.0

## Overview

Person who may sign in

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | matches `^github_[0-9]+$` | `"github_583231"` | The number of the GitHub account, which never changes, after `github_` |
| `name` | `string` | Yes | Any | `"The Octocat"` | - |
| `entityType` | `string` | Yes | Any | `"user"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `login` | `string` | Yes | Any | `"octocat"` | GitHub username when the user was added |
| `role` | `UserRole` | Yes | `user`, `administrator` | `"user"` | Only administrators may manage the system tables |

### Model entity fields

The class `BusinessModelUserEntity` extends `BusinessModelItemEntityMetadata<UserAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `USER` | Yes |

## Public methods

None.

## Business Rules

None defined in `openapi.yaml`.

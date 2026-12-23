---
type: object
description: Person who works for the own company; owner of records. Not the same as a user who signs in
x-area: Company
x-based-on:
  - Salesforce User
  - Dynamics 365 User
  - HubSpot User
  - Odoo hr.employee
  - ERPNext Employee
  - Siebel Employee (S_EMP_PER and S_CONTACT)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - email
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: emp_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Morgan Vidal
  entityType:
    type: string
    description: Kind of entity
    example: employee
  attributes:
    type: object
    description: Additional values without a field of their own
    additionalProperties: true
  ownerOrganizationId:
    type: string
    readOnly: true
    description: Id of the organization that owns the record; the server sets it
    default: default-organization
    example: default-organization
  email:
    type: string
    format: email
    description: Business email address
    example: morgan@example.com
  jobTitle:
    type: string
    description: Title of the job
    example: General manager
  department:
    type: string
    description: Part of the company
    enum:
      - management
      - sales
      - marketing
      - service
      - purchasing
      - logistics
      - finance
      - projects
    example: management
  phone:
    type: string
    description: Business phone number
    example: +34 600 200 001
  managerId:
    type: string
    description: Employee to whom this one reports
    x-references: employee
    example: emp_1
  isActive:
    type: boolean
    default: true
    description: Whether the person still works here
    example: true
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# Employee Entity Documentation

**Domain:** #api/v1/employee  
**Version:** v1.0.0

## Overview

Person who works for the own company; owner of records. Not the same as a user who signs in

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"emp_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Morgan Vidal"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"employee"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `email` | `string` (email) | Yes | Valid email | `"morgan@example.com"` | Business email address |
| `jobTitle` | `string` | No | Any | `"General manager"` | Title of the job |
| `department` | `string` | No | `management`, `sales`, `marketing`, `service`, `purchasing`, `logistics`, `finance`, `projects` | `"management"` | Part of the company |
| `phone` | `string` | No | Any | `"+34 600 200 001"` | Business phone number |
| `managerId` | `string` | No | Any | `"emp_1"` | Employee to whom this one reports |
| `isActive` | `boolean` | No | `true`, `false`; default `true` | `true` | Whether the person still works here |

### Model entity fields

The class `BusinessModelEmployeeEntity` extends `BusinessModelItemEntityMetadata<EmployeeAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `EMPLOYEE` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.

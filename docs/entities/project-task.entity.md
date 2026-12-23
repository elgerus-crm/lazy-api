---
type: object
description: Part of the work in a project
x-area: Projects
x-based-on:
  - HubSpot Task
  - Odoo project.task
  - ERPNext Task
  - Siebel Activity (S_EVT_ACT)
required:
  - id
  - name
  - entityType
  - attributes
  - ownerOrganizationId
  - projectId
  - status
  - priority
properties:
  id:
    type: string
    description: Unique identifier, assigned by the server
    example: tsk_1
  name:
    type: string
    pattern: \S
    description: Name that people see
    example: Install the sensors
  entityType:
    type: string
    description: Kind of entity
    example: project_task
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
  projectId:
    type: string
    description: Project that has the task
    x-references: project
    example: prj_1
  assigneeId:
    type: string
    description: Employee who does the work
    x-references: employee
    example: emp_3
  status:
    type: string
    description: State of the task
    enum:
      - open
      - in progress
      - review
      - completed
      - cancelled
    default: open
    example: completed
  priority:
    $ref: '#/components/schemas/Priority'
  startDate:
    type: string
    format: date
    description: First day
    example: '2026-05-28'
  dueDate:
    type: string
    format: date
    description: Last day
    example: '2026-05-29'
  estimatedHours:
    type: number
    format: double
    minimum: 0
    description: Planned hours
    example: 16
  actualHours:
    type: number
    format: double
    minimum: 0
    description: Hours until now
    example: 16
  progressPercent:
    type: number
    format: double
    minimum: 0
    maximum: 100
    description: How much is done
    example: 100
  description:
    type: string
    description: What must be done
    example: With mounting plate
---

<!-- Generated from openapi.yaml by `npm run generate`. Do not edit. -->

# ProjectTask Entity Documentation

**Domain:** #api/v1/project-task  
**Version:** v1.0.0

## Overview

Part of the work in a project

## Properties

### API properties

| Property | Type | Required | Possible values | Example | Description |
| --- | --- | --- | --- | --- | --- |
| `id` | `string` | Yes | Any | `"tsk_1"` | Unique identifier, assigned by the server |
| `name` | `string` | Yes | matches `\S` | `"Install the sensors"` | Name that people see |
| `entityType` | `string` | Yes | Any | `"project_task"` | Kind of entity |
| `attributes` | `object` | Yes | Any | - | Additional values without a field of their own |
| `ownerOrganizationId` | `string` | Yes | default `"default-organization"` | `"default-organization"` | Id of the organization that owns the record; the server sets it |
| `projectId` | `string` | Yes | Any | `"prj_1"` | Project that has the task |
| `assigneeId` | `string` | No | Any | `"emp_3"` | Employee who does the work |
| `status` | `string` | Yes | `open`, `in progress`, `review`, `completed`, `cancelled`; default `"open"` | `"completed"` | State of the task |
| `priority` | `Priority` | Yes | `low`, `normal`, `high`, `urgent`; default `"normal"` | `"normal"` | How urgent something is |
| `startDate` | `string` (date) | No | Valid date | `"2026-05-28"` | First day |
| `dueDate` | `string` (date) | No | Valid date | `"2026-05-29"` | Last day |
| `estimatedHours` | `number` (double) | No | 0 or more | `16` | Planned hours |
| `actualHours` | `number` (double) | No | 0 or more | `16` | Hours until now |
| `progressPercent` | `number` (double) | No | 0 to 100 | `100` | How much is done |
| `description` | `string` | No | Any | `"With mounting plate"` | What must be done |

### Model entity fields

The class `BusinessModelProjectTaskEntity` extends `BusinessModelItemEntityMetadata<ProjectTaskAttributeName>` and inherits its fields and methods. Values other than `id` and `name` are stored in `attributes`; read them with `get(name)`. Only what the class adds is listed here.

| Field | TypeScript type | Required |
| --- | --- | --- |
| `entityType` | `PROJECT_TASK` | Yes |

## Public methods

None.

## Business Rules

- **`ownerOrganizationId`:** Read-only. Clients cannot set it.

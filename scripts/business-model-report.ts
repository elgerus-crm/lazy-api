import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { load } from 'js-yaml';
import { z } from 'zod';

import { toSnakeCase } from '../src/model/metadata/general/entity-type.ts';
import { toKebabCase } from './entity-generator.ts';

const PropertySchema = z.looseObject({
  description: z.string().optional(),
  'x-references': z.string().optional(),
});

const EntitySchema = z.looseObject({
  description: z.string().default(''),
  'x-area': z.string().optional(),
  'x-based-on': z.array(z.string()).default([]),
  required: z.array(z.string()).default([]),
  properties: z.record(z.string(), PropertySchema).default({}),
});

const SpecSchema = z.object({
  components: z.object({ schemas: z.record(z.string(), z.unknown()) }),
});

const NamedSchema = z.object({ id: z.string(), name: z.string() });
const ObjectsSchema = z.array(NamedSchema.extend({ main: z.string() }));
const ViewsSchema = z.array(
  NamedSchema.extend({
    object: NamedSchema.optional(),
    viewUiTemplate: NamedSchema,
    isInMenu: z.boolean().default(true),
  }),
);
const SlotsSchema = z.array(
  z.object({
    name: z.string(),
    template: NamedSchema,
    slotNumber: z.number(),
    row: z.number(),
    columnSpan: z.number(),
  }),
);

interface IReference {
  field: string;
  target: string;
  isRequired: boolean;
}

interface IEntity {
  name: string;
  type: string;
  area: string;
  description: string;
  basedOn: string[];
  fieldCount: number;
  references: IReference[];
}

export interface IReportInput {
  spec: unknown;
  objects: unknown;
  views: unknown;
  slots: unknown;
}

/** The order of the areas in the report. An area that is not listed comes last. */
const AREAS = [
  'Customers',
  'Marketing',
  'Sales',
  'Service',
  'Products',
  'Purchasing',
  'Inventory',
  'Finance',
  'Projects',
  'Company',
];

/** Fields that every entity has, so counting them says nothing. */
const COMMON_FIELDS: ReadonlySet<string> = new Set(['id', 'name', 'entityType', 'attributes']);

/** The text explains differences that the names of the counterparts do not show. */
const SIEBEL = `The names in brackets in the column "Based on" are the Siebel tables. Siebel differs from this model in
these points:

| Topic | Siebel | This model |
| --- | --- | --- |
| People and companies | Accounts, contacts, employees and positions are all parties, with the shared table \`S_PARTY\` | An entity for each; there is no shared one |
| Orders | Sales, service and purchase orders and returns are in \`S_ORDER\`, with a type | Sales and purchase orders are two entities; there are no service orders or returns |
| Employees | An employee is a contact with more fields | An entity of its own |
| Lines of an opportunity | Revenue records in \`S_REVN\` | Lines, as in the other documents |
| Project tasks | Activities | An entity of its own, with hours and progress |
| Accounts of an asset | Several accounts, contacts and employees | One account and one contact |

Not included: positions, territories, households, access groups, revenue forecasts, warranty claims, work orders and the
industry models, such as insurance or vehicles.`;

const SOURCES = `The column "Based on" names the nearest counterpart in each product. It is a guide for people who know that product, not
a complete mapping of fields.

- Dynamics 365, in the Microsoft Common Data Model:
  [sales](https://learn.microsoft.com/en-us/common-data-model/schema/core/applicationcommon/foundationcommon/crmcommon/sales/overview)
  and [customers and service](https://learn.microsoft.com/en-us/common-data-model/schema/core/applicationcommon/foundationcommon/crmcommon/overview)
- Siebel: [Data Model Reference](https://docs.oracle.com/cd/F26413_61/books/DMR/index.html) by Oracle, January 2020
- HubSpot: [CRM objects](https://developers.hubspot.com/docs/api-reference/latest/crm/understanding-the-crm.md)
- ERPNext: [concepts](https://docs.frappe.io/erpnext/concepts-and-terms) and
  [source code](https://github.com/frappe/erpnext/tree/develop/erpnext)
- Odoo: [source code](https://github.com/odoo/odoo/tree/17.0/addons)
- Salesforce: [Sales Cloud data model](https://architect.salesforce.com/diagrams/data-models/sales-cloud/sales-cloud-overview).
  The page could not be opened by the tool that collected the sources, so only the names of the objects were compared.`;

function toTable(headers: string[], rows: string[][]): string {
  return [headers, headers.map(() => '---'), ...rows]
    .map((cells) => `| ${cells.map((cell) => cell.replaceAll('|', '\\|') || '-').join(' | ')} |`)
    .join('\n');
}

function readEntities(spec: unknown): IEntity[] {
  const entities = Object.entries(SpecSchema.parse(spec).components.schemas).flatMap(
    ([name, value]): IEntity[] => {
      const parsed = EntitySchema.safeParse(value);
      const area = parsed.data?.['x-area'];
      if (!parsed.success || area === undefined) return [];
      const { description, required, properties } = parsed.data;
      return [
        {
          name,
          type: toSnakeCase(name),
          area,
          description,
          basedOn: parsed.data['x-based-on'],
          fieldCount: Object.keys(properties).filter((field) => !COMMON_FIELDS.has(field)).length,
          references: Object.entries(properties).flatMap(([field, property]) => {
            const target = property['x-references'];
            return target === undefined
              ? []
              : [{ field, target, isRequired: required.includes(field) }];
          }),
        },
      ];
    },
  );
  const rank = ({ area }: IEntity): number => {
    const index = AREAS.indexOf(area);
    return index === -1 ? AREAS.length : index;
  };
  return entities.toSorted((left, right) => rank(left) - rank(right));
}

/** Shows the entities of an area and the entities of other areas to which they refer. */
function renderDiagram(entities: IEntity[]): string {
  const lines = entities.flatMap(({ type, references }) =>
    references.map(
      ({ field, target, isRequired }) =>
        `    ${target} ${isRequired ? '||' : '|o'}--o{ ${type} : ${field}`,
    ),
  );
  const linked = new Set(
    entities.flatMap(({ type, references }) =>
      references.length === 0 ? [] : [type, ...references.map(({ target }) => target)],
    ),
  );
  const alone = entities.filter(({ type }) => !linked.has(type)).map(({ type }) => `    ${type}`);
  return ['```mermaid', 'erDiagram', ...alone, ...lines, '```'].join('\n');
}

/** Describes the business entities, their pages and their origin from `openapi.yaml` and the tables. */
export function renderBusinessModelReport(input: IReportInput): string {
  const entities = readEntities(input.spec);
  const objects = ObjectsSchema.parse(input.objects);
  const views = ViewsSchema.parse(input.views);
  const slots = SlotsSchema.parse(input.slots);
  const areas = [...new Set(entities.map(({ area }) => area))];
  const getEntityOf = (objectId: string | undefined): string | undefined =>
    objects.find(({ id }) => id === objectId)?.main;
  const viewsOf = (type: string): typeof views =>
    views.filter(({ object }) => getEntityOf(object?.id) === type);
  const inArea = (area: string): IEntity[] => entities.filter((entity) => entity.area === area);
  const referenceCount = entities.reduce((sum, { references }) => sum + references.length, 0);

  const sections = areas.map((area) => {
    const rows = inArea(area).map(({ name, description, fieldCount, basedOn }) => [
      `[${name}](entities/${toKebabCase(name)}.entity.md)`,
      description,
      String(fieldCount),
      basedOn.join('<br>'),
    ]);
    return `### ${area}

${toTable(['Entity', 'Purpose', 'Own fields', 'Based on'], rows)}

${renderDiagram(inArea(area))}`;
  });

  const pages = entities.map(({ name, type }) => [
    name,
    viewsOf(type)
      .map(({ id, isInMenu }) => `\`${id}\`${isInMenu ? ' (menu)' : ''}`)
      .join('<br>'),
    [...new Set(viewsOf(type).map(({ viewUiTemplate }) => `\`${viewUiTemplate.id}\``))].join(
      '<br>',
    ),
  ]);

  const businessTypes = new Set(entities.map(({ type }) => type));
  const templates = new Map<string, number>();
  for (const { object, viewUiTemplate } of views) {
    if (!businessTypes.has(getEntityOf(object?.id) ?? '')) continue;
    templates.set(viewUiTemplate.id, (templates.get(viewUiTemplate.id) ?? 0) + 1);
  }
  const templateRows = [...templates].map(([id, count]) => [
    `\`${id}\``,
    String(count),
    slots
      .filter(({ template }) => template.id === id)
      .toSorted((left, right) => left.slotNumber - right.slotNumber)
      .map(
        ({ slotNumber, name, row, columnSpan }) =>
          `${slotNumber}. ${name} (row ${row}, ${columnSpan} of 12)`,
      )
      .join('<br>'),
  ]);

  return `# Business model report

This report is generated from \`openapi.yaml\` and the tables in \`examples/\`. Do not edit it; run
\`npm run report:business-model\`.

## Resume

The model has **${entities.length} entities** in ${areas.length} areas, with ${referenceCount} references between them. It combines
what Salesforce, Dynamics 365, HubSpot, Siebel, Odoo and ERPNext have in common.

- **Selling:** a campaign brings a lead. A good lead becomes an account, a contact and an opportunity. The opportunity
  leads to a quote, the quote to a sales order, and the order to deliveries, invoices and payments.
- **Buying:** a purchase order goes to a supplier. Its goods arrive as stock movements, and the supplier sends an
  invoice.
- **After the sale:** the installed products are assets. Contracts, entitlements, support cases, activities and
  projects belong to the same account.
- **Accounts** are customers, prospects, suppliers and partners. The field \`accountType\` tells them apart.
- **Documents** (opportunity, quote, sales order, purchase order and invoice) have lines, each with a product.
- **Employees** own records. They are not the users who sign in.
- **Amounts** are stored, not calculated. The example rows add up, but the server does not check this.

## Entities by area

In the diagrams, \`||\` marks a required reference and \`|o\` an optional one.

${sections.join('\n\n')}

## Pages and endpoints

Every entity uses the same endpoints. They need the id of a view from the table below:

${toTable(
  ['Request', 'Purpose'],
  [
    ['`GET /api/v1/view/{viewId}/records`', 'List, filter and page the records'],
    ['`GET /api/v1/view/{viewId}`', 'Empty record with its default values'],
    ['`POST /api/v1/view/{viewId}`', 'Create a record'],
    ['`GET /api/v1/view/{viewId}/{entityId}`', 'Read a record with its linked lists'],
    ['`PUT /api/v1/view/{viewId}/{entityId}`', 'Change a record'],
    ['`POST /api/v1/view/{viewId}/{entityId}/events`', 'Check values before they are saved'],
  ],
)}

${toTable(['Entity', 'Views', 'Templates'], pages)}

## Page templates

${toTable(['Template', 'Views', 'Slots'], templateRows)}

## Siebel

${SIEBEL}

## Sources

${SOURCES}
`;
}

/** Reads the files that the report describes. */
export async function readReportInput(rootDirectory: string): Promise<IReportInput> {
  const read = (file: string): Promise<string> => readFile(path.join(rootDirectory, file), 'utf8');
  const [spec, objects, views, slots] = await Promise.all([
    read('openapi.yaml'),
    read('examples/business_model_object.json'),
    read('examples/view.json'),
    read('examples/view_template_slot.json'),
  ]);
  return {
    spec: load(spec),
    objects: JSON.parse(objects) as unknown,
    views: JSON.parse(views) as unknown,
    slots: JSON.parse(slots) as unknown,
  };
}

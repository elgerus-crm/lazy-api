import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { load } from 'js-yaml';
import { z } from 'zod';

import { toSnakeCase } from '../src/model/metadata/general/entity-type.ts';
import { toKebabCase } from './entity-generator.ts';

const PropertySchema = z.looseObject({
  description: z.string().optional(),
  'x-column': z.string().optional(),
  'x-unconfirmed': z.boolean().default(false),
  'x-references': z.string().optional(),
});

const SiebelSchema = z.object({
  components: z.object({
    schemas: z.record(
      z.string(),
      z.looseObject({
        description: z.string(),
        'x-table': z.string(),
        'x-area': z.string(),
        required: z.array(z.string()),
        properties: z.record(z.string(), PropertySchema),
      }),
    ),
  }),
});

const SharedSchema = z.object({
  components: z.object({
    schemas: z.record(z.string(), z.looseObject({ 'x-based-on': z.array(z.string()).default([]) })),
  }),
});

export interface ISiebelReportInput {
  siebel: unknown;
  /** The model of the application, whose entities name their counterparts in Siebel. */
  shared: unknown;
}

function toTable(headers: string[], rows: string[][]): string {
  return [headers, headers.map(() => '---'), ...rows]
    .map((cells) => `| ${cells.map((cell) => cell.replaceAll('|', '\\|') || '-').join(' | ')} |`)
    .join('\n');
}

/** Entities of the application by the Siebel table that they name in `x-based-on`. */
function findCounterparts(shared: unknown): Map<string, string[]> {
  const counterparts = new Map<string, string[]>();
  for (const [name, entity] of Object.entries(SharedSchema.parse(shared).components.schemas)) {
    const siebel = entity['x-based-on'].filter((source) => source.startsWith('Siebel '));
    for (const table of new Set(siebel.flatMap((source) => source.match(/S_[A-Z_]+/g) ?? []))) {
      counterparts.set(table, [...(counterparts.get(table) ?? []), name]);
    }
  }
  return counterparts;
}

/** Describes the Siebel model from its schemas. */
export function renderSiebelReport({ siebel, shared }: ISiebelReportInput): string {
  const { schemas } = SiebelSchema.parse(siebel).components;
  const tables = Object.entries(schemas).map(([name, schema]) => {
    const columns = Object.entries(schema.properties).flatMap(([field, property]) => {
      const column = property['x-column'];
      return column === undefined
        ? []
        : [
            {
              column,
              field,
              description: property.description ?? '',
              isUnconfirmed: property['x-unconfirmed'],
              target: property['x-references'],
              isRequired: schema.required.includes(field),
            },
          ];
    });
    return { name, type: toSnakeCase(name), table: schema['x-table'], schema, columns };
  });
  const tableOf = new Map(tables.map(({ type, table }) => [type, table]));
  const getTable = (type: string): string => tableOf.get(type) ?? type;
  const areas = [...new Set(tables.map(({ schema }) => schema['x-area']))];
  const counterparts = findCounterparts(shared);
  const columns = tables.flatMap((table) => table.columns);
  const unconfirmed = columns.filter(({ isUnconfirmed }) => isUnconfirmed).length;
  const references = columns.filter(({ target }) => target !== undefined).length;

  const sections = areas.map((area) => {
    const inArea = tables.filter(({ schema }) => schema['x-area'] === area);
    const links = inArea.flatMap((table) =>
      table.columns.flatMap(({ column, target, isRequired }) =>
        target === undefined
          ? []
          : [`    ${getTable(target)} ${isRequired ? '||' : '|o'}--o{ ${table.table} : ${column}`],
      ),
    );
    const linked = new Set(links.flatMap((link) => link.match(/S_[A-Z_]+(?= )/g) ?? []));
    const alone = inArea
      .filter(({ table }) => !linked.has(table))
      .map(({ table }) => `    ${table}`);
    const rows = inArea.map(({ name, table, schema }) => [
      `\`${table}\``,
      `[${name}](entities/${toKebabCase(name)}.entity.md)`,
      schema.description,
      (counterparts.get(table) ?? []).join(', '),
    ]);
    const details = inArea.map(
      (table) => `<details>
<summary>Columns of ${table.table}</summary>

${toTable(
  ['Column', 'Field', 'Refers to', 'Description'],
  table.columns.map(({ column, field, target, description, isUnconfirmed }) => [
    `\`${column}\`${isUnconfirmed ? ' (?)' : ''}`,
    `\`${field}\``,
    target === undefined ? '' : `\`${getTable(target)}\``,
    description,
  ]),
)}

</details>`,
    );
    return `## ${area}

${toTable(['Table', 'Class', 'Purpose', 'In the model of the application'], rows)}

\`\`\`mermaid
erDiagram
${[...alone, ...links].join('\n')}
\`\`\`

${details.join('\n\n')}`;
  });

  return `# Siebel data model report

This report is generated from \`models/siebel/openapi.yaml\`. Do not edit it; run \`npm run report:siebel\`.

## Resume

This is a model of its own, with **${tables.length} tables** in ${areas.length} areas and ${references} references. It does not share
records with the model of the application, which the
[business model report](../business-model-report.md) describes.

- **Parties:** accounts, contacts, positions, business units and households are all parties. Their tables extend
  \`S_PARTY\`, and \`PAR_ROW_ID\` leads to the row there.
- **Selling:** a source brings a lead, which becomes an opportunity with revenues. A quote and an order follow.
- **Orders:** sales, service and purchase orders and returns are in one table. \`S_ORDER_TYPE\` tells them apart.
- **Service:** an asset is a product at a customer. An agreement gives entitlements, and a service request uses them.
- **Inventory:** only transactions change the quantity of a product at a location.
- **Positions:** opportunities and accounts belong to a position, not to a person.

## How sure the names are

Oracle's Data Model Reference names the tables and their relationships, but does not list all columns. **${unconfirmed} of ${columns.length}
columns** do not appear in the pages that were checked. They are marked with (?) and come from general knowledge of
Siebel. Compare them with the "Tables Report" of a Siebel system before you use them for an integration. Lists of values,
such as states and priorities, are examples too, because each company sets its own.

In the diagrams, \`||\` marks a required reference and \`|o\` an optional one.

${sections.join('\n\n')}

## Pages and endpoints

Each table has a list and a page for one row. Their addresses begin with \`/model/siebel/view/\`, and those of the
endpoints with \`/api/v1/model/siebel/view/\`. The rows are in \`models/siebel/examples/\`; saved rows go to
\`data/siebel/\`.

## Sources

- [Siebel Data Model Reference](https://docs.oracle.com/cd/F26413_61/books/DMR/index.html): tables, relationships and
  system columns
- [Configuring Siebel Business Applications](https://docs.oracle.com/cd/B40099_02/books/ConfigApps/ConfigApps_TablesColumns9.html):
  the party tables
- [Siebel Enterprise Integration Manager Administration Guide](https://docs.oracle.com/cd/F14158_13/books/EIMAdm/eim-examples-of-common-usage.html):
  some columns
`;
}

/** Reads the files that the report describes. */
export async function readSiebelInput(rootDirectory: string): Promise<ISiebelReportInput> {
  const read = async (file: string): Promise<unknown> =>
    load(await readFile(path.join(rootDirectory, file), 'utf8'));
  return { siebel: await read('models/siebel/openapi.yaml'), shared: await read('openapi.yaml') };
}

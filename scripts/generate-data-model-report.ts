import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import * as ts from 'typescript';

interface IInterfaceField {
  name: string;
  optional: boolean;
  type: string;
}

const MODEL_INTERFACES = [
  'IUiView',
  'IUiViewEntity',
  'IUiViewEntityItem',
  'IUiViewEntityAttributes',
  'IUiViewItem',
  'IUiViewItemControl',
] as const;

const MODEL_FILES = [
  'src/generated/ui-view.entity.ts',
  'src/generated/ui-view-entity.entity.ts',
  'src/generated/ui-view-entity-item.entity.ts',
  'src/generated/ui-view-entity-attributes.entity.ts',
  'src/generated/ui-view-item.entity.ts',
  'src/generated/ui-view-item-control.entity.ts',
] as const;

function getFields(sourceText: string, interfaceName: string): IInterfaceField[] {
  const source = ts.createSourceFile(
    `${interfaceName}.ts`,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  let declaration: ts.InterfaceDeclaration | undefined;
  for (const statement of source.statements) {
    if (ts.isInterfaceDeclaration(statement) && statement.name.text === interfaceName) {
      declaration = statement;
      break;
    }
  }
  if (declaration === undefined) throw new Error(`Missing interface ${interfaceName}`);

  return declaration.members.filter(ts.isPropertySignature).map((property) => ({
    name: property.name.getText(source),
    optional: property.questionToken !== undefined,
    type: property.type?.getText(source) ?? 'unknown',
  }));
}

function renderInterface(name: string, fields: readonly IInterfaceField[]): string {
  const members = fields
    .map(({ name: fieldName, optional, type }) => {
      const marker = optional ? '?' : '';
      return `        ${fieldName}${marker}: ${type}`;
    })
    .join('\n');
  return `    class ${name} {\n        <<interface>>\n${members}\n    }`;
}

function renderReport(fieldsByInterface: ReadonlyMap<string, readonly IInterfaceField[]>): string {
  const interfaces = MODEL_INTERFACES.map((name) =>
    renderInterface(name, fieldsByInterface.get(name) ?? []),
  ).join('\n\n');

  return `# Data model report

This report is generated from the current TypeScript model and service files. It is refreshed daily
and whenever model-related files change.

## Relationships

\`\`\`mermaid
classDiagram
    direction LR

${interfaces}

    class EntityData {
        <<type>>
        Converts classes to plain JSON data
    }

    class View {
        <<type>>
        EntityData~IUiView~
    }

    class ViewEntity {
        <<type>>
        EntityData~IUiViewEntity~
    }

    class ViewPage {
        Loads and edits one view
    }

    class ViewApiService {
        HTTP load/save
    }

    class UiViewService {
        Builds views and saves entities
    }

    class GenericDataSourceService {
        Validates and coordinates storage
    }

    class IDataSourceAdapter {
        <<interface>>
        find/get/create/update/upsert
    }

    class LocalJsonAdapter {
        Stores entities in JSON files
    }

    class MongoAdapter {
        Stores entities in MongoDB
    }

    class EntitySchemas {
        Builds validation from OpenAPI
    }

    IUiView "1" *-- "0..*" IUiViewEntity : entityObject
    IUiView "1" *-- "0..*" IUiViewItem : viewItems
    IUiViewEntity "1" *-- "0..*" IUiViewEntityItem : uiEntityItems
    IUiViewEntityItem "1" *-- "0..*" IUiViewEntityAttributes : uiAttributes
    IUiViewItem "1" *-- "0..*" IUiViewItemControl : controls
    IUiViewItemControl --> IUiViewEntityAttributes : attributeName equals id

    EntityData ..> IUiView
    EntityData ..> IUiViewEntity
    View ..> EntityData
    ViewEntity ..> EntityData
    ViewPage --> View
    ViewPage --> ViewEntity
    ViewPage --> ViewApiService
    ViewApiService --> View
    ViewApiService --> ViewEntity

    UiViewService --> IUiView
    UiViewService --> GenericDataSourceService
    GenericDataSourceService --> EntitySchemas
    GenericDataSourceService --> IDataSourceAdapter
    LocalJsonAdapter ..|> IDataSourceAdapter
    MongoAdapter ..|> IDataSourceAdapter
\`\`\`

## Resume

The model separates **what is displayed** from **what is stored**.

- \`IUiView\` is the root display model. Its \`entityObject\` holds the entity being edited, while
  \`viewItems\` holds the layout and controls.
- \`IUiViewEntity\` contains editable entity items. Each item contains attributes identified by
  \`id\`; the attribute \`value\` is the current field value.
- \`IUiViewItem\` contains controls. An \`IUiViewItemControl\` points to an entity attribute through
  \`attributeName\`, linking UI metadata to editable data.
- \`EntityData<T>\` recursively converts generated classes into plain JSON-compatible objects.
  \`View\` and \`ViewEntity\` are the plain-data types used by Angular.
- \`ViewPage\` loads a view and sends only changed attributes, avoiding unrelated simultaneous edits.
- \`UiViewService\` builds views from metadata and entity rows, validates saves, and delegates
  persistence to \`GenericDataSourceService\`.
- \`GenericDataSourceService\` validates entity types and fields through \`EntitySchemas\`, then
  delegates storage to \`IDataSourceAdapter\`. \`LocalJsonAdapter\` and
  \`MongoAdapter\` implement it.

The adapter boundary keeps storage replaceable: MongoDB was added without
changing the UI model, \`ViewPage\`, \`UiViewService\`, or validation rules.

## Sources

- [Generated UI entities](../src/generated/)
- [Entity data type](../src/model/metadata/general/entity.data.ts)
- [View API service](../src/web/app/view/view-api.service.ts)
- [View page](../src/web/app/view/view.page.ts)
- [View service](../src/services/ui-view.service.ts)
- [Generic data source](../src/services/data/generic-data-source.service.ts)
- [Data source adapter](../src/services/data/data-source.adapter.ts)
- [Local JSON adapter](../src/services/data/local-json.adapter.ts)
`;
}

export async function generateDataModelReport(rootDirectory: string): Promise<string> {
  const fieldsByInterface = new Map<string, IInterfaceField[]>();
  for (const fileName of MODEL_FILES) {
    const sourceText = await readFile(path.join(rootDirectory, fileName), 'utf8');
    for (const interfaceName of MODEL_INTERFACES) {
      if (sourceText.includes(`interface ${interfaceName} `)) {
        fieldsByInterface.set(interfaceName, getFields(sourceText, interfaceName));
      }
    }
  }

  for (const interfaceName of MODEL_INTERFACES) {
    if (!fieldsByInterface.has(interfaceName)) {
      throw new Error(`Could not find ${interfaceName} in the generated model`);
    }
  }

  const report = renderReport(fieldsByInterface);
  await writeFile(path.join(rootDirectory, 'docs/data-model-report.md'), report);
  return report;
}

const rootDirectory = path.resolve(import.meta.dirname, '..');
await generateDataModelReport(rootDirectory);

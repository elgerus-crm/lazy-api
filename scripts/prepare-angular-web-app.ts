import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { z } from 'zod';

const CONTACT_SCHEMA = `    Contact:
      type: object
      description: Person linked to an account
      x-area: Customers
      x-based-on:
        - Salesforce Contact
        - Dynamics 365 Contact
        - HubSpot Contact
        - Odoo res.partner (person)
        - ERPNext Contact
        - Siebel Contact (S_CONTACT)
      required:
        - id
        - name
        - entityType
        - attributes
        - accountId
        - email
      properties:
        id:
          type: string
          example: 'con_67890'
        name:
          type: string
          example: 'Alex Morgan'
        entityType:
          type: string
          description: Kind of entity
          example: 'contact'
        attributes:
          type: object
          description: Additional values without a field of their own
          additionalProperties: true
        accountId:
          type: string
          description: Id of the account that owns the contact
          x-references: account
          example: 'acc_67890'
        email:
          type: string
          format: email
          example: 'alex@example.com'
        phone:
          type: string
          nullable: true
          example: '+34 600 111 222'
        role:
          type: string
          example: 'Primary contact'
        isPrimary:
          type: boolean
          example: true

`;

const CONTACT_EXAMPLES = [
  {
    id: 'con_67890',
    name: 'Alex Morgan',
    entityType: 'contact',
    attributes: {},
    accountId: 'acc_67890',
    email: 'alex@example.com',
    phone: '+34 600 111 222',
    role: 'Primary contact',
    isPrimary: true,
  },
  {
    id: 'con_67891',
    name: 'Jamie Chen',
    entityType: 'contact',
    attributes: {},
    accountId: 'acc_67890',
    email: 'jamie@example.com',
    role: 'Billing contact',
    isPrimary: false,
  },
  {
    id: 'con_67892',
    name: 'Taylor Reed',
    entityType: 'contact',
    attributes: {},
    accountId: 'acc_67891',
    email: 'taylor@example.org',
    role: 'Primary contact',
    isPrimary: true,
  },
] as const;

const CONTACT_ITEM = {
  id: 'account-contacts',
  name: 'Contacts',
  item: 'contact',
  link: {
    id: 'account-contact-link',
    name: 'Account contacts',
    source: 'account',
    sourceField: 'id',
    target: 'contact',
    targetField: 'accountId',
  },
} as const;

const CONTACT_OBJECT = {
  id: 'contact-object',
  name: 'Contact',
  main: 'contact',
  items: [],
} as const;

const CONTACT_VIEWS = [
  {
    id: 'contact-list-view',
    name: 'Contacts',
    description: 'Grid of contacts with a form for the selected record',
    viewType: 'list',
    object: { id: 'contact-object', name: 'Contact' },
    viewUiTemplate: { id: 'contact-list-template', name: 'Contact List' },
    menuGroup: 'Customers',
  },
  {
    id: 'contact-main-view',
    name: 'Contact',
    description: 'Single contact with previous and next navigation',
    viewType: 'main',
    object: { id: 'contact-object', name: 'Contact' },
    viewUiTemplate: { id: 'contact-main-template', name: 'Contact Main' },
    isInMenu: false,
  },
] as const;

const CONTACT_VIEW_ITEMS = [
  {
    id: 'contact-list-grid',
    name: 'ContactGrid',
    view: { id: 'contact-list-view', name: 'Contacts' },
    uiElement: { id: 'contact-grid', name: 'ContactGrid' },
    itemType: 'list',
    slotNumber: 1,
  },
  {
    id: 'contact-list-form',
    name: 'ContactForm',
    view: { id: 'contact-list-view', name: 'Contacts' },
    uiElement: { id: 'contact-form', name: 'ContactForm' },
    slotNumber: 2,
  },
  {
    id: 'contact-main-form',
    name: 'ContactMainForm',
    view: { id: 'contact-main-view', name: 'Contact' },
    uiElement: { id: 'contact-main-form', name: 'ContactMainForm' },
    slotNumber: 1,
  },
] as const;

const CONTACT_FIELDS = [
  { attributeName: 'name', label: 'Name', controlType: 'text', required: true },
  { attributeName: 'email', label: 'Email', controlType: 'text', required: true },
  { attributeName: 'accountId', label: 'Account', controlType: 'select', required: true },
  { attributeName: 'phone', label: 'Phone', controlType: 'text' },
  { attributeName: 'role', label: 'Role', controlType: 'text' },
  { attributeName: 'isPrimary', label: 'Primary contact', controlType: 'toggle' },
] as const;

const CONTACT_VIEW_SLOTS = [
  {
    id: 'contact-list-template-1',
    name: 'Contact grid',
    template: { id: 'contact-list-template', name: 'Contact List' },
    slotNumber: 1,
    row: 1,
    column: 1,
    columnSpan: 12,
  },
  {
    id: 'contact-list-template-2',
    name: 'Selected contact',
    template: { id: 'contact-list-template', name: 'Contact List' },
    slotNumber: 2,
    row: 2,
    column: 1,
    columnSpan: 12,
  },
  {
    id: 'contact-main-template-1',
    name: 'Contact',
    template: { id: 'contact-main-template', name: 'Contact Main' },
    slotNumber: 1,
    row: 1,
    column: 1,
    columnSpan: 12,
  },
] as const;

const JsonRowsSchema = z.array(z.record(z.string(), z.unknown()));

function isMissingFile(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

async function readOptionalFile(filePath: string): Promise<string | undefined> {
  try {
    return await readFile(filePath, 'utf8');
  } catch (error) {
    if (isMissingFile(error)) return undefined;
    throw error;
  }
}

function addContactSchema(openApi: string): string {
  if (openApi.includes('\n    Contact:\n')) return openApi;
  const marker = '    Address:\n';
  if (!openApi.includes(marker)) {
    throw new Error('Cannot prepare the web app: openapi.yaml has no Address schema');
  }
  return openApi.replace(marker, `${CONTACT_SCHEMA}${marker}`);
}

function addViewTypeProperty(openApi: string): string {
  if (openApi.includes('\n        viewType:\n')) return openApi;
  const viewStart = openApi.indexOf('    View:\n');
  if (viewStart === -1) {
    throw new Error('Cannot prepare the web app: openapi.yaml has no View schema');
  }
  const remaining = openApi.slice(viewStart + '    View:\n'.length);
  const nextSchema = remaining.search(/\n {4}[A-Za-z]/);
  const viewEnd =
    nextSchema === -1 ? openApi.length : viewStart + '    View:\n'.length + nextSchema;
  const section = openApi.slice(viewStart, viewEnd);
  const marker = '        viewUiTemplate:\n';
  if (!section.includes(marker)) {
    throw new Error('Cannot prepare the web app: View schema has no viewUiTemplate property');
  }
  const property = `        viewType:
          type: string
          description: Default layout for this entity view
          enum:
            - list
            - main
          example: main
`;
  return `${openApi.slice(0, viewStart)}${section.replace(marker, `${property}${marker}`)}${openApi.slice(viewEnd)}`;
}

async function updateRows(
  rootDirectory: string,
  fileName: string,
  update: (rows: Record<string, unknown>[]) => void,
): Promise<void> {
  const filePath = path.join(rootDirectory, 'examples', fileName);
  const raw = await readFile(filePath, 'utf8');
  const parsed = JsonRowsSchema.safeParse(JSON.parse(raw) as unknown);
  if (!parsed.success) {
    throw new Error(`examples/${fileName} must contain an array of objects`);
  }
  update(parsed.data);
  await writeFile(filePath, `${JSON.stringify(parsed.data, null, 2)}\n`);
}

function addById(rows: Record<string, unknown>[], row: object): void {
  const id = (row as { id: string }).id;
  if (!rows.some((candidate) => candidate.id === id)) rows.push(row as Record<string, unknown>);
}

async function addContactLink(rootDirectory: string): Promise<void> {
  await updateRows(rootDirectory, 'business_model_object.json', (objects) => {
    const accountObject = objects.find((object) => object.id === 'account-object');
    if (accountObject === undefined) {
      throw new Error('examples/business_model_object.json has no account-object');
    }
    if (!Array.isArray(accountObject.items)) {
      throw new Error('account-object.items must be an array');
    }
    const items: unknown[] = accountObject.items;
    if (!items.some((item) => isRecord(item) && item.id === 'account-contacts')) {
      items.push(CONTACT_ITEM);
    }
    addById(objects, CONTACT_OBJECT);
  });
}

async function addContactExamples(rootDirectory: string): Promise<void> {
  const filePath = path.join(rootDirectory, 'examples/contact.json');
  if ((await readOptionalFile(filePath)) !== undefined) return;
  await writeFile(filePath, `${JSON.stringify(CONTACT_EXAMPLES, null, 2)}\n`);
}

async function addDefaultViews(rootDirectory: string): Promise<void> {
  await updateRows(rootDirectory, 'view.json', (rows) => {
    for (const view of CONTACT_VIEWS) addById(rows, view);
  });
  await updateRows(rootDirectory, 'view_item.json', (rows) => {
    for (const item of CONTACT_VIEW_ITEMS) addById(rows, item);
  });
  await updateRows(rootDirectory, 'view_item_control.json', (rows) => {
    for (const item of CONTACT_VIEW_ITEMS) {
      for (const field of CONTACT_FIELDS) {
        const id = `${item.id}-${field.attributeName}`;
        const control = {
          id,
          name: id,
          viewItem: { id: item.id, name: item.name },
          attributeName: field.attributeName,
          controlType: field.controlType,
          label: field.label,
          ...('required' in field && field.required ? { requiredLevel: 'REQUIRED' } : {}),
        };
        addById(rows, control);
      }
    }
  });
  await updateRows(rootDirectory, 'view_template_slot.json', (rows) => {
    for (const slot of CONTACT_VIEW_SLOTS) addById(rows, slot);
  });
}

/** Adds the Account/Contact entity set needed by the Angular web app. */
export async function prepareAngularWebApp(rootDirectory: string): Promise<void> {
  const openApiPath = path.join(rootDirectory, 'openapi.yaml');
  const openApi = await readFile(openApiPath, 'utf8');
  await writeFile(openApiPath, addViewTypeProperty(addContactSchema(openApi)));
  await addContactLink(rootDirectory);
  await addContactExamples(rootDirectory);
  await addDefaultViews(rootDirectory);
}

const rootDirectory = path.resolve(import.meta.dirname, '..');
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await prepareAngularWebApp(rootDirectory);
}

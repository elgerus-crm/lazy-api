import { randomUUID } from 'node:crypto';

import { inject, injectable } from 'tsyringe';
import { z } from 'zod';

import { ORGANIZATION } from '@api/model/entity/organization.entity.ts';
import { USER } from '@api/model/entity/user.entity.ts';
import type { IUiView } from '@api/model/entity/ui-view.entity.ts';
import type { UiEventType } from '@api/model/entity/ui-event-type.type.ts';
import type { EntityRow } from '@api/model/metadata/general/entity-row.ts';
import type { EntityData } from '@api/model/metadata/general/entity.data.ts';
import type { IProblem } from '@api/model/metadata/general/problem.ts';
import type { Result } from '@api/model/metadata/general/result.ts';
import type { EntityMetadata } from '@api/model/metadata/model/entity.metadata.ts';
import { EntityBusinessLogicService } from '@api/rules/entity-business-logic.service.ts';
import { fail, failWithProblems } from './data/data-source.adapter.ts';
import { EntitySchemas, METADATA_TABLES } from './data/entity-schemas.ts';
import { GenericDataSourceService } from './data/generic-data-source.service.ts';
import { toProblems } from './data/to-problems.ts';
import { EntityLinkService } from './entity/entity-link.service.ts';
import type { IPage } from './entity/entity-link.service.ts';
import { addLink, findLinkCandidates, removeLink, toJoin } from './entity/record-links.ts';
import type { IJoin } from './entity/record-links.ts';
import { UiEventTranslationService } from './entity/ui-event-translation.service.ts';
import { getBranch } from './organization-tree.ts';
import type { Organization } from './organization-tree.ts';
import { FIND_USE } from './row-usage.ts';
import type { FindUse } from './row-usage.ts';
import { isDefaultRow } from './system-defaults.ts';
import { canOpenView } from './user-access.ts';
import type { IUserAccess } from './user-access.ts';
import { findWrongReferences, removeRow, replaceRow } from './metadata-references.ts';
import { MetadataService } from './metadata.service.ts';
import { fromJsonText } from './nested-values.ts';
import {
  findDefinition,
  fromText,
  getAttributeNames,
  getRequiredAttributes,
  getSelectAttributes,
  getShownItems,
  toLinkedEntity,
  toText,
  toView,
} from './view-builder.ts';
import { isInArea } from './view-area.ts';
import { ViewChoicesService } from './view-choices.service.ts';
import type { ViewArea } from './view-area.ts';
import type { ILinkOptions, IViewData, IViewDefinition } from './view-builder.ts';
import type { DataSourceError, INeighbours } from './data/data-source.adapter.ts';
import type { IQuery } from './data/generic-data-source.service.ts';

export interface IViewRequest {
  area: ViewArea;
  viewId: string;
  /** Id of the signed-in user. */
  userId: string;
  access: IUserAccess;
  /** Only `MetadataSaveService` sets it. */
  savesMetadata?: true;
}

type ViewResult = Result<EntityData<IUiView>, DataSourceError>;

/** A view that shows an entity, with everything that is needed to change it. */
interface IOpenView {
  request: IViewRequest;
  /** Only the records that the user can reach. */
  dataSource: GenericDataSourceService;
  metadata: EntityMetadata;
  definition: IViewDefinition;
  object: NonNullable<IViewDefinition['object']>;
}

/** Id of the data model of a `UiViewService`; the application itself has none. */
export const MODEL_ID = Symbol('MODEL_ID');

/** The record to which a new one belongs. */
export interface IParent {
  field?: string;
  id?: string;
}

interface ILinkedList {
  view: IOpenView;
  main: EntityRow;
  item: IOpenView['object']['items'][number];
}

export interface IChoiceList {
  choices: { id: string; label: string }[];
  hasMore: boolean;
}

const DEFAULT_LIMIT = 50;
const MAXIMUM_LIMIT = 200;

function isLimit(limit: number): boolean {
  return Number.isInteger(limit) && limit >= 1 && limit <= MAXIMUM_LIMIT;
}

function failWithLimit(): { isOk: false; error: DataSourceError } {
  return fail('invalid_query', `limit must be from 1 to ${MAXIMUM_LIMIT}`);
}

const AttributesSchema = z.array(z.object({ id: z.string(), value: z.string() }));
const ItemsSchema = z.array(z.object({ uiAttributes: AttributesSchema }));
const SavedEntitySchema = z.object({ id: z.string(), uiEntityItems: ItemsSchema });
const ID_MESSAGE = 'may contain only letters, digits, - and _';
// WHY: `records` and `choices` are paths of the API and `new` one of the page, so no entity can have these ids.
const IdSchema = z.string().regex(/^(?!(records|choices|new)$)[\w-]+$/, ID_MESSAGE);
const NewEntitySchema = z.object({
  id: IdSchema.optional(),
  uiEntityItems: ItemsSchema,
});
const LinkSchema = z.object({ id: z.string() });
const UI_EVENTS = ['click', 'focus', 'blur', 'mouseOver', 'keyChange', 'change'] as const;
const EventSchema = z.object({
  viewItemId: z.string(),
  controlId: z.string(),
  event: z.enum(UI_EVENTS satisfies readonly UiEventType[]),
  attributes: AttributesSchema,
});

/** Whether the view shows more than lists. The type is `form` if the table does not name one. */
function hasForm({ items }: IViewDefinition): boolean {
  return items.some(({ itemType, objectItem }) => itemType !== 'list' && objectItem === undefined);
}

/** WHY only these: a filter or an order by a field that the view does not show would reveal its value. */
function getListFields(definition: IViewDefinition): ReadonlySet<string> {
  return new Set(['id', 'name', ...getAttributeNames(definition)]);
}

/** Builds views from the metadata tables, and changes the entity that they show. */
@injectable()
export class UiViewService {
  private readonly dataSource: GenericDataSourceService;
  private readonly metadataService: MetadataService;
  private readonly linkService: EntityLinkService;
  private readonly eventService: UiEventTranslationService;
  private readonly choicesService: ViewChoicesService;
  private readonly schemas: EntitySchemas;
  private readonly modelId?: string;
  /** Only the application itself has system tables, whose rows others need. */
  private readonly findUse?: FindUse;

  constructor(
    @inject(GenericDataSourceService) dataSource: GenericDataSourceService,
    @inject(MetadataService) metadataService: MetadataService,
    @inject(EntityLinkService) linkService: EntityLinkService,
    @inject(UiEventTranslationService) eventService: UiEventTranslationService,
    @inject(ViewChoicesService) choicesService: ViewChoicesService,
    @inject(EntitySchemas) schemas: EntitySchemas,
    @inject(MODEL_ID, { isOptional: true }) modelId?: string,
    @inject(FIND_USE, { isOptional: true }) findUse?: FindUse,
  ) {
    this.dataSource = dataSource;
    this.metadataService = metadataService;
    this.linkService = linkService;
    this.eventService = eventService;
    this.choicesService = choicesService;
    this.schemas = schemas;
    this.modelId = modelId;
    this.findUse = findUse;
  }

  /** The view with an empty entity, which a page needs to create one. It can already belong to a parent. */
  public async getEmptyView(request: IViewRequest, parent: IParent = {}): Promise<ViewResult> {
    const found = await this.findView(request);
    if (!found.isOk) return found;
    const { definition } = found.data;
    const { object } = definition;
    if (object === undefined) return this.build(request, definition);
    const filled = await this.toParentValue(request, definition, object.main, parent);
    if (!filled.isOk) return filled;
    const row = { ...this.schemas.getDefaults(object.main), id: '', name: '', ...filled.data };
    return this.build(request, definition, { main: [row], items: {} });
  }

  public async getView(request: IViewRequest, entityId: string): Promise<ViewResult> {
    const view = await this.openView(request);
    return view.isOk ? this.readView(view.data, entityId) : view;
  }

  /** The main entity of the view gets one item for each match. */
  public async list(request: IViewRequest, query: IQuery): Promise<ViewResult> {
    const view = await this.openView(request);
    if (!view.isOk) return view;
    const { definition, object, dataSource } = view.data;
    const { filter, sort, offset = 0, limit = DEFAULT_LIMIT } = query;
    if (!isLimit(limit)) return failWithLimit();

    const fields = getListFields(definition);
    const [rows, total] = await Promise.all([
      dataSource.find(object.main, { filter, sort, offset, limit, fields }),
      dataSource.count(object.main, { filter, fields }),
    ]);
    if (!rows.isOk) return rows;
    if (!total.isOk) return total;
    return this.build(request, definition, { main: rows.data, items: {}, total: total.data });
  }

  /** The records before and after one, in the list that `list` returns for the same query. */
  public async findNeighbours(
    request: IViewRequest,
    entityId: string,
    { filter, sort }: IQuery,
  ): Promise<Result<INeighbours, DataSourceError>> {
    const view = await this.openView(request);
    if (!view.isOk) return view;
    const { definition, object, dataSource } = view.data;
    const current = await dataSource.get(object.main, entityId);
    if (!current.isOk) return current;
    const fields = getListFields(definition);
    return dataSource.findNeighbours(object.main, entityId, { filter, sort, fields });
  }

  /** The choices of a field whose label contains the text. */
  public async searchChoices(
    request: IViewRequest,
    field: string,
    query: { text?: string; limit?: number },
  ): Promise<Result<IChoiceList, DataSourceError>> {
    const view = await this.openView(request);
    if (!view.isOk) return view;
    if (!isLimit(query.limit ?? DEFAULT_LIMIT)) return failWithLimit();
    const { definition, object } = view.data;
    const found = getSelectAttributes(definition).has(field)
      ? await this.choicesService.search(object.main, field, query, request.access.data)
      : undefined;
    if (found?.isOk === false) return found;
    if (found?.data === undefined) {
      return fail('not_found', `View ${request.viewId} has no choices for ${field}`);
    }
    const { labels, hasMore } = found.data;
    const choices = [...labels].map(([id, label]) => ({ id, label }));
    return { isOk: true, data: { choices, hasMore } };
  }

  /** The server sets the id, but system tables may name their own. */
  public async create(request: IViewRequest, body: unknown): Promise<ViewResult> {
    const view = await this.openView(request);
    if (!view.isOk) return view;
    const { main } = view.data.object;
    if (this.isLocked(request, main)) return this.failWithLock();
    const parsed = NewEntitySchema.safeParse(body);
    if (!parsed.success) return failWithProblems(toProblems(parsed.error));
    const { uiEntityItems } = parsed.data;
    if (parsed.data.id !== undefined && request.area !== 'system') {
      return failWithProblems([{ field: 'id', message: 'is set by the server' }]);
    }
    const attributes = uiEntityItems.flatMap((item) => item.uiAttributes);
    const values = this.toValues(view.data, attributes);
    if (!values.isOk) return values;
    const chosenId = parsed.data.id ?? values.data.id;
    const id = typeof chosenId === 'string' ? chosenId : `${main}_${randomUUID()}`;
    // The field of the form counts as well, for tables whose rows refer to each other by id.
    const checkedId = IdSchema.safeParse(id);
    if (!checkedId.success) {
      return failWithProblems([{ field: 'id', message: ID_MESSAGE }]);
    }
    const filled = { ...this.schemas.getDefaults(main), ...values.data };
    const required = [...getRequiredAttributes(view.data.definition)];
    const empty = this.findEmpty(required, filled);
    if (empty.length > 0) return failWithProblems(empty);

    const row = this.schemas.parse(main, {
      ...values.data,
      id,
      ...(this.schemas.hasField(main, 'createdAt') ? { createdAt: new Date().toISOString() } : {}),
    });
    if (!row.isOk) return failWithProblems(row.error);
    const problems = [
      ...(await this.findMissingRows(view.data, row.data)),
      ...this.checkRow(view.data, row.data),
    ];
    if (problems.length > 0) return failWithProblems(problems);
    const created = await view.data.dataSource.create(main, row.data);
    return created.isOk ? this.readView(view.data, id) : created;
  }

  /** Changes only the given attributes, which must have a control in the view, and checks the rules. */
  public async save(request: IViewRequest, entityId: string, body: unknown): Promise<ViewResult> {
    const view = await this.openView(request);
    if (!view.isOk) return view;
    const { main } = view.data.object;
    if (this.isLocked(request, main)) return this.failWithLock();
    const current = await view.data.dataSource.get(main, entityId);
    if (!current.isOk) return current;

    const parsed = SavedEntitySchema.safeParse(body);
    if (!parsed.success) return failWithProblems(toProblems(parsed.error));
    if (parsed.data.id !== entityId) {
      return fail(
        'invalid_data',
        `The body has id ${parsed.data.id}, but the path has ${entityId}`,
      );
    }
    const changes = this.toValues(
      view.data,
      parsed.data.uiEntityItems.flatMap((item) => item.uiAttributes),
    );
    if (!changes.isOk) return changes;
    const required = getRequiredAttributes(view.data.definition);
    const changed = Object.keys(changes.data).filter((name) => required.has(name));
    const empty = this.findEmpty(changed, changes.data);
    if (empty.length > 0) return failWithProblems(empty);
    const { role } = changes.data;
    if (
      main === USER &&
      entityId === request.userId &&
      role !== undefined &&
      role !== current.data.role
    ) {
      return failWithProblems([{ field: 'role', message: 'you cannot change your own role' }]);
    }
    const missing = [
      ...(await this.findMissingRows(view.data, changes.data)),
      ...(await this.findTreeProblems(view.data, entityId, changes.data)),
    ];
    if (missing.length > 0) return failWithProblems(missing);

    const saved = await view.data.dataSource.update(main, entityId, changes.data, (row) => {
      const problems = this.checkRow(view.data, row, Object.keys(changes.data));
      return problems.length === 0 ? { isOk: true, data: undefined } : failWithProblems(problems);
    });
    return saved.isOk ? this.readView(view.data, entityId) : saved;
  }

  /** One page of a list with linked records. */
  public async listLinked(
    request: IViewRequest,
    entityId: string,
    viewItemId: string,
    { offset = 0, limit = DEFAULT_LIMIT }: IPage,
  ): Promise<Result<object, DataSourceError>> {
    const list = await this.openLinkedList(request, entityId, viewItemId);
    if (!list.isOk) return list;
    if (!isLimit(limit)) return failWithLimit();
    const { view, main, item } = list.data;
    const { data } = request.access;
    const linked = await this.linkService.loadLinked(item.link, main, data, { offset, limit });
    if (!linked.isOk) return linked;
    return {
      isOk: true,
      data: toLinkedEntity(view.definition, item, linked.data, this.schemas),
    };
  }

  public async searchLinkCandidates(
    request: IViewRequest,
    entityId: string,
    viewItemId: string,
    { text = '', limit = DEFAULT_LIMIT }: { text?: string; limit?: number },
  ): Promise<Result<IChoiceList, DataSourceError>> {
    const list = await this.openJoin(request, entityId, viewItemId);
    if (!list.isOk) return list;
    if (!isLimit(limit)) return failWithLimit();
    const { view, join } = list.data;
    // One more shows whether there are others.
    const query = { text, limit: limit + 1 };
    const rows = await findLinkCandidates(view.dataSource, join, entityId, query);
    if (!rows.isOk) return rows;
    const choices = rows.data.slice(0, limit).map(({ id, name }) => ({ id, label: name }));
    return { isOk: true, data: { choices, hasMore: rows.data.length > limit } };
  }

  public async link(
    request: IViewRequest,
    entityId: string,
    viewItemId: string,
    body: unknown,
  ): Promise<Result<object, DataSourceError>> {
    const list = await this.openJoin(request, entityId, viewItemId);
    if (!list.isOk) return list;
    const parsed = LinkSchema.safeParse(body);
    if (!parsed.success) return failWithProblems(toProblems(parsed.error));
    const { view, join, main } = list.data;
    return addLink(view.dataSource, this.schemas, join, main, parsed.data.id);
  }

  public async unlink(
    request: IViewRequest,
    entityId: string,
    viewItemId: string,
    linkedId: string,
  ): Promise<Result<object, DataSourceError>> {
    const list = await this.openJoin(request, entityId, viewItemId);
    if (!list.isOk) return list;
    return removeLink(list.data.view.dataSource, list.data.join, entityId, linkedId);
  }

  public async delete(
    request: IViewRequest,
    entityId: string,
  ): Promise<Result<object, DataSourceError>> {
    const view = await this.openView(request);
    if (!view.isOk) return view;
    const { main } = view.data.object;
    const current = await view.data.dataSource.get(main, entityId);
    if (!current.isOk) return current;
    const problem = await this.findDeleteProblem(view.data, entityId);
    if (!problem.isOk) return problem;
    if (problem.data !== undefined) {
      return fail('conflict', `${current.data.name} cannot be deleted: ${problem.data}`);
    }
    const deleted = await view.data.dataSource.delete(main, entityId);
    return deleted.isOk ? { isOk: true, data: {} } : deleted;
  }

  /** Runs the rules of a UI event on the entity with the values that the user entered. Saves nothing. */
  public async runEvent(
    request: IViewRequest,
    entityId: string,
    body: unknown,
  ): Promise<Result<IProblem[], DataSourceError>> {
    const view = await this.openView(request);
    if (!view.isOk) return view;
    const { main } = view.data.object;
    const current = await view.data.dataSource.get(main, entityId);
    if (!current.isOk) return current;
    const parsed = EventSchema.safeParse(body);
    if (!parsed.success) return failWithProblems(toProblems(parsed.error));
    const { viewItemId, controlId, event, attributes } = parsed.data;
    const changes = this.toValues(view.data, attributes);
    if (!changes.isOk) return changes;

    const row = this.schemas.parse(main, { ...current.data, ...changes.data });
    // The user is still typing, so wrong values are a normal result and not an error.
    if (!row.isOk) return { isOk: true, data: row.error };
    return this.eventService.handle(
      { viewId: request.viewId, viewItemId, controlId },
      event,
      row.data,
    );
  }

  private isLocked({ savesMetadata }: IViewRequest, entityType: string): boolean {
    return METADATA_TABLES.has(entityType) && savesMetadata !== true;
  }

  private failWithLock(): { isOk: false; error: DataSourceError } {
    return fail('conflict', 'This table can only be saved with "Save metadata"');
  }

  /**
   * Why an entity has to stay, if there is a reason. Only system tables are protected: other records may
   * refer to a deleted one. The last administrator is safe, because nobody can delete themselves.
   */
  private async findDeleteProblem(
    { request, definition, metadata, object: { main } }: IOpenView,
    id: string,
  ): Promise<Result<string | undefined, DataSourceError>> {
    const found = (problem: string): Result<string, never> => ({ isOk: true, data: problem });
    if (!hasForm(definition)) return found('this view only shows records');
    if (!this.schemas.isSystem(main)) return { isOk: true, data: undefined };
    if (main === USER && id === request.userId) return found('this is your own account');
    if (isDefaultRow(main, id)) return found('the application needs it');
    // WHY: a row that refers to a missing one would stop the next start of the server.
    const remaining = removeRow(metadata, main, id);
    const [broken] = remaining === undefined ? [] : findWrongReferences(remaining, this.schemas);
    if (broken !== undefined) return found(`another row needs it (${broken})`);
    const table = await this.findUse?.(main, id);
    if (table === undefined) return { isOk: true, data: undefined };
    if (!table.isOk || table.data === undefined) return table;
    return found(`it is still used in ${table.data}`);
  }

  /** Rules, and for metadata tables also their references. With `fields`, only rules of these fields. */
  private checkRow({ metadata }: IOpenView, row: EntityRow, fields?: string[]): IProblem[] {
    const logic = new EntityBusinessLogicService(metadata.events);
    // WHY: a wrong reference would stop the next start of the server.
    const changed = replaceRow(metadata, row);
    const wrong = changed === undefined ? [] : findWrongReferences(changed, this.schemas);
    return [
      ...logic.event(row, 'validate', fields),
      ...logic.event(row, 'save', fields),
      ...wrong.map((message) => ({ message })),
    ];
  }

  private findEmpty(names: string[], values: Readonly<Record<string, unknown>>): IProblem[] {
    return names
      .filter((name) => typeof values[name] !== 'object' && toText(values[name]).trim() === '')
      .map((field) => ({ field, message: 'is required' }));
  }

  /** Values such as `organizationId` must be the id of a row in another table. */
  private async findMissingRows(
    { object: { main: entityType }, dataSource }: IOpenView,
    values: Readonly<Record<string, unknown>>,
  ): Promise<IProblem[]> {
    const problems: IProblem[] = [];
    for (const [field, target] of this.schemas.getReferences(entityType)) {
      const id = values[field];
      if (typeof id !== 'string') continue;
      const row = await dataSource.get(target, id);
      if (row.isOk) continue;
      if (row.error.code !== 'not_found') throw new Error(row.error.message);
      problems.push({ field, message: `there is no ${target} ${id}` });
    }
    for (const [field, value] of Object.entries(values)) {
      if (typeof value !== 'string' || !this.schemas.hasViewChoices(entityType, field)) continue;
      const isKnown = await this.choicesService.isKnownView(value);
      if (!isKnown.isOk) throw new Error(isKnown.error.message);
      if (!isKnown.data) problems.push({ field, message: `there is no view ${value}` });
    }
    return problems;
  }

  /** An organization cannot be below itself. */
  private async findTreeProblems(
    { object, dataSource }: IOpenView,
    id: string,
    { parentOrganizationId }: Readonly<Record<string, unknown>>,
  ): Promise<IProblem[]> {
    if (object.main !== ORGANIZATION || typeof parentOrganizationId !== 'string') return [];
    const organizations = await dataSource.find<Organization>(ORGANIZATION);
    if (!organizations.isOk) throw new Error(organizations.error.message);
    return getBranch(organizations.data, id).has(parentOrganizationId)
      ? [
          {
            field: 'parentOrganizationId',
            message: 'cannot be the organization itself or below it',
          },
        ]
      : [];
  }

  private toValues(
    { definition, object }: IOpenView,
    attributes: z.infer<typeof AttributesSchema>,
  ): Result<Record<string, unknown>, DataSourceError> {
    const editable = getAttributeNames(definition);
    const unknown = attributes.find((attribute) => !editable.has(attribute.id));
    if (unknown !== undefined) {
      return fail(
        'invalid_data',
        `Attribute ${unknown.id} cannot be changed in view ${definition.id}`,
      );
    }
    const problems: IProblem[] = [];
    const values = attributes.map(({ id, value }) => {
      if (this.schemas.isNested(object.main, id)) {
        const parsed = fromJsonText(value);
        if (!parsed.isOk) problems.push({ field: id, message: parsed.error });
        return [id, parsed.isOk ? parsed.data : undefined];
      }
      // An empty name in a metadata table would refer to nothing.
      if (value === '' && METADATA_TABLES.has(object.main)) return [id, undefined];
      // The empty option of a select field removes the value.
      if (value === '' && this.schemas.hasChoices(object.main, id)) return [id, undefined];
      return [id, fromText(value, this.schemas.getFieldKind(object.main, [id]))];
    });
    return problems.length === 0
      ? { isOk: true, data: Object.fromEntries(values) as Record<string, unknown> }
      : failWithProblems(problems);
  }

  private async build(
    { access }: IViewRequest,
    definition: IViewDefinition,
    data?: IViewData,
  ): Promise<ViewResult> {
    const rows = data?.main ?? [];
    const isForm = data?.total === undefined;
    const choices = await this.choicesService.load(definition, rows, isForm, access.data);
    if (!choices.isOk) return choices;
    const view = toView(
      definition,
      data && { ...data, choices: choices.data },
      this.canCreate(definition),
      this.schemas,
    );
    return { isOk: true, data: view };
  }

  /** WHY: without a field for a required value, saving a new record could never succeed. */
  private canCreate(definition: IViewDefinition): boolean {
    const { object, formAttributes } = definition;
    if (object === undefined) return false;
    return this.schemas.getMissingFields(object.main).every((field) => formAttributes.has(field));
  }

  private async readView(view: IOpenView, entityId: string): Promise<ViewResult> {
    const { request, definition, object } = view;
    const loaded = await this.linkService.load(
      object,
      entityId,
      request.access.data,
      getShownItems(definition),
    );
    if (!loaded.isOk) return loaded;
    const { main, items, totals } = loaded.data;
    const problem = await this.findDeleteProblem(view, entityId);
    if (!problem.isOk) return problem;
    const canDelete = problem.data === undefined;
    return this.build(request, definition, { main: [main], items, itemTotals: totals, canDelete });
  }

  /** The field that refers to the parent of a new entity, if the form shows it. */
  private async toParentValue(
    { access }: IViewRequest,
    { formAttributes }: IViewDefinition,
    entityType: string,
    { field, id }: IParent,
  ): Promise<Result<Record<string, string>, DataSourceError>> {
    if (field === undefined || id === undefined) return { isOk: true, data: {} };
    const target = this.schemas.getOfferedReference(entityType, field);
    if (target === undefined || !formAttributes.has(field)) {
      return fail('invalid_query', `A new ${entityType} has no parent in ${field}`);
    }
    const parent = await this.dataSource.withAccess(access.data).get(target, id);
    return parent.isOk ? { isOk: true, data: { [field]: id } } : parent;
  }

  private async openLinkedList(
    request: IViewRequest,
    entityId: string,
    viewItemId: string,
  ): Promise<Result<ILinkedList, DataSourceError>> {
    const view = await this.openView(request);
    if (!view.isOk) return view;
    const { definition, object, dataSource } = view.data;
    const viewItem = definition.items.find(({ id }) => id === viewItemId);
    const item = object.items.find(({ id }) => id === viewItem?.objectItem);
    if (item === undefined) {
      return fail('not_found', `View ${request.viewId} has no linked list ${viewItemId}`);
    }
    const main = await dataSource.get(object.main, entityId);
    return main.isOk ? { isOk: true, data: { view: view.data, main: main.data, item } } : main;
  }

  /** A linked list whose links the user can change. */
  private async openJoin(
    request: IViewRequest,
    entityId: string,
    viewItemId: string,
  ): Promise<Result<ILinkedList & { join: IJoin }, DataSourceError>> {
    const list = await this.openLinkedList(request, entityId, viewItemId);
    if (!list.isOk) return list;
    const { definition } = list.data.view;
    const join = toJoin(list.data.item.link, this.schemas);
    return join === undefined || definition.linkOptions?.get(viewItemId)?.canLink !== true
      ? fail('not_found', `The links of ${viewItemId} cannot be changed`)
      : { isOk: true, data: { ...list.data, join } };
  }

  /** Which linked entities can be created or linked from this view. */
  private getLinkOptions(
    metadata: EntityMetadata,
    definition: IViewDefinition,
    canOpen: (viewId: string) => boolean,
  ): ReadonlyMap<string, ILinkOptions> {
    const options = new Map<string, ILinkOptions>();
    if (!hasForm(definition)) return options;
    for (const { id, objectItem, openView } of definition.items) {
      const link = definition.object?.items.find((item) => item.id === objectItem)?.link;
      if (link === undefined) continue;
      if (toJoin(link, this.schemas) !== undefined) options.set(id, { canLink: true });
      const form = openView && findDefinition(metadata, openView.id, canOpen);
      const isParent = this.schemas
        .getReferences(link.target)
        .some(([field, target]) => field === link.targetField && target === link.source);
      if (
        form?.viewType === 'main' &&
        link.intermediateEntity === undefined &&
        link.sourceField === 'id' &&
        isParent &&
        form.formAttributes.has(link.targetField) &&
        this.canCreate(form)
      ) {
        options.set(id, { parentField: link.targetField });
      }
    }
    return options;
  }

  private async openView(request: IViewRequest): Promise<Result<IOpenView, DataSourceError>> {
    const found = await this.findView(request);
    if (!found.isOk) return found;
    const { definition, metadata } = found.data;
    const { object } = definition;
    if (object === undefined) return fail('not_found', `View ${request.viewId} shows no entity`);
    const dataSource = this.dataSource.withAccess(request.access.data);
    return { isOk: true, data: { request, dataSource, metadata, definition, object } };
  }

  private async findView({
    area,
    viewId,
    access,
  }: IViewRequest): Promise<
    Result<{ definition: IViewDefinition; metadata: EntityMetadata }, DataSourceError>
  > {
    const metadata = await this.metadataService.load();
    if (!metadata.isOk) return metadata;
    // The role, checked in `src/app.ts`, opens the views of system tables.
    const canOpen = (id: string): boolean =>
      area === 'system' || canOpenView(access, id, this.modelId);
    const definition = findDefinition(metadata.data, viewId, canOpen);
    // WHY: views that the user cannot open count as unknown, so nobody learns that they exist.
    return definition === undefined || !canOpen(viewId) || !isInArea(definition, area, this.schemas)
      ? fail('not_found', `View ${viewId} not found`)
      : {
          isOk: true,
          data: {
            definition: {
              ...definition,
              linkOptions: this.getLinkOptions(metadata.data, definition, canOpen),
            },
            metadata: metadata.data,
          },
        };
  }
}

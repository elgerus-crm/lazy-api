/* tslint:disable */
/* eslint-disable */
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import type { TsoaRoute } from '@tsoa/runtime';
import { fetchMiddlewares } from '@tsoa/runtime';
import { ExpressTemplateService } from '@tsoa/runtime/express';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { UiViewController } from './../controllers/ui-view.controller.js';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { SystemViewController } from './../controllers/system-view.controller.js';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { ModelViewController } from './../controllers/model-view.controller.js';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { MetadataController } from './../controllers/metadata.controller.js';
// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
import { MenuController } from './../controllers/menu.controller.js';
import { iocContainer } from './../ioc.js';
import type { IocContainer, IocContainerFactory } from '@tsoa/runtime';
import type { Request as ExRequest, Response as ExResponse, RequestHandler, Router } from 'express';

// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

const models: TsoaRoute.Models = {};
const templateService = new ExpressTemplateService(models, {
  noImplicitAdditionalProperties: 'throw-on-extras',
  bodyCoercion: true,
});

// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

export function RegisterRoutes(app: Router) {
  // ###########################################################################################################
  //  NOTE: If you do not see routes for all of your controllers in this file, then you might not have informed tsoa of where to look
  //      Please look into the "controllerPathGlobs" config option described in the readme: https://github.com/lukeautry/tsoa
  // ###########################################################################################################

  const argsUiViewController_getView: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    parentField: { in: 'query', name: 'parentField', dataType: 'string' },
    parentId: { in: 'query', name: 'parentId', dataType: 'string' },
  };
  app.get(
    '/api/v1/view/:viewId',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.getView),

    async function UiViewController_getView(request: ExRequest, response: ExResponse, next: any) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_getView,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'getView',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsUiViewController_createViewEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entity: { in: 'body', name: 'entity', required: true, dataType: 'any' },
  };
  app.post(
    '/api/v1/view/:viewId',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.createViewEntity),

    async function UiViewController_createViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_createViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'createViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsUiViewController_listViewRecords: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    query: { in: 'query', name: 'query', dataType: 'string' },
    sort: { in: 'query', name: 'sort', dataType: 'string' },
    offset: { in: 'query', name: 'offset', dataType: 'double' },
    limit: { in: 'query', name: 'limit', dataType: 'double' },
  };
  app.get(
    '/api/v1/view/:viewId/records',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.listViewRecords),

    async function UiViewController_listViewRecords(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_listViewRecords,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'listViewRecords',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsUiViewController_listViewChoices: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    field: { in: 'path', name: 'field', required: true, dataType: 'string' },
    query: { in: 'query', name: 'query', dataType: 'string' },
    limit: { in: 'query', name: 'limit', dataType: 'double' },
  };
  app.get(
    '/api/v1/view/:viewId/choices/:field',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.listViewChoices),

    async function UiViewController_listViewChoices(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_listViewChoices,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'listViewChoices',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsUiViewController_getViewNeighbours: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    query: { in: 'query', name: 'query', dataType: 'string' },
    sort: { in: 'query', name: 'sort', dataType: 'string' },
  };
  app.get(
    '/api/v1/view/:viewId/:entityId/neighbours',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.getViewNeighbours),

    async function UiViewController_getViewNeighbours(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_getViewNeighbours,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'getViewNeighbours',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsUiViewController_getViewByEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
  };
  app.get(
    '/api/v1/view/:viewId/:entityId',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.getViewByEntity),

    async function UiViewController_getViewByEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_getViewByEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'getViewByEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsUiViewController_saveViewEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    entity: { in: 'body', name: 'entity', required: true, dataType: 'any' },
  };
  app.put(
    '/api/v1/view/:viewId/:entityId',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.saveViewEntity),

    async function UiViewController_saveViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_saveViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'saveViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsUiViewController_deleteViewEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
  };
  app.delete(
    '/api/v1/view/:viewId/:entityId',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.deleteViewEntity),

    async function UiViewController_deleteViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_deleteViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'deleteViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsUiViewController_listViewLinked: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    viewItemId: { in: 'path', name: 'viewItemId', required: true, dataType: 'string' },
    offset: { in: 'query', name: 'offset', dataType: 'double' },
    limit: { in: 'query', name: 'limit', dataType: 'double' },
  };
  app.get(
    '/api/v1/view/:viewId/:entityId/linked/:viewItemId',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.listViewLinked),

    async function UiViewController_listViewLinked(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_listViewLinked,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'listViewLinked',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsUiViewController_listViewLinkCandidates: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    viewItemId: { in: 'path', name: 'viewItemId', required: true, dataType: 'string' },
    query: { in: 'query', name: 'query', dataType: 'string' },
    limit: { in: 'query', name: 'limit', dataType: 'double' },
  };
  app.get(
    '/api/v1/view/:viewId/:entityId/linked/:viewItemId/candidates',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.listViewLinkCandidates),

    async function UiViewController_listViewLinkCandidates(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_listViewLinkCandidates,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'listViewLinkCandidates',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsUiViewController_linkViewEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    viewItemId: { in: 'path', name: 'viewItemId', required: true, dataType: 'string' },
    target: { in: 'body', name: 'target', required: true, dataType: 'any' },
  };
  app.post(
    '/api/v1/view/:viewId/:entityId/linked/:viewItemId',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.linkViewEntity),

    async function UiViewController_linkViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_linkViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'linkViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsUiViewController_unlinkViewEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    viewItemId: { in: 'path', name: 'viewItemId', required: true, dataType: 'string' },
    linkedId: { in: 'path', name: 'linkedId', required: true, dataType: 'string' },
  };
  app.delete(
    '/api/v1/view/:viewId/:entityId/linked/:viewItemId/:linkedId',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.unlinkViewEntity),

    async function UiViewController_unlinkViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_unlinkViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'unlinkViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsUiViewController_runViewEvent: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    event: { in: 'body', name: 'event', required: true, dataType: 'any' },
  };
  app.post(
    '/api/v1/view/:viewId/:entityId/events',
    ...fetchMiddlewares<RequestHandler>(UiViewController),
    ...fetchMiddlewares<RequestHandler>(UiViewController.prototype.runViewEvent),

    async function UiViewController_runViewEvent(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsUiViewController_runViewEvent,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<UiViewController>(UiViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'runViewEvent',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_getSystemView: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    parentField: { in: 'query', name: 'parentField', dataType: 'string' },
    parentId: { in: 'query', name: 'parentId', dataType: 'string' },
  };
  app.get(
    '/api/v1/system/view/:viewId',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(SystemViewController.prototype.getSystemView),

    async function SystemViewController_getSystemView(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_getSystemView,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'getSystemView',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_createSystemViewEntity: Record<string, TsoaRoute.ParameterSchema> =
    {
      request: { in: 'request', name: 'request', required: true, dataType: 'object' },
      viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
      entity: { in: 'body', name: 'entity', required: true, dataType: 'any' },
    };
  app.post(
    '/api/v1/system/view/:viewId',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(SystemViewController.prototype.createSystemViewEntity),

    async function SystemViewController_createSystemViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_createSystemViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'createSystemViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_listSystemViewRecords: Record<string, TsoaRoute.ParameterSchema> =
    {
      request: { in: 'request', name: 'request', required: true, dataType: 'object' },
      viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
      query: { in: 'query', name: 'query', dataType: 'string' },
      sort: { in: 'query', name: 'sort', dataType: 'string' },
      offset: { in: 'query', name: 'offset', dataType: 'double' },
      limit: { in: 'query', name: 'limit', dataType: 'double' },
    };
  app.get(
    '/api/v1/system/view/:viewId/records',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(SystemViewController.prototype.listSystemViewRecords),

    async function SystemViewController_listSystemViewRecords(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_listSystemViewRecords,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'listSystemViewRecords',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_listSystemViewChoices: Record<string, TsoaRoute.ParameterSchema> =
    {
      request: { in: 'request', name: 'request', required: true, dataType: 'object' },
      viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
      field: { in: 'path', name: 'field', required: true, dataType: 'string' },
      query: { in: 'query', name: 'query', dataType: 'string' },
      limit: { in: 'query', name: 'limit', dataType: 'double' },
    };
  app.get(
    '/api/v1/system/view/:viewId/choices/:field',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(SystemViewController.prototype.listSystemViewChoices),

    async function SystemViewController_listSystemViewChoices(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_listSystemViewChoices,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'listSystemViewChoices',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_getSystemViewNeighbours: Record<
    string,
    TsoaRoute.ParameterSchema
  > = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    query: { in: 'query', name: 'query', dataType: 'string' },
    sort: { in: 'query', name: 'sort', dataType: 'string' },
  };
  app.get(
    '/api/v1/system/view/:viewId/:entityId/neighbours',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(SystemViewController.prototype.getSystemViewNeighbours),

    async function SystemViewController_getSystemViewNeighbours(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_getSystemViewNeighbours,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'getSystemViewNeighbours',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_getSystemViewByEntity: Record<string, TsoaRoute.ParameterSchema> =
    {
      request: { in: 'request', name: 'request', required: true, dataType: 'object' },
      viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
      entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    };
  app.get(
    '/api/v1/system/view/:viewId/:entityId',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(SystemViewController.prototype.getSystemViewByEntity),

    async function SystemViewController_getSystemViewByEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_getSystemViewByEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'getSystemViewByEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_saveSystemViewEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    entity: { in: 'body', name: 'entity', required: true, dataType: 'any' },
  };
  app.put(
    '/api/v1/system/view/:viewId/:entityId',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(SystemViewController.prototype.saveSystemViewEntity),

    async function SystemViewController_saveSystemViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_saveSystemViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'saveSystemViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_deleteSystemViewEntity: Record<string, TsoaRoute.ParameterSchema> =
    {
      request: { in: 'request', name: 'request', required: true, dataType: 'object' },
      viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
      entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    };
  app.delete(
    '/api/v1/system/view/:viewId/:entityId',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(SystemViewController.prototype.deleteSystemViewEntity),

    async function SystemViewController_deleteSystemViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_deleteSystemViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'deleteSystemViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_listSystemViewLinked: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    viewItemId: { in: 'path', name: 'viewItemId', required: true, dataType: 'string' },
    offset: { in: 'query', name: 'offset', dataType: 'double' },
    limit: { in: 'query', name: 'limit', dataType: 'double' },
  };
  app.get(
    '/api/v1/system/view/:viewId/:entityId/linked/:viewItemId',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(SystemViewController.prototype.listSystemViewLinked),

    async function SystemViewController_listSystemViewLinked(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_listSystemViewLinked,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'listSystemViewLinked',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_listSystemViewLinkCandidates: Record<
    string,
    TsoaRoute.ParameterSchema
  > = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    viewItemId: { in: 'path', name: 'viewItemId', required: true, dataType: 'string' },
    query: { in: 'query', name: 'query', dataType: 'string' },
    limit: { in: 'query', name: 'limit', dataType: 'double' },
  };
  app.get(
    '/api/v1/system/view/:viewId/:entityId/linked/:viewItemId/candidates',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(
      SystemViewController.prototype.listSystemViewLinkCandidates,
    ),

    async function SystemViewController_listSystemViewLinkCandidates(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_listSystemViewLinkCandidates,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'listSystemViewLinkCandidates',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_linkSystemViewEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    viewItemId: { in: 'path', name: 'viewItemId', required: true, dataType: 'string' },
    target: { in: 'body', name: 'target', required: true, dataType: 'any' },
  };
  app.post(
    '/api/v1/system/view/:viewId/:entityId/linked/:viewItemId',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(SystemViewController.prototype.linkSystemViewEntity),

    async function SystemViewController_linkSystemViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_linkSystemViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'linkSystemViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_unlinkSystemViewEntity: Record<string, TsoaRoute.ParameterSchema> =
    {
      request: { in: 'request', name: 'request', required: true, dataType: 'object' },
      viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
      entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
      viewItemId: { in: 'path', name: 'viewItemId', required: true, dataType: 'string' },
      linkedId: { in: 'path', name: 'linkedId', required: true, dataType: 'string' },
    };
  app.delete(
    '/api/v1/system/view/:viewId/:entityId/linked/:viewItemId/:linkedId',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(SystemViewController.prototype.unlinkSystemViewEntity),

    async function SystemViewController_unlinkSystemViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_unlinkSystemViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'unlinkSystemViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsSystemViewController_runSystemViewEvent: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    event: { in: 'body', name: 'event', required: true, dataType: 'any' },
  };
  app.post(
    '/api/v1/system/view/:viewId/:entityId/events',
    ...fetchMiddlewares<RequestHandler>(SystemViewController),
    ...fetchMiddlewares<RequestHandler>(SystemViewController.prototype.runSystemViewEvent),

    async function SystemViewController_runSystemViewEvent(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsSystemViewController_runSystemViewEvent,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<SystemViewController>(SystemViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'runSystemViewEvent',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_getModelView: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    parentField: { in: 'query', name: 'parentField', dataType: 'string' },
    parentId: { in: 'query', name: 'parentId', dataType: 'string' },
  };
  app.get(
    '/api/v1/model/:modelId/view/:viewId',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.getModelView),

    async function ModelViewController_getModelView(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_getModelView,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'getModelView',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_createModelViewEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entity: { in: 'body', name: 'entity', required: true, dataType: 'any' },
  };
  app.post(
    '/api/v1/model/:modelId/view/:viewId',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.createModelViewEntity),

    async function ModelViewController_createModelViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_createModelViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'createModelViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_listModelViewRecords: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    query: { in: 'query', name: 'query', dataType: 'string' },
    sort: { in: 'query', name: 'sort', dataType: 'string' },
    offset: { in: 'query', name: 'offset', dataType: 'double' },
    limit: { in: 'query', name: 'limit', dataType: 'double' },
  };
  app.get(
    '/api/v1/model/:modelId/view/:viewId/records',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.listModelViewRecords),

    async function ModelViewController_listModelViewRecords(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_listModelViewRecords,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'listModelViewRecords',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_listModelViewChoices: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    field: { in: 'path', name: 'field', required: true, dataType: 'string' },
    query: { in: 'query', name: 'query', dataType: 'string' },
    limit: { in: 'query', name: 'limit', dataType: 'double' },
  };
  app.get(
    '/api/v1/model/:modelId/view/:viewId/choices/:field',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.listModelViewChoices),

    async function ModelViewController_listModelViewChoices(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_listModelViewChoices,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'listModelViewChoices',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_getModelViewNeighbours: Record<string, TsoaRoute.ParameterSchema> =
    {
      request: { in: 'request', name: 'request', required: true, dataType: 'object' },
      modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
      viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
      entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
      query: { in: 'query', name: 'query', dataType: 'string' },
      sort: { in: 'query', name: 'sort', dataType: 'string' },
    };
  app.get(
    '/api/v1/model/:modelId/view/:viewId/:entityId/neighbours',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.getModelViewNeighbours),

    async function ModelViewController_getModelViewNeighbours(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_getModelViewNeighbours,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'getModelViewNeighbours',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_getModelViewByEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
  };
  app.get(
    '/api/v1/model/:modelId/view/:viewId/:entityId',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.getModelViewByEntity),

    async function ModelViewController_getModelViewByEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_getModelViewByEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'getModelViewByEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_saveModelViewEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    entity: { in: 'body', name: 'entity', required: true, dataType: 'any' },
  };
  app.put(
    '/api/v1/model/:modelId/view/:viewId/:entityId',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.saveModelViewEntity),

    async function ModelViewController_saveModelViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_saveModelViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'saveModelViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_deleteModelViewEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
  };
  app.delete(
    '/api/v1/model/:modelId/view/:viewId/:entityId',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.deleteModelViewEntity),

    async function ModelViewController_deleteModelViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_deleteModelViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'deleteModelViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_listModelViewLinked: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    viewItemId: { in: 'path', name: 'viewItemId', required: true, dataType: 'string' },
    offset: { in: 'query', name: 'offset', dataType: 'double' },
    limit: { in: 'query', name: 'limit', dataType: 'double' },
  };
  app.get(
    '/api/v1/model/:modelId/view/:viewId/:entityId/linked/:viewItemId',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.listModelViewLinked),

    async function ModelViewController_listModelViewLinked(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_listModelViewLinked,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'listModelViewLinked',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_listModelViewLinkCandidates: Record<
    string,
    TsoaRoute.ParameterSchema
  > = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    viewItemId: { in: 'path', name: 'viewItemId', required: true, dataType: 'string' },
    query: { in: 'query', name: 'query', dataType: 'string' },
    limit: { in: 'query', name: 'limit', dataType: 'double' },
  };
  app.get(
    '/api/v1/model/:modelId/view/:viewId/:entityId/linked/:viewItemId/candidates',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.listModelViewLinkCandidates),

    async function ModelViewController_listModelViewLinkCandidates(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_listModelViewLinkCandidates,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'listModelViewLinkCandidates',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_linkModelViewEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    viewItemId: { in: 'path', name: 'viewItemId', required: true, dataType: 'string' },
    target: { in: 'body', name: 'target', required: true, dataType: 'any' },
  };
  app.post(
    '/api/v1/model/:modelId/view/:viewId/:entityId/linked/:viewItemId',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.linkModelViewEntity),

    async function ModelViewController_linkModelViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_linkModelViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'linkModelViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_unlinkModelViewEntity: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    viewItemId: { in: 'path', name: 'viewItemId', required: true, dataType: 'string' },
    linkedId: { in: 'path', name: 'linkedId', required: true, dataType: 'string' },
  };
  app.delete(
    '/api/v1/model/:modelId/view/:viewId/:entityId/linked/:viewItemId/:linkedId',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.unlinkModelViewEntity),

    async function ModelViewController_unlinkModelViewEntity(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_unlinkModelViewEntity,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'unlinkModelViewEntity',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsModelViewController_runModelViewEvent: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    modelId: { in: 'path', name: 'modelId', required: true, dataType: 'string' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    event: { in: 'body', name: 'event', required: true, dataType: 'any' },
  };
  app.post(
    '/api/v1/model/:modelId/view/:viewId/:entityId/events',
    ...fetchMiddlewares<RequestHandler>(ModelViewController),
    ...fetchMiddlewares<RequestHandler>(ModelViewController.prototype.runModelViewEvent),

    async function ModelViewController_runModelViewEvent(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsModelViewController_runModelViewEvent,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<ModelViewController>(ModelViewController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'runModelViewEvent',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsMetadataController_getMetadata: Record<string, TsoaRoute.ParameterSchema> = {};
  app.get(
    '/api/v1/metadata',
    ...fetchMiddlewares<RequestHandler>(MetadataController),
    ...fetchMiddlewares<RequestHandler>(MetadataController.prototype.getMetadata),

    async function MetadataController_getMetadata(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsMetadataController_getMetadata,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<MetadataController>(MetadataController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'getMetadata',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsMetadataController_createMetadataRow: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entity: { in: 'body', name: 'entity', required: true, dataType: 'any' },
  };
  app.post(
    '/api/v1/metadata/:viewId',
    ...fetchMiddlewares<RequestHandler>(MetadataController),
    ...fetchMiddlewares<RequestHandler>(MetadataController.prototype.createMetadataRow),

    async function MetadataController_createMetadataRow(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsMetadataController_createMetadataRow,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<MetadataController>(MetadataController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'createMetadataRow',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsMetadataController_saveMetadataRow: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
    viewId: { in: 'path', name: 'viewId', required: true, dataType: 'string' },
    entityId: { in: 'path', name: 'entityId', required: true, dataType: 'string' },
    entity: { in: 'body', name: 'entity', required: true, dataType: 'any' },
  };
  app.put(
    '/api/v1/metadata/:viewId/:entityId',
    ...fetchMiddlewares<RequestHandler>(MetadataController),
    ...fetchMiddlewares<RequestHandler>(MetadataController.prototype.saveMetadataRow),

    async function MetadataController_saveMetadataRow(
      request: ExRequest,
      response: ExResponse,
      next: any,
    ) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsMetadataController_saveMetadataRow,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<MetadataController>(MetadataController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'saveMetadataRow',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
  const argsMenuController_getMenu: Record<string, TsoaRoute.ParameterSchema> = {
    request: { in: 'request', name: 'request', required: true, dataType: 'object' },
  };
  app.get(
    '/api/v1/menu',
    ...fetchMiddlewares<RequestHandler>(MenuController),
    ...fetchMiddlewares<RequestHandler>(MenuController.prototype.getMenu),

    async function MenuController_getMenu(request: ExRequest, response: ExResponse, next: any) {
      // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

      let validatedArgs: any[] = [];
      try {
        validatedArgs = templateService.getValidatedArgs({
          args: argsMenuController_getMenu,
          request,
          response,
          next,
        });

        const container: IocContainer =
          typeof iocContainer === 'function'
            ? (iocContainer as IocContainerFactory)(request)
            : iocContainer;

        const controller: any = await container.get<MenuController>(MenuController);
        if (typeof controller['setStatus'] === 'function') {
          controller.setStatus(undefined);
        }

        await templateService.apiHandler({
          methodName: 'getMenu',
          controller,
          response,
          next,
          validatedArgs,
          successStatus: undefined,
        });
      } catch (err) {
        return next(err);
      }
    },
  );
  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

  // WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa
}

// WARNING: This file was auto-generated with tsoa. Please do not modify it. Re-run tsoa to re-generate this file: https://github.com/lukeautry/tsoa

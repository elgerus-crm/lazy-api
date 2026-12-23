import type { Request as ExpressRequest } from 'express';
import { inject, injectable } from 'tsyringe';

import { Get, Request, Route, Tags } from '@tsoa/runtime';

import type { User } from '@api/auth/users.ts';
import { MenuService } from '@api/service/menu.service.ts';
import { ADMINISTRATOR_ROLE } from '@api/service/system-defaults.ts';
import type { IUserAccess } from '@api/service/user-access.ts';
import { ApiController } from './api-controller.ts';

/** The views that the signed-in user may open. */
@Route('api/v1/menu')
@Tags('menu')
@injectable()
export class MenuController extends ApiController {
  private readonly menuService: MenuService;

  constructor(@inject(MenuService) menuService: MenuService) {
    super();
    this.menuService = menuService;
  }

  @Get()
  public async getMenu(@Request() request: ExpressRequest): Promise<object> {
    // `requireUser` in src/auth puts the user and the access here.
    const user = request.res?.locals.user as User;
    const access = request.res?.locals.access as IUserAccess;
    return this.respond(await this.menuService.list(access, user.role === ADMINISTRATOR_ROLE));
  }
}

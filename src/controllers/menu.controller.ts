import type { Request as ExpressRequest } from 'express';
import { inject, injectable } from 'tsyringe';

import { Get, Request, Route, Tags } from '@tsoa/runtime';

import type { User } from '@api/auth/users.ts';
import { MenuService } from '@api/services/menu.service.ts';
import { ADMINISTRATOR_ROLE } from '@api/services/system-defaults.ts';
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
    // `requireUser` in src/auth puts the user here.
    const user = request.res?.locals.user as User;
    return this.respond(await this.menuService.list(user.role === ADMINISTRATOR_ROLE));
  }
}

import type { NextFunction, Request, Response } from "express";

import type { StateDetailDto } from "../dtos/state-detail.dto.ts";
import type { StateListPageDto } from "../dtos/state-list-page.dto.ts";
import { listStatesQuerySchema } from "../schemas/list-states-query.schema.ts";
import { stateDetailParamsSchema } from "../schemas/state-detail-params.schema.ts";
import { stateDetailQuerySchema } from "../schemas/state-detail-query.schema.ts";
import type { GetStateDetailQuery } from "../types/get-state-detail-query.ts";
import type { ListStatesQuery } from "../types/list-states-query.ts";

type StateRoutes = Readonly<{
  getStateDetail(input: GetStateDetailQuery): Promise<StateDetailDto>;
  listStates(input: ListStatesQuery): Promise<StateListPageDto>;
}>;

/**
 * Translates state HTTP requests into service calls and JSON responses.
 */
export class StatesController {
  /**
   * Creates a controller over the state use cases.
   * @param statesService - State list and detail operations.
   */
  public constructor(private readonly statesService: StateRoutes) {}

  /**
   * Returns one page of states.
   * @param request - HTTP request whose query carries page and page size.
   * @param response - HTTP response that receives the page DTO.
   * @param next - Forwards validation and service errors.
   */
  public async listStates(
    request: Request,
    response: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const query = listStatesQuerySchema.parse(request.query);
      const page = await this.statesService.listStates(query);
      response.status(200).json(page);
    } catch (error: unknown) {
      next(error);
    }
  }

  /**
   * Returns one state and one county page.
   * @param request - HTTP request with the state path segment and county page query.
   * @param response - HTTP response that receives the detail DTO.
   * @param next - Forwards validation and service errors.
   */
  public async getStateDetail(
    request: Request,
    response: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const params = stateDetailParamsSchema.parse(request.params);
      const query = stateDetailQuerySchema.parse(request.query);
      const detail = await this.statesService.getStateDetail({
        page: query.page,
        pageSize: query.pageSize,
        stateName: params.stateName,
      });
      response.status(200).json(detail);
    } catch (error: unknown) {
      next(error);
    }
  }
}

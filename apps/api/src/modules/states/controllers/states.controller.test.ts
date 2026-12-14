import type { NextFunction, Request, Response } from "express";
import { describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";

import { AppError } from "../../../core/errors/app-error.ts";
import type { StateDetailDto } from "../dtos/state-detail.dto.ts";
import type { StateListPageDto } from "../dtos/state-list-page.dto.ts";
import type { GetStateDetailQuery } from "../types/get-state-detail-query.ts";
import type { ListStatesQuery } from "../types/list-states-query.ts";
import { StatesController } from "./states.controller.ts";

const STATE_LIST_PAGE: StateListPageDto = {
  items: [
    {
      counties: 67,
      detail: "https://api.example.com/api/state/Alabama",
      population: 5024279,
      state: "Alabama",
    },
  ],
  pagination: {
    hasNextPage: true,
    hasPreviousPage: false,
    page: 3,
    pageSize: 5,
    totalItems: 51,
    totalPages: 11,
  },
};

const STATE_DETAIL: StateDetailDto = {
  counties: 67,
  countyPopulation: 4900000,
  items: [{ name: "Autauga", population: 58805 }],
  pagination: {
    hasNextPage: true,
    hasPreviousPage: true,
    page: 2,
    pageSize: 10,
    totalItems: 67,
    totalPages: 7,
  },
  population: 5024279,
  populationMatch: false,
  state: "Alabama",
};

type RecordedResponse = {
  body: unknown;
  statusCode: number | undefined;
};

type StateRoutes = Readonly<{
  getStateDetail: (input: GetStateDetailQuery) => Promise<StateDetailDto>;
  listStates: (input: ListStatesQuery) => Promise<StateListPageDto>;
}>;

function createRequest(input: {
  params?: Readonly<Record<string, string>>;
  query?: Readonly<Record<string, string>>;
}): Request {
  return {
    params: input.params ?? {},
    query: input.query ?? {},
  } as Request;
}

function createNextDouble(): {
  calls: unknown[];
  next: NextFunction;
} {
  const calls: unknown[] = [];
  const next = (error?: unknown): void => {
    calls.push(error);
  };
  return { calls, next: next as NextFunction };
}

function createResponseDouble(): {
  record: RecordedResponse;
  response: Response;
} {
  const record: RecordedResponse = {
    body: undefined,
    statusCode: undefined,
  };
  const response = {
    json(body: unknown): Response {
      record.body = body;
      return response as Response;
    },
    status(statusCode: number): Response {
      record.statusCode = statusCode;
      return response as Response;
    },
  };
  return { record, response: response as Response };
}

describe("StatesController", () => {
  it("parses state pagination, calls the service, and returns the page", async () => {
    const listStates = vi.fn(() => {
      return Promise.resolve(STATE_LIST_PAGE);
    });
    const controller = new StatesController({
      getStateDetail: vi.fn(),
      listStates,
    } satisfies StateRoutes);
    const { record, response } = createResponseDouble();
    const next = createNextDouble();
    await controller.listStates(
      createRequest({ query: { page: "3", pageSize: "5" } }),
      response,
      next.next,
    );
    expect(listStates).toHaveBeenCalledOnce();
    expect(listStates).toHaveBeenCalledWith({ page: 3, pageSize: 5 });
    expect(record.statusCode).toBe(200);
    expect(record.body).toEqual(STATE_LIST_PAGE);
    expect(next.calls).toEqual([]);
  });

  it("applies the state list defaults when pagination is omitted", async () => {
    const listStates = vi.fn(() => {
      return Promise.resolve(STATE_LIST_PAGE);
    });
    const controller = new StatesController({
      getStateDetail: vi.fn(),
      listStates,
    } satisfies StateRoutes);
    const { record, response } = createResponseDouble();
    await controller.listStates(
      createRequest({ query: {} }),
      response,
      createNextDouble().next,
    );
    expect(listStates).toHaveBeenCalledWith({ page: 1, pageSize: 20 });
    expect(record.statusCode).toBe(200);
  });

  it("forwards invalid state pagination to the error handler", async () => {
    const listStates = vi.fn();
    const controller = new StatesController({
      getStateDetail: vi.fn(),
      listStates,
    } satisfies StateRoutes);
    const { record, response } = createResponseDouble();
    const next = createNextDouble();
    await controller.listStates(
      createRequest({ query: { page: "0", pageSize: "101" } }),
      response,
      next.next,
    );
    expect(listStates).not.toHaveBeenCalled();
    expect(record.statusCode).toBeUndefined();
    expect(record.body).toBeUndefined();
    expect(next.calls).toHaveLength(1);
    expect(next.calls[0]).toBeInstanceOf(ZodError);
  });

  it("parses a detail path and county page, then returns the service DTO", async () => {
    const getStateDetail = vi.fn(() => {
      return Promise.resolve(STATE_DETAIL);
    });
    const controller = new StatesController({
      getStateDetail,
      listStates: vi.fn(),
    } satisfies StateRoutes);
    const { record, response } = createResponseDouble();
    const next = createNextDouble();
    await controller.getStateDetail(
      createRequest({
        params: { stateName: "New+York" },
        query: { page: "2", pageSize: "10" },
      }),
      response,
      next.next,
    );
    expect(getStateDetail).toHaveBeenCalledOnce();
    expect(getStateDetail).toHaveBeenCalledWith({
      page: 2,
      pageSize: 10,
      stateName: "New+York",
    });
    expect(record.statusCode).toBe(200);
    expect(record.body).toEqual(STATE_DETAIL);
    expect(next.calls).toEqual([]);
  });

  it("uses the county page defaults when detail pagination is omitted", async () => {
    const getStateDetail = vi.fn(() => {
      return Promise.resolve(STATE_DETAIL);
    });
    const controller = new StatesController({
      getStateDetail,
      listStates: vi.fn(),
    } satisfies StateRoutes);
    const { response } = createResponseDouble();
    await controller.getStateDetail(
      createRequest({ params: { stateName: "Maine" }, query: {} }),
      response,
      createNextDouble().next,
    );
    expect(getStateDetail).toHaveBeenCalledWith({
      page: 1,
      pageSize: 50,
      stateName: "Maine",
    });
  });

  it("forwards service errors without writing a response", async () => {
    const notFound = new AppError({
      code: "NOT_FOUND",
      message: "State not found",
      statusCode: 404,
    });
    const controller = new StatesController({
      getStateDetail: vi.fn(() => {
        return Promise.reject(notFound);
      }),
      listStates: vi.fn(),
    } satisfies StateRoutes);
    const { record, response } = createResponseDouble();
    const next = createNextDouble();
    await controller.getStateDetail(
      createRequest({ params: { stateName: "Missing" }, query: {} }),
      response,
      next.next,
    );
    expect(record.statusCode).toBeUndefined();
    expect(record.body).toBeUndefined();
    expect(next.calls).toEqual([notFound]);
  });
});

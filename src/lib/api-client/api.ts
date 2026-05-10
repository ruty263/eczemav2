import { useMutation, useQuery } from "@tanstack/react-query";
import type {
  MutationFunction,
  QueryFunction,
  QueryKey,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
  UseQueryResult,
} from "@tanstack/react-query";

import type {
  CorrelationPoint,
  CreateLogBody,
  CreateSuspectBody,
  DashboardSummary,
  DetectiveInsight,
  ExportPdfBody,
  GetDashboardCorrelationsParams,
  GetLogsParams,
  HealthStatus,
  Log,
  Suspect,
} from "./api.schemas";

import { customFetch } from "./custom-fetch";
import type { ErrorType, BodyType } from "./custom-fetch";

type AwaitedInput<T> = PromiseLike<T> | T;

type Awaited<O> = O extends AwaitedInput<infer T> ? T : never;

type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];

export const getHealthCheckUrl = () => {
  return `/api/healthz`;
};

export const healthCheck = async (
  options?: RequestInit,
): Promise<HealthStatus> => {
  return customFetch<HealthStatus>(getHealthCheckUrl(), {
    ...options,
    method: "GET",
  });
};

export const getHealthCheckQueryKey = () => {
  return [`/api/healthz`] as const;
};

export const getHealthCheckQueryOptions = <
  TData = Awaited<ReturnType<typeof healthCheck>>,
  TError = ErrorType<unknown>,
>(options?: {
  query?: UseQueryOptions<
    Awaited<ReturnType<typeof healthCheck>>,
    TError,
    TData
  >;
  request?: SecondParameter<typeof customFetch>;
}) => {
  const { query: queryOptions, request: requestOptions } = options ?? {};

  const queryKey = queryOptions?.queryKey ?? getHealthCheckQueryKey();

  const queryFn: QueryFunction<Awaited<ReturnType<typeof healthCheck>>> = ({
    signal,
  }) => healthCheck({ signal, ...requestOptions });

  return { queryKey, queryFn, ...queryOptions } as UseQueryOptions<
    Awaited<ReturnType<typeof healthCheck>>,
    TError,
    TData
  > & { queryKey: QueryKey };
};

export type HealthCheckQueryResult = NonNullable<
  Awaited<ReturnType<typeof healthCheck>>
>;
export type HealthCheckQueryError = ErrorType<unknown>;

export function useHealthCheck<
  TData = Awaited<ReturnType<typeof healthCheck>>,
  TError = ErrorType<unknown>,
>(options?: {
  query?: UseQueryOptions<
    Awaited<ReturnType<typeof healthCheck>>,
    TError,
    TData
  >;
  request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = getHealthCheckQueryOptions(options);

  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
  };

  return { ...query, queryKey: queryOptions.queryKey };
}

export const getGetLogsUrl = (params?: GetLogsParams) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined) {
      normalizedParams.append(key, value === null ? "null" : value.toString());
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0
    ? `/api/logs?${stringifiedParams}`
    : `/api/logs`;
};

export const getLogs = async (
  params?: GetLogsParams,
  options?: RequestInit,
): Promise<Log[]> => {
  return customFetch<Log[]>(getGetLogsUrl(params), {
    ...options,
    method: "GET",
  });
};

export const getGetLogsQueryKey = (params?: GetLogsParams) => {
  return [`/api/logs`, ...(params ? [params] : [])] as const;
};

export const getGetLogsQueryOptions = <
  TData = Awaited<ReturnType<typeof getLogs>>,
  TError = ErrorType<unknown>,
>(
  params?: GetLogsParams,
  options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getLogs>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
  },
) => {
  const { query: queryOptions, request: requestOptions } = options ?? {};

  const queryKey = queryOptions?.queryKey ?? getGetLogsQueryKey(params);

  const queryFn: QueryFunction<Awaited<ReturnType<typeof getLogs>>> = ({
    signal,
  }) => getLogs(params, { signal, ...requestOptions });

  return { queryKey, queryFn, ...queryOptions } as UseQueryOptions<
    Awaited<ReturnType<typeof getLogs>>,
    TError,
    TData
  > & { queryKey: QueryKey };
};

export type GetLogsQueryResult = NonNullable<
  Awaited<ReturnType<typeof getLogs>>
>;
export type GetLogsQueryError = ErrorType<unknown>;

export function useGetLogs<
  TData = Awaited<ReturnType<typeof getLogs>>,
  TError = ErrorType<unknown>,
>(
  params?: GetLogsParams,
  options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getLogs>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
  },
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = getGetLogsQueryOptions(params, options);

  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
  };

  return { ...query, queryKey: queryOptions.queryKey };
}

export const getCreateLogUrl = () => {
  return `/api/logs`;
};

export const createLog = async (
  createLogBody: CreateLogBody,
  options?: RequestInit,
): Promise<Log> => {
  return customFetch<Log>(getCreateLogUrl(), {
    ...options,
    method: "POST",
    headers: { "Content-Type": "application/json", ...options?.headers },
    body: JSON.stringify(createLogBody),
  });
};

export const getCreateLogMutationOptions = <
  TError = ErrorType<unknown>,
  TContext = unknown,
>(options?: {
  mutation?: UseMutationOptions<
    Awaited<ReturnType<typeof createLog>>,
    TError,
    { data: BodyType<CreateLogBody> },
    TContext
  >;
  request?: SecondParameter<typeof customFetch>;
}): UseMutationOptions<
  Awaited<ReturnType<typeof createLog>>,
  TError,
  { data: BodyType<CreateLogBody> },
  TContext
> => {
  const mutationKey = ["createLog"];
  const { mutation: mutationOptions, request: requestOptions } = options
    ? options.mutation &&
      "mutationKey" in options.mutation &&
      options.mutation.mutationKey
      ? options
      : { ...options, mutation: { ...options.mutation, mutationKey } }
    : { mutation: { mutationKey }, request: undefined };

  const mutationFn: MutationFunction<
    Awaited<ReturnType<typeof createLog>>,
    { data: BodyType<CreateLogBody> }
  > = (props) => {
    const { data } = props ?? {};

    return createLog(data, requestOptions);
  };

  return { mutationFn, ...mutationOptions };
};

export type CreateLogMutationResult = NonNullable<
  Awaited<ReturnType<typeof createLog>>
>;
export type CreateLogMutationBody = BodyType<CreateLogBody>;
export type CreateLogMutationError = ErrorType<unknown>;

export const useCreateLog = <
  TError = ErrorType<unknown>,
  TContext = unknown,
>(options?: {
  mutation?: UseMutationOptions<
    Awaited<ReturnType<typeof createLog>>,
    TError,
    { data: BodyType<CreateLogBody> },
    TContext
  >;
  request?: SecondParameter<typeof customFetch>;
}): UseMutationResult<
  Awaited<ReturnType<typeof createLog>>,
  TError,
  { data: BodyType<CreateLogBody> },
  TContext
> => {
  return useMutation(getCreateLogMutationOptions(options));
};

export const getGetLogUrl = (id: number) => {
  return `/api/logs/${id}`;
};

export const getLog = async (
  id: number,
  options?: RequestInit,
): Promise<Log> => {
  return customFetch<Log>(getGetLogUrl(id), {
    ...options,
    method: "GET",
  });
};

export const getGetLogQueryKey = (id: number) => {
  return [`/api/logs/${id}`] as const;
};

export const getGetLogQueryOptions = <
  TData = Awaited<ReturnType<typeof getLog>>,
  TError = ErrorType<void>,
>(
  id: number,
  options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getLog>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
  },
) => {
  const { query: queryOptions, request: requestOptions } = options ?? {};

  const queryKey = queryOptions?.queryKey ?? getGetLogQueryKey(id);

  const queryFn: QueryFunction<Awaited<ReturnType<typeof getLog>>> = ({
    signal,
  }) => getLog(id, { signal, ...requestOptions });

  return {
    queryKey,
    queryFn,
    enabled: !!id,
    ...queryOptions,
  } as UseQueryOptions<Awaited<ReturnType<typeof getLog>>, TError, TData> & {
    queryKey: QueryKey;
  };
};

export type GetLogQueryResult = NonNullable<Awaited<ReturnType<typeof getLog>>>;
export type GetLogQueryError = ErrorType<void>;

export function useGetLog<
  TData = Awaited<ReturnType<typeof getLog>>,
  TError = ErrorType<void>,
>(
  id: number,
  options?: {
    query?: UseQueryOptions<Awaited<ReturnType<typeof getLog>>, TError, TData>;
    request?: SecondParameter<typeof customFetch>;
  },
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = getGetLogQueryOptions(id, options);

  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
  };

  return { ...query, queryKey: queryOptions.queryKey };
}

export const getGetSuspectsUrl = () => {
  return `/api/suspects`;
};

export const getSuspects = async (
  options?: RequestInit,
): Promise<Suspect[]> => {
  return customFetch<Suspect[]>(getGetSuspectsUrl(), {
    ...options,
    method: "GET",
  });
};

export const getGetSuspectsQueryKey = () => {
  return [`/api/suspects`] as const;
};

export const getGetSuspectsQueryOptions = <
  TData = Awaited<ReturnType<typeof getSuspects>>,
  TError = ErrorType<unknown>,
>(options?: {
  query?: UseQueryOptions<
    Awaited<ReturnType<typeof getSuspects>>,
    TError,
    TData
  >;
  request?: SecondParameter<typeof customFetch>;
}) => {
  const { query: queryOptions, request: requestOptions } = options ?? {};

  const queryKey = queryOptions?.queryKey ?? getGetSuspectsQueryKey();

  const queryFn: QueryFunction<Awaited<ReturnType<typeof getSuspects>>> = ({
    signal,
  }) => getSuspects({ signal, ...requestOptions });

  return { queryKey, queryFn, ...queryOptions } as UseQueryOptions<
    Awaited<ReturnType<typeof getSuspects>>,
    TError,
    TData
  > & { queryKey: QueryKey };
};

export type GetSuspectsQueryResult = NonNullable<
  Awaited<ReturnType<typeof getSuspects>>
>;
export type GetSuspectsQueryError = ErrorType<unknown>;

export function useGetSuspects<
  TData = Awaited<ReturnType<typeof getSuspects>>,
  TError = ErrorType<unknown>,
>(options?: {
  query?: UseQueryOptions<
    Awaited<ReturnType<typeof getSuspects>>,
    TError,
    TData
  >;
  request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = getGetSuspectsQueryOptions(options);

  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
  };

  return { ...query, queryKey: queryOptions.queryKey };
}

export const getCreateSuspectUrl = () => {
  return `/api/suspects`;
};

export const createSuspect = async (
  createSuspectBody: CreateSuspectBody,
  options?: RequestInit,
): Promise<Suspect> => {
  return customFetch<Suspect>(getCreateSuspectUrl(), {
    ...options,
    method: "POST",
    headers: { "Content-Type": "application/json", ...options?.headers },
    body: JSON.stringify(createSuspectBody),
  });
};

export const getCreateSuspectMutationOptions = <
  TError = ErrorType<unknown>,
  TContext = unknown,
>(options?: {
  mutation?: UseMutationOptions<
    Awaited<ReturnType<typeof createSuspect>>,
    TError,
    { data: BodyType<CreateSuspectBody> },
    TContext
  >;
  request?: SecondParameter<typeof customFetch>;
}): UseMutationOptions<
  Awaited<ReturnType<typeof createSuspect>>,
  TError,
  { data: BodyType<CreateSuspectBody> },
  TContext
> => {
  const mutationKey = ["createSuspect"];
  const { mutation: mutationOptions, request: requestOptions } = options
    ? options.mutation &&
      "mutationKey" in options.mutation &&
      options.mutation.mutationKey
      ? options
      : { ...options, mutation: { ...options.mutation, mutationKey } }
    : { mutation: { mutationKey }, request: undefined };

  const mutationFn: MutationFunction<
    Awaited<ReturnType<typeof createSuspect>>,
    { data: BodyType<CreateSuspectBody> }
  > = (props) => {
    const { data } = props ?? {};

    return createSuspect(data, requestOptions);
  };

  return { mutationFn, ...mutationOptions };
};

export type CreateSuspectMutationResult = NonNullable<
  Awaited<ReturnType<typeof createSuspect>>
>;
export type CreateSuspectMutationBody = BodyType<CreateSuspectBody>;
export type CreateSuspectMutationError = ErrorType<unknown>;

export const useCreateSuspect = <
  TError = ErrorType<unknown>,
  TContext = unknown,
>(options?: {
  mutation?: UseMutationOptions<
    Awaited<ReturnType<typeof createSuspect>>,
    TError,
    { data: BodyType<CreateSuspectBody> },
    TContext
  >;
  request?: SecondParameter<typeof customFetch>;
}): UseMutationResult<
  Awaited<ReturnType<typeof createSuspect>>,
  TError,
  { data: BodyType<CreateSuspectBody> },
  TContext
> => {
  return useMutation(getCreateSuspectMutationOptions(options));
};

export const getDeleteSuspectUrl = (id: number) => {
  return `/api/suspects/${id}`;
};

export const deleteSuspect = async (
  id: number,
  options?: RequestInit,
): Promise<void> => {
  return customFetch<void>(getDeleteSuspectUrl(id), {
    ...options,
    method: "DELETE",
  });
};

export const getDeleteSuspectMutationOptions = <
  TError = ErrorType<unknown>,
  TContext = unknown,
>(options?: {
  mutation?: UseMutationOptions<
    Awaited<ReturnType<typeof deleteSuspect>>,
    TError,
    { id: number },
    TContext
  >;
  request?: SecondParameter<typeof customFetch>;
}): UseMutationOptions<
  Awaited<ReturnType<typeof deleteSuspect>>,
  TError,
  { id: number },
  TContext
> => {
  const mutationKey = ["deleteSuspect"];
  const { mutation: mutationOptions, request: requestOptions } = options
    ? options.mutation &&
      "mutationKey" in options.mutation &&
      options.mutation.mutationKey
      ? options
      : { ...options, mutation: { ...options.mutation, mutationKey } }
    : { mutation: { mutationKey }, request: undefined };

  const mutationFn: MutationFunction<
    Awaited<ReturnType<typeof deleteSuspect>>,
    { id: number }
  > = (props) => {
    const { id } = props ?? {};

    return deleteSuspect(id, requestOptions);
  };

  return { mutationFn, ...mutationOptions };
};

export type DeleteSuspectMutationResult = NonNullable<
  Awaited<ReturnType<typeof deleteSuspect>>
>;

export type DeleteSuspectMutationError = ErrorType<unknown>;

export const useDeleteSuspect = <
  TError = ErrorType<unknown>,
  TContext = unknown,
>(options?: {
  mutation?: UseMutationOptions<
    Awaited<ReturnType<typeof deleteSuspect>>,
    TError,
    { id: number },
    TContext
  >;
  request?: SecondParameter<typeof customFetch>;
}): UseMutationResult<
  Awaited<ReturnType<typeof deleteSuspect>>,
  TError,
  { id: number },
  TContext
> => {
  return useMutation(getDeleteSuspectMutationOptions(options));
};

export const getGetDashboardSummaryUrl = () => {
  return `/api/dashboard/summary`;
};

export const getDashboardSummary = async (
  options?: RequestInit,
): Promise<DashboardSummary> => {
  return customFetch<DashboardSummary>(getGetDashboardSummaryUrl(), {
    ...options,
    method: "GET",
  });
};

export const getGetDashboardSummaryQueryKey = () => {
  return [`/api/dashboard/summary`] as const;
};

export const getGetDashboardSummaryQueryOptions = <
  TData = Awaited<ReturnType<typeof getDashboardSummary>>,
  TError = ErrorType<unknown>,
>(options?: {
  query?: UseQueryOptions<
    Awaited<ReturnType<typeof getDashboardSummary>>,
    TError,
    TData
  >;
  request?: SecondParameter<typeof customFetch>;
}) => {
  const { query: queryOptions, request: requestOptions } = options ?? {};

  const queryKey = queryOptions?.queryKey ?? getGetDashboardSummaryQueryKey();

  const queryFn: QueryFunction<
    Awaited<ReturnType<typeof getDashboardSummary>>
  > = ({ signal }) => getDashboardSummary({ signal, ...requestOptions });

  return { queryKey, queryFn, ...queryOptions } as UseQueryOptions<
    Awaited<ReturnType<typeof getDashboardSummary>>,
    TError,
    TData
  > & { queryKey: QueryKey };
};

export type GetDashboardSummaryQueryResult = NonNullable<
  Awaited<ReturnType<typeof getDashboardSummary>>
>;
export type GetDashboardSummaryQueryError = ErrorType<unknown>;

export function useGetDashboardSummary<
  TData = Awaited<ReturnType<typeof getDashboardSummary>>,
  TError = ErrorType<unknown>,
>(options?: {
  query?: UseQueryOptions<
    Awaited<ReturnType<typeof getDashboardSummary>>,
    TError,
    TData
  >;
  request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = getGetDashboardSummaryQueryOptions(options);

  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
  };

  return { ...query, queryKey: queryOptions.queryKey };
}

export const getGetDashboardCorrelationsUrl = (
  params?: GetDashboardCorrelationsParams,
) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {
    if (value !== undefined) {
      normalizedParams.append(key, value === null ? "null" : value.toString());
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0
    ? `/api/dashboard/correlations?${stringifiedParams}`
    : `/api/dashboard/correlations`;
};

export const getDashboardCorrelations = async (
  params?: GetDashboardCorrelationsParams,
  options?: RequestInit,
): Promise<CorrelationPoint[]> => {
  return customFetch<CorrelationPoint[]>(
    getGetDashboardCorrelationsUrl(params),
    {
      ...options,
      method: "GET",
    },
  );
};

export const getGetDashboardCorrelationsQueryKey = (
  params?: GetDashboardCorrelationsParams,
) => {
  return [`/api/dashboard/correlations`, ...(params ? [params] : [])] as const;
};

export const getGetDashboardCorrelationsQueryOptions = <
  TData = Awaited<ReturnType<typeof getDashboardCorrelations>>,
  TError = ErrorType<unknown>,
>(
  params?: GetDashboardCorrelationsParams,
  options?: {
    query?: UseQueryOptions<
      Awaited<ReturnType<typeof getDashboardCorrelations>>,
      TError,
      TData
    >;
    request?: SecondParameter<typeof customFetch>;
  },
) => {
  const { query: queryOptions, request: requestOptions } = options ?? {};

  const queryKey =
    queryOptions?.queryKey ?? getGetDashboardCorrelationsQueryKey(params);

  const queryFn: QueryFunction<
    Awaited<ReturnType<typeof getDashboardCorrelations>>
  > = ({ signal }) =>
    getDashboardCorrelations(params, { signal, ...requestOptions });

  return { queryKey, queryFn, ...queryOptions } as UseQueryOptions<
    Awaited<ReturnType<typeof getDashboardCorrelations>>,
    TError,
    TData
  > & { queryKey: QueryKey };
};

export type GetDashboardCorrelationsQueryResult = NonNullable<
  Awaited<ReturnType<typeof getDashboardCorrelations>>
>;
export type GetDashboardCorrelationsQueryError = ErrorType<unknown>;

export function useGetDashboardCorrelations<
  TData = Awaited<ReturnType<typeof getDashboardCorrelations>>,
  TError = ErrorType<unknown>,
>(
  params?: GetDashboardCorrelationsParams,
  options?: {
    query?: UseQueryOptions<
      Awaited<ReturnType<typeof getDashboardCorrelations>>,
      TError,
      TData
    >;
    request?: SecondParameter<typeof customFetch>;
  },
): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = getGetDashboardCorrelationsQueryOptions(params, options);

  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
  };

  return { ...query, queryKey: queryOptions.queryKey };
}

export const getGetDetectiveInsightsUrl = () => {
  return `/api/dashboard/detective`;
};

export const getDetectiveInsights = async (
  options?: RequestInit,
): Promise<DetectiveInsight[]> => {
  return customFetch<DetectiveInsight[]>(getGetDetectiveInsightsUrl(), {
    ...options,
    method: "GET",
  });
};

export const getGetDetectiveInsightsQueryKey = () => {
  return [`/api/dashboard/detective`] as const;
};

export const getGetDetectiveInsightsQueryOptions = <
  TData = Awaited<ReturnType<typeof getDetectiveInsights>>,
  TError = ErrorType<unknown>,
>(options?: {
  query?: UseQueryOptions<
    Awaited<ReturnType<typeof getDetectiveInsights>>,
    TError,
    TData
  >;
  request?: SecondParameter<typeof customFetch>;
}) => {
  const { query: queryOptions, request: requestOptions } = options ?? {};

  const queryKey = queryOptions?.queryKey ?? getGetDetectiveInsightsQueryKey();

  const queryFn: QueryFunction<
    Awaited<ReturnType<typeof getDetectiveInsights>>
  > = ({ signal }) => getDetectiveInsights({ signal, ...requestOptions });

  return { queryKey, queryFn, ...queryOptions } as UseQueryOptions<
    Awaited<ReturnType<typeof getDetectiveInsights>>,
    TError,
    TData
  > & { queryKey: QueryKey };
};

export type GetDetectiveInsightsQueryResult = NonNullable<
  Awaited<ReturnType<typeof getDetectiveInsights>>
>;
export type GetDetectiveInsightsQueryError = ErrorType<unknown>;

export function useGetDetectiveInsights<
  TData = Awaited<ReturnType<typeof getDetectiveInsights>>,
  TError = ErrorType<unknown>,
>(options?: {
  query?: UseQueryOptions<
    Awaited<ReturnType<typeof getDetectiveInsights>>,
    TError,
    TData
  >;
  request?: SecondParameter<typeof customFetch>;
}): UseQueryResult<TData, TError> & { queryKey: QueryKey } {
  const queryOptions = getGetDetectiveInsightsQueryOptions(options);

  const query = useQuery(queryOptions) as UseQueryResult<TData, TError> & {
    queryKey: QueryKey;
  };

  return { ...query, queryKey: queryOptions.queryKey };
}

export const getExportPdfUrl = () => {
  return `/api/export/pdf`;
};

export const exportPdf = async (
  exportPdfBody: ExportPdfBody,
  options?: RequestInit,
): Promise<Blob> => {
  return customFetch<Blob>(getExportPdfUrl(), {
    ...options,
    method: "POST",
    headers: { "Content-Type": "application/json", ...options?.headers },
    body: JSON.stringify(exportPdfBody),
  });
};

export const getExportPdfMutationOptions = <
  TError = ErrorType<unknown>,
  TContext = unknown,
>(options?: {
  mutation?: UseMutationOptions<
    Awaited<ReturnType<typeof exportPdf>>,
    TError,
    { data: BodyType<ExportPdfBody> },
    TContext
  >;
  request?: SecondParameter<typeof customFetch>;
}): UseMutationOptions<
  Awaited<ReturnType<typeof exportPdf>>,
  TError,
  { data: BodyType<ExportPdfBody> },
  TContext
> => {
  const mutationKey = ["exportPdf"];
  const { mutation: mutationOptions, request: requestOptions } = options
    ? options.mutation &&
      "mutationKey" in options.mutation &&
      options.mutation.mutationKey
      ? options
      : { ...options, mutation: { ...options.mutation, mutationKey } }
    : { mutation: { mutationKey }, request: undefined };

  const mutationFn: MutationFunction<
    Awaited<ReturnType<typeof exportPdf>>,
    { data: BodyType<ExportPdfBody> }
  > = (props) => {
    const { data } = props ?? {};

    return exportPdf(data, requestOptions);
  };

  return { mutationFn, ...mutationOptions };
};

export type ExportPdfMutationResult = NonNullable<
  Awaited<ReturnType<typeof exportPdf>>
>;
export type ExportPdfMutationBody = BodyType<ExportPdfBody>;
export type ExportPdfMutationError = ErrorType<unknown>;

export const useExportPdf = <
  TError = ErrorType<unknown>,
  TContext = unknown,
>(options?: {
  mutation?: UseMutationOptions<
    Awaited<ReturnType<typeof exportPdf>>,
    TError,
    { data: BodyType<ExportPdfBody> },
    TContext
  >;
  request?: SecondParameter<typeof customFetch>;
}): UseMutationResult<
  Awaited<ReturnType<typeof exportPdf>>,
  TError,
  { data: BodyType<ExportPdfBody> },
  TContext
> => {
  return useMutation(getExportPdfMutationOptions(options));
};

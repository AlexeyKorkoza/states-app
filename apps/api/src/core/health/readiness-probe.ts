/**
 * Database connectivity and required state-data check used by `/ready`.
 */
export type ReadinessProbe = Readonly<{
  checkReadiness(): Promise<
    Readonly<{
      hasRequiredStateData: boolean;
      isDatabaseReachable: boolean;
    }>
  >;
}>;

import { z } from "zod";

/**
 * Path validation for `GET /api/state/:stateName`.
 * Decoding and canonical lookup stay in the state service.
 */
export const stateDetailParamsSchema = z.object({
  stateName: z.string().min(1),
});

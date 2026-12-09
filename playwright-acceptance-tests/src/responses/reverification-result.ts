import type { ReverificationResultResponse } from "../../stubs/api-stub/src/responses/api-responses.type";

const SUB = "stub-subject-id";

export const reverificationResultSuccessResponse = {
  status: 200,
  body: { sub: SUB, success: true },
} satisfies ReverificationResultResponse;

export const reverificationResultIdentityCheckFailedResponse = {
  status: 200,
  body: {
    sub: SUB,
    success: false,
    failure_code: "identity_check_failed",
    failure_description: "Identity check failed",
  },
} satisfies ReverificationResultResponse;

export const reverificationResultIdentityDidNotMatchResponse = {
  status: 200,
  body: {
    sub: SUB,
    success: false,
    failure_code: "identity_did_not_match",
    failure_description: "Identity did not match",
  },
} satisfies ReverificationResultResponse;

export const reverificationResultIdentityCheckIncompleteResponse = {
  status: 200,
  body: {
    sub: SUB,
    success: false,
    failure_code: "identity_check_incomplete",
    failure_description: "Identity check incomplete",
  },
} satisfies ReverificationResultResponse;

export const reverificationResultNoIdentityAvailableResponse = {
  status: 200,
  body: {
    sub: SUB,
    success: false,
    failure_code: "no_identity_available",
    failure_description: "No identity available",
  },
} satisfies ReverificationResultResponse;

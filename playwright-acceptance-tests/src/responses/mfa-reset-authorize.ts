import type { MfaResetAuthorizeResponse } from "../../stubs/api-stub/src/responses/api-responses.type";

// The browser is redirected here, so it must be reachable from the browser
// (the test-runner container), not just from the frontend. The api-stub serves
// the "IPV stub" page at /ipv-stub.
const apiStubUrl = process.env.API_STUB_URL || "http://api-stub:8080";

export const mfaResetAuthorizeResponse = {
  status: 200,
  body: {
    authorize_url: `${apiStubUrl}/ipv-stub`,
    code: 200,
  },
} satisfies MfaResetAuthorizeResponse;

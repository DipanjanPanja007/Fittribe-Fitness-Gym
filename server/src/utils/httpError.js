// Creates an error that the error middleware turns into an HTTP response.
export const httpErr = (status, message) => Object.assign(new Error(message), { status });

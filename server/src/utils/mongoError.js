// Turns raw MongoDB errors into a plain explanation with the next step.
export function explainMongoError(e) {
  const m = String(e?.message || e);
  if (e?.syscall === 'querySrv' || /querySrv|queryTxt/.test(m)) {
    return 'The DNS lookup for the mongodb+srv:// address failed on this computer. In Atlas open Connect > Drivers > Node.js, choose driver version 2.2.12, copy the link that starts with mongodb:// and use it as MONGODB_URI.';
  }
  if (e?.codeName === 'AuthenticationFailed' || /bad auth|Authentication failed/i.test(m)) {
    return 'Atlas rejected the username or password. Check the database user in Atlas > Database Access. Special characters in the password must be URL-encoded.';
  }
  if (e?.name === 'MongoServerSelectionError') {
    return 'The cluster could not be reached. In Atlas > Network Access allow your IP address (0.0.0.0/0 for testing) and check that the cluster is not paused.';
  }
  if (e?.code === 'ENOTFOUND') return 'The cluster address was not found. Copy the connection string again from Atlas. The cluster may be paused or deleted.';
  return m;
}

const http = require("http");

const VALID_TOKENS = {
  "Bearer demo-token-alice": { user: "alice", role: "admin" },
  "Bearer demo-token-bob": { user: "bob", role: "viewer" },
};

http
  .createServer((req, res) => {
    const auth = req.headers["authorization"] || "";
    const identity = VALID_TOKENS[auth];
    if (!identity) {
      res.writeHead(401, { "Content-Type": "text/plain" });
      res.end("unauthorized\n");
      return;
    }
    res.writeHead(200, {
      "X-Auth-User": identity.user,
      "X-Auth-Role": identity.role,
    });
    res.end();
  })
  .listen(4000, () => console.log("auth service listening on :4000"));

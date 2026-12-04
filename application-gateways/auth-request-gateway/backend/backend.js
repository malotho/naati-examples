const http = require("http");

http
  .createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        path: req.url,
        authenticatedUser: req.headers["x-auth-user"] || null,
        authenticatedRole: req.headers["x-auth-role"] || null,
      }) + "\n"
    );
  })
  .listen(5000, () => console.log("protected backend listening on :5000"));

const http = require("http");

http
  .createServer((req, res) => {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        clientVerify: req.headers["x-client-verify"] || null,
        clientDN: req.headers["x-client-dn"] || null,
        clientSerial: req.headers["x-client-serial"] || null,
      }) + "\n"
    );
  })
  .listen(5000, () => console.log("mTLS backend listening on :5000"));
process.on("SIGTERM", () => process.exit(0));

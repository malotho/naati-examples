const http = require("http");

http
  .createServer((req, res) => {
    if (req.url === "/events") {
      res.writeHead(200, {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      });
      const tokens = ["naati", "streams", "SSE", "tokens", "without", "buffering"];
      let i = 0;
      const timer = setInterval(() => {
        if (i >= tokens.length) {
          res.write("event: done\ndata: [DONE]\n\n");
          clearInterval(timer);
          res.end();
          return;
        }
        res.write(`id: ${i + 1}\ndata: ${JSON.stringify({ token: tokens[i] })}\n\n`);
        i++;
      }, 150);
      res.on("close", () => clearInterval(timer));
      return;
    }
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end("GET /events for Server-Sent Events stream\n");
  })
  .listen(5000, () => console.log("SSE streamer listening on :5000"));
process.on("SIGTERM", () => process.exit(0));

import {MessageBuilder} from "../shared/message";
const builder = new MessageBuilder();
const marker = "WD-48972-R01";
async function handle(ctx) {
  let result;
  try {
    const req = builder.buf2Json(ctx.request.payload);
    if (req.method === "standalone_ping") {
      result = {marker, nonce: req.nonce, ok: true};
    } else if (req.method === "standalone_http") {
      const response = await fetch({url:"http://127.0.0.1:29863/info.json?graph=1",method:"GET"});
      const body = typeof response.body === "string" ? JSON.parse(response.body) : response.body;
      const status = response.statusCode || response.status;
      if (typeof status === "number" && (status < 200 || status >= 300)) throw Error("HTTP status");
      if (!body || !body.bg || !Number.isFinite(Number(body.bg.time)) || Number(body.bg.time) <= 0 ||
          body.bg.val == null || String(body.bg.val).trim() === "") throw Error("Invalid CGM payload");
      result = {marker, nonce:req.nonce, ok:true};
    } else {
      result = {marker, ok:false};
    }
  } catch (e) { result = {marker, ok:false}; }
  ctx.response({data:{result}});
}
AppSideService({
  onInit() { builder.listen(() => {}); builder.on("request", handle); },
  onRun() {},
  onDestroy() { builder.off("request", handle); }
});

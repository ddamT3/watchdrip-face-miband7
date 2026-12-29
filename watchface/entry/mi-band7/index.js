import {MessageBuilder} from "../../../shared/message";
import {getGlobal} from "../../../shared/global";
const marker = "WD-48972-R01";
let builder, deadline, alive = false, generation = 0;
let ping, http;
const g = getGlobal();
function label(y, text) {
  return hmUI.createWidget(hmUI.widget.TEXT, {x:4,y,w:184,h:55,text,text_size:20,color:0xffffff,align_h:hmUI.align.CENTER_H,align_v:hmUI.align.CENTER_V});
}
function show(widget, value) { if (alive) widget.setProperty(hmUI.prop.TEXT,value); }
function stop() {
  if (deadline != null) { g.clearTimeout(deadline); deadline = null; }
  if (builder) { try { builder.disConnect(); } catch(e) {} builder = null; }
}
function run() {
  if (!alive || builder) return;
  const token = ++generation;
  const nonce = String(Date.now());
  let phase = "ping";
  show(ping,"PING: WAIT"); show(http,"HTTP: --");
  function finish() { ++generation; stop(); }
  function fail() { if (!alive || token !== generation) return; show(phase === "ping" ? ping : http,phase.toUpperCase()+": FAIL"); finish(); }
  deadline = g.setTimeout(fail,15000);
  try {
    builder = new MessageBuilder({appId:"48972"});
    builder.connect();
    builder.request({method:"standalone_ping",nonce},{timeout:5000}).then(reply => {
      if (!alive || token !== generation) return;
      const r = reply && reply.result;
      if (!r || r.marker !== marker || r.nonce !== nonce || r.ok !== true) { fail(); return; }
      show(ping,"PING: PASS"); phase = "http"; show(http,"HTTP: WAIT");
      g.clearTimeout(deadline); deadline = g.setTimeout(fail,15000);
      return builder.request({method:"standalone_http",nonce},{timeout:10000}).then(reply => {
        if (!alive || token !== generation) return;
        const r = reply && reply.result;
        if (!r || r.marker !== marker || r.nonce !== nonce || r.ok !== true) { fail(); return; }
        show(http,"HTTP: PASS"); finish();
      });
    }).catch(fail);
  } catch(e) { fail(); }
}
WatchFace({
  initView() {
    alive = true;
    label(65,"WD TEST R01"); label(120,"ID 48972");
    ping = label(185,"PING: --"); http = label(245,"HTTP: --");
    hmUI.createWidget(hmUI.widget.BUTTON,{x:16,y:335,w:160,h:65,radius:12,normal_color:0x303030,press_color:0x505050,text:"RUN",text_size:25,color:0xffffff,click_func:run});
    run();
  },
  onDestroy() { alive = false; ++generation; stop(); },
  onShow() {},
  onHide() {}
});

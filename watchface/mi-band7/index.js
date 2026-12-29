//import {DebugText} from "../../shared/debug";
import {MessageBuilder} from "../../shared/message";
import {Watchdrip} from "../../utils/watchdrip/watchdrip";
import {WatchdripData} from "../../utils/watchdrip/watchdrip-data";
import {getGlobal} from "../../shared/global";
import {PointStyle} from "../../utils/watchdrip/graph/pointStyle";

import {
    BG_DELTA_TEXT,
    BG_STALE_IMG,
    BG_TIME_TEXT,
    BG_TREND_IMAGE,
    BG_VALUE_NO_DATA_TEXT,
    BG_VALUE_TEXT_IMG,
    BG_VALUE_TEXT_IMG_LOW,
    BG_VALUE_TEXT_IMG_HIGH,
    DIGITAL_TIME_H,
    IMG_LOADING_PROGRESS,
    IMG_STATUS_BT_DISCONNECTED,
    TOP_DATE_TEXT,
    TOP_DATE_TEXT_BOLD,
    BATTERY_IMAGES,
    BATTERY_IMAGE,
    BATTERY_TEXT_IMG,
    CUSTOM_WIDGETS,
    EDIT_GROUP_W_DEFAULTS,
	EDIT_LARGE_GROUP,
    GRAPH_SETTINGS
} from "./styles";
//import {BG_IMG, BG_FILL_RECT} from "../../utils/config/styles_global";
import {PROGRESS_ANGLE_INC, PROGRESS_UPDATE_INTERVAL_MS, TEST_DATA} from "../../utils/config/constants";
import {toggleWatchfaceTestMode} from "../../utils/watchdrip/test-mode";

let bgValNoDataTextWidget, bgValTextImgWidget,bgValTextImgLowWidget,bgValTextImgHighWidget,bgValHighTextWidget,bgValLowTextWidget, bgValTimeTextWidget, bgDeltaTextWidget, bgTrendImageWidget, bgStaleLine, 
    progress,editGroupLarge;// editGroupxDrip1,editGroupxDrip2, xDripText1, xDripText2;

let topDateTextWidget, topDateBoldWidget, batteryImageWidget;
let time, batterySensor;

let globalNS, progressTimer, progressAngle, screenType, graphLoadTimer;

let watchdrip;
let settingsMenuWidgets = [];
let settingsMenuOpen = false;
let probeBusy = false;

export const logger = Logger.getLogger("timer-page");

const IMG = 'images/'


const IT_DAY_NAMES = ["dom", "lun", "mar", "mer", "gio", "ven", "sab"];

function pad2(v) {
    return v < 10 ? "0" + v : "" + v;
}

function formatTopDate() {
    const t = hmSensor.createSensor(hmSensor.id.TIME);

    // In ZeppOS normalmente week è 1..7.
    // L'array IT_DAY_NAMES è 0..6, quindi facciamo modulo 7.
    const weekIndex = t.week % 7;

    const yy = t.year % 100;
    return `${IT_DAY_NAMES[weekIndex]} ${pad2(t.day)}/${pad2(t.month)}/${pad2(yy)}`;
}

function updateTopDate() {
    if (!topDateTextWidget || !topDateBoldWidget) return;
    const dateText = formatTopDate();
    topDateTextWidget.setProperty(hmUI.prop.TEXT, dateText);
    topDateBoldWidget.setProperty(hmUI.prop.TEXT, dateText);
}

function getBatteryImage(level) {
    if (level <= 20) return BATTERY_IMAGES.low;
    if (level <= 50) return BATTERY_IMAGES.medium;
    return BATTERY_IMAGES.high;
}

function updateBatteryWidget() {
    if (!batterySensor || !batteryImageWidget) return;

    const current = Math.max(0, Math.min(100, Number(batterySensor.current) || 0));
    batteryImageWidget.setProperty(hmUI.prop.SRC, getBatteryImage(current));
}

function updateTime() {
    if (typeof time !== 'undefined') 
	{
		/*const brillo = hmSetting.getBrightness();
		if(time.hour>=8 && time.hour<22 && brillo!==100)
		{
			const result = hmSetting.setBrightness(100);	
		}
		else if((time.hour>=22 || time.hour<8) && brillo!==0)
		{
			const result = hmSetting.setBrightness(0);
		}*/	
		//watchdrip.checkUpdates();
    }
}

/*function initDebug() {
    globalNS.debug = new DebugText();
    debug = globalNS.debug;
	debug.setEnabled(false);
    debug.setLines(12);
}*/

function startLoader() {
    progress.setProperty(hmUI.prop.VISIBLE, true);
    progressAngle = 0;
    progress.setProperty(hmUI.prop.MORE, {angle: progressAngle});
    progressTimer = globalNS.setInterval(() => {
        updateLoader();
    }, PROGRESS_UPDATE_INTERVAL_MS);

}

function updateLoader() {
    progressAngle = progressAngle + PROGRESS_ANGLE_INC;
    if (progressAngle >= 360) progressAngle = 0;
    progress.setProperty(hmUI.prop.MORE, {angle: progressAngle});
}

function stopLoader() {
    if (progressTimer !== null) {
        globalNS.clearInterval(progressTimer);
        progressTimer = null;
    }
    progress.setProperty(hmUI.prop.VISIBLE, false);
}

function mergeStyles(styleObj1, styleObj2, styleObj3 = {}) {
    return Object.assign({}, styleObj1, styleObj2, styleObj3);
}

function closeSettingsMenu() {
    settingsMenuOpen = false;
    settingsMenuWidgets.forEach((widget) => {
        widget.setProperty(hmUI.prop.VISIBLE, false);
    });
    if (watchdrip && watchdrip.graph) {
        watchdrip.graph.setVisibility(true);
        watchdrip.drawGraph();
    }
}

function createSettingsMenuButton(y, text, clickFunc) {
    const widget = hmUI.createWidget(hmUI.widget.BUTTON, {
        x: 16,
        y: y,
        w: 160,
        h: 72,
        radius: 12,
        normal_color: 0x202020,
        press_color: 0x404040,
        text: text,
        text_size: 28,
        color: 0xffffff,
        click_func: clickFunc
    });
    settingsMenuWidgets.push(widget);
}

function openSettingsMenu() {
    settingsMenuOpen = true;
    if (watchdrip && watchdrip.graph) {
        watchdrip.graph.setVisibility(false);
        watchdrip.drawGraph();
    }

    if (settingsMenuWidgets.length > 0) {
        settingsMenuWidgets.forEach((widget) => {
            widget.setProperty(hmUI.prop.VISIBLE, true);
        });
        return;
    }

    settingsMenuWidgets.push(hmUI.createWidget(hmUI.widget.BUTTON, {
        x: 0,
        y: 0,
        w: 192,
        h: 490,
        radius: 0,
        normal_color: 0x000000,
        press_color: 0x000000,
        text: "",
        click_func: () => {}
    }));

    createSettingsMenuButton(82, "Light", () => {
        hmApp.startApp({
            url: "Settings_lightAdjustScreen",
            native: true
        });
    });

    createSettingsMenuButton(209, "Test", () => {
        toggleWatchfaceTestMode();
        closeSettingsMenu();
        if (watchdrip) {
            watchdrip.refreshAfterTestModeChange();
        }
    });

    createSettingsMenuButton(336, "Back", closeSettingsMenu);
    createSettingsMenuButton(415, "Probe", () => {
        const widget = settingsMenuWidgets[settingsMenuWidgets.length - 1];
        if (probeBusy) return;
        probeBusy = true;
        const nonce = String(Date.now());
        let phase = "PING";
        let finished = false;
        let deadline;
        let probe;
        const finish = (label) => {
            if (finished) return;
            finished = true;
            probeBusy = false;
            if (deadline != null) globalNS.clearTimeout(deadline);
            try { if (probe) probe.disConnect(); } catch(e) {}
            if (settingsMenuOpen) widget.setProperty(hmUI.prop.TEXT, label);
        };
        widget.setProperty(hmUI.prop.TEXT, "PING...");
        try {
            probe = new MessageBuilder({appId:"48972"});
            deadline = globalNS.setTimeout(() => finish(phase+" FAIL"), 15000);
            probe.connect();
            probe.request({method:"standalone_ping",nonce},{timeout:5000}).then(reply => {
                if (finished) return;
                const r = reply && reply.result;
                if (!r || r.marker !== "WD-48972-R01" || r.nonce !== nonce || r.ok !== true) { finish("PING FAIL"); return; }
                phase = "HTTP";
                if (settingsMenuOpen) widget.setProperty(hmUI.prop.TEXT,"HTTP...");
                globalNS.clearTimeout(deadline);
                deadline = globalNS.setTimeout(() => finish("HTTP FAIL"),15000);
                return probe.request({method:"standalone_http",nonce},{timeout:10000}).then(reply => {
                    if (finished) return;
                    const r = reply && reply.result;
                    finish(r && r.marker === "WD-48972-R01" && r.nonce === nonce && r.ok === true ? "BOTH PASS" : "HTTP FAIL");
                });
            }).catch(() => finish(phase+" FAIL"));
        } catch(e) { finish(phase+" FAIL"); }
    });
}

/*function updatexDripGroupWidgets(textWidget, editType, watchdripData) {
    if (editType === CUSTOM_WIDGETS.NONE){
        return;
    }
    const treatmentObj = watchdripData.getTreatment();
    const externalStatusObj = watchdripData.getExternal();
    let text = "";
    switch (editType) {
        case CUSTOM_WIDGETS.XDRIP_PREDICT_IOB:
            text= treatmentObj.getPredictIOB();
            break;
            case CUSTOM_WIDGETS.XDRIP_PREDICT_BWP:
            text = treatmentObj.getPredictBWP();
            break;
            case CUSTOM_WIDGETS.XDRIP_PREDICT_IOB_BWP:
            text = treatmentObj.getPredictIOB() + " " + treatmentObj.getPredictBWP();
            break;
            case CUSTOM_WIDGETS.XDRIP_TREATMENT:
            text = treatmentObj.getTreatments();
            break;
        // default xDrip data
        case CUSTOM_WIDGETS.XDRIP_TREATMENT_AND_TIME:
            let treatmentsText = treatmentObj.getTreatments();
            if (treatmentsText !== "") {
                text = treatmentsText + " " + watchdripData.getTimeAgo(treatmentObj.time);
            }
            break;
            case CUSTOM_WIDGETS.XDRIP_TREATMENT_TIME:
            let treatmentsText3 = treatmentObj.getTreatments();
            if (treatmentsText3 !== "") {
                text = watchdripData.getTimeAgo(treatmentObj.time);
            }
            break;
            case CUSTOM_WIDGETS.AAPS:
            text = externalStatusObj.getStatusLine();
            break;
            case CUSTOM_WIDGETS.AAPS_AND_TIME:
            text = externalStatusObj.getStatusLine() + " " +  watchdripData.getTimeAgo(externalStatusObj.getTime());
            break;
            case CUSTOM_WIDGETS.AAPS_TIME:
            text = watchdripData.getTimeAgo(externalStatusObj.getTime());
            break;
    }
    textWidget.setProperty(hmUI.prop.TEXT, text);
}*/

WatchFace({
    // Init View

    initView() {
        screenType = hmSetting.getScreenType();
        const isAod = screenType === hmSetting.screen_type.AOD;
        const currentShowLevel = isAod
            ? hmUI.show_level.ONAL_AOD
            : hmUI.show_level.ONLY_NORMAL;
        const forCurrentScreen = (style) => mergeStyles(style, {show_level: currentShowLevel});

        if (!isAod) {
            editGroupLarge = hmUI.createWidget(hmUI.widget.WATCHFACE_EDIT_GROUP, mergeStyles(EDIT_GROUP_W_DEFAULTS, EDIT_LARGE_GROUP));

            batteryImageWidget = hmUI.createWidget(hmUI.widget.IMG, BATTERY_IMAGE);
            hmUI.createWidget(hmUI.widget.TEXT_IMG, BATTERY_TEXT_IMG);
            batterySensor = hmSensor.createSensor(hmSensor.id.BATTERY);
            updateBatteryWidget();
            batterySensor.addEventListener(hmSensor.event.CHANGE, updateBatteryWidget);
        }

        // Time
        hmUI.createWidget(hmUI.widget.IMG_TIME, forCurrentScreen(DIGITAL_TIME_H));

        if (!isAod) {
            hmUI.createWidget(hmUI.widget.IMG_STATUS, IMG_STATUS_BT_DISCONNECTED);
		    time = hmSensor.createSensor(hmSensor.id.TIME);
            time.addEventListener(time.event.MINUTEEND, () => {
                updateTime();
                updateTopDate();
            });

            // Top date
            topDateTextWidget = hmUI.createWidget(hmUI.widget.TEXT, TOP_DATE_TEXT);
            topDateBoldWidget = hmUI.createWidget(hmUI.widget.TEXT, TOP_DATE_TEXT_BOLD);
            updateTopDate();

            const settingsWidget = hmUI.createWidget(hmUI.widget.IMG, {
                x: 80,
                y: 11,
                w: 32,
                h: 32,
                src: IMG+'settings.png',
                show_level: hmUI.show_level.ONLY_NORMAL
            });
            settingsWidget.addEventListener(hmUI.event.CLICK_UP, () => {
                openSettingsMenu();
            });
        }

        // Status
        /*hmUI.createWidget(hmUI.widget.IMG_STATUS, { // bluetooth
            x: 2,
            y: DH/2-S_I_SIZE-S_I_SPACE/2,
            type: hmUI.system_status.DISCONNECT,
            src: IMG+'bt0.png',
            show_level: hmUI.show_level.ONLY_NORMAL
        })*/
        /*hmUI.createWidget(hmUI.widget.IMG_STATUS, { // dnd
            x: 2,
            y: DH/2+S_I_SPACE/2,
            type: hmUI.system_status.DISTURB,
            src: IMG+'dnd1.png',
            show_level: hmUI.show_level.ONLY_NORMAL
        })*/
        bgValTextImgWidget = hmUI.createWidget(hmUI.widget.TEXT_IMG, forCurrentScreen(BG_VALUE_TEXT_IMG));
		bgValTextImgLowWidget = hmUI.createWidget(hmUI.widget.TEXT_IMG, forCurrentScreen(BG_VALUE_TEXT_IMG_LOW));
		bgValTextImgHighWidget = hmUI.createWidget(hmUI.widget.TEXT_IMG, forCurrentScreen(BG_VALUE_TEXT_IMG_HIGH));
		
        bgValHighTextWidget = hmUI.createWidget(hmUI.widget.TEXT, {
						x: px(0),
						y: px(313),
						w: px(132),
						h: px(81),
						color: 0xff8a00,
						text_size: px(48),
						align_h: hmUI.align.CENTER_H,
            align_v: hmUI.align.CENTER_V,
            text_style: hmUI.text_style.NONE,
            text: "HIGH",
            visible: false,
            show_level: currentShowLevel
        });

        bgValLowTextWidget = hmUI.createWidget(hmUI.widget.TEXT, {
x: px(0),
y: px(313),
w: px(132),
h: px(81),
color: 0xff0000,
text_size: px(48),
align_h: hmUI.align.CENTER_H,
            align_v: hmUI.align.CENTER_V,
            text_style: hmUI.text_style.NONE,
            text: "LOW",
            visible: false,
            show_level: currentShowLevel
        });

        bgValNoDataTextWidget = hmUI.createWidget(hmUI.widget.TEXT, forCurrentScreen(BG_VALUE_NO_DATA_TEXT));
        bgValTimeTextWidget = hmUI.createWidget(hmUI.widget.TEXT, forCurrentScreen(BG_TIME_TEXT));
        bgDeltaTextWidget = hmUI.createWidget(hmUI.widget.TEXT, forCurrentScreen(BG_DELTA_TEXT));
        bgTrendImageWidget = hmUI.createWidget(hmUI.widget.IMG, forCurrentScreen(BG_TREND_IMAGE));
        bgStaleLine = hmUI.createWidget(hmUI.widget.IMG, forCurrentScreen(BG_STALE_IMG));
        progress = hmUI.createWidget(hmUI.widget.IMG, forCurrentScreen(IMG_LOADING_PROGRESS));
        stopLoader();
	},


    updateStart() {
        bgValTimeTextWidget.setProperty(hmUI.prop.VISIBLE, false);
        bgDeltaTextWidget.setProperty(hmUI.prop.VISIBLE, false);
        bgTrendImageWidget.setProperty(hmUI.prop.VISIBLE, false);
        startLoader();
    },
    updateFinish(isSuccess) {
        stopLoader();
        bgValTimeTextWidget.setProperty(hmUI.prop.VISIBLE, true);
        bgDeltaTextWidget.setProperty(hmUI.prop.VISIBLE, true);
        bgTrendImageWidget.setProperty(hmUI.prop.VISIBLE, true);
    },

    /**
     * @param {WatchdripData} watchdripData The watchdrip data info
     */
    updateValuesWidget(watchdripData) {
		
        if (watchdripData === undefined) return;
        const bgObj = watchdripData.getBg();

        const bgVal = String(bgObj.getBGVal()).trim();

        if (bgObj.isHasData() || bgVal === "HIGH" || bgVal === "LOW") {
            if (bgVal === "HIGH") {
                bgValHighTextWidget.setProperty(hmUI.prop.TEXT, "HIGH");
                bgValHighTextWidget.setProperty(hmUI.prop.VISIBLE, true);

                bgValLowTextWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValTextImgWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValTextImgLowWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValTextImgHighWidget.setProperty(hmUI.prop.VISIBLE, false);

            } else if (bgVal === "LOW") {
                bgValLowTextWidget.setProperty(hmUI.prop.TEXT, "LOW");
                bgValLowTextWidget.setProperty(hmUI.prop.VISIBLE, true);

                bgValHighTextWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValTextImgWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValTextImgLowWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValTextImgHighWidget.setProperty(hmUI.prop.VISIBLE, false);

            } else if (bgObj.isHigh) {
                bgValTextImgHighWidget.setProperty(hmUI.prop.TEXT, bgVal);
                bgValTextImgHighWidget.setProperty(hmUI.prop.VISIBLE, true);

                bgValHighTextWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValLowTextWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValTextImgWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValTextImgLowWidget.setProperty(hmUI.prop.VISIBLE, false);

            } else if (bgObj.isLow) {
                bgValTextImgLowWidget.setProperty(hmUI.prop.TEXT, bgVal);
                bgValTextImgLowWidget.setProperty(hmUI.prop.VISIBLE, true);

                bgValHighTextWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValLowTextWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValTextImgWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValTextImgHighWidget.setProperty(hmUI.prop.VISIBLE, false);

            } else {
                bgValTextImgWidget.setProperty(hmUI.prop.TEXT, bgVal);
                bgValTextImgWidget.setProperty(hmUI.prop.VISIBLE, true);

                bgValHighTextWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValLowTextWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValTextImgLowWidget.setProperty(hmUI.prop.VISIBLE, false);
                bgValTextImgHighWidget.setProperty(hmUI.prop.VISIBLE, false);
            }

            bgValNoDataTextWidget.setProperty(hmUI.prop.VISIBLE, false);
//                    bgValTimeTextWidget.setProperty(hmUI.prop.VISIBLE, true);
        } else {
            bgValNoDataTextWidget.setProperty(hmUI.prop.VISIBLE, true);
            bgValTextImgWidget.setProperty(hmUI.prop.VISIBLE, false);
            bgValTextImgLowWidget.setProperty(hmUI.prop.VISIBLE, false);
            bgValTextImgHighWidget.setProperty(hmUI.prop.VISIBLE, false);
            bgValHighTextWidget.setProperty(hmUI.prop.VISIBLE, false);
            bgValLowTextWidget.setProperty(hmUI.prop.VISIBLE, false);
        }
		

        bgDeltaTextWidget.setProperty(hmUI.prop.TEXT, bgObj.delta);
        bgTrendImageWidget.setProperty(hmUI.prop.SRC, bgObj.getArrowResource());

        //updatexDripGroupWidgets(xDripText1,editGroupxDrip1.getProperty(hmUI.prop.CURRENT_TYPE), watchdripData);
        //updatexDripGroupWidgets(xDripText2,editGroupxDrip2.getProperty(hmUI.prop.CURRENT_TYPE), watchdripData);

        if (TEST_DATA) {
            bgStatusLow.setProperty(hmUI.prop.VISIBLE, true);
            bgStatusOk.setProperty(hmUI.prop.VISIBLE, true);
            bgStatusHigh.setProperty(hmUI.prop.VISIBLE, true);
            bgValTimeTextWidget.setProperty(hmUI.prop.VISIBLE, true);
        }
    },

    /**
     * @param {WatchdripData} watchdripData The watchdrip data info
     */
    updateTimesWidget(watchdripData) {
        if (watchdripData === undefined) return;
        const bgObj = watchdripData.getBg();
        bgValTimeTextWidget.setProperty(hmUI.prop.TEXT, watchdripData.getTimeAgo(bgObj.time));

        bgStaleLine.setProperty(hmUI.prop.VISIBLE, watchdripData.isBgStale());

        //updatexDripGroupWidgets(xDripText1,editGroupxDrip1.getProperty(hmUI.prop.CURRENT_TYPE), watchdripData);
        //updatexDripGroupWidgets(xDripText2,editGroupxDrip2.getProperty(hmUI.prop.CURRENT_TYPE), watchdripData);
    },

    onInit() {
        logger.log("wf on init invoke");
    },

    build() {
                try{
                    logger.log("wf on build invoke");
                    globalNS = getGlobal();
                    //initDebug();
                    //debug.log("build");
                    this.initView();
                    globalNS.watchdrip = new Watchdrip();
                    watchdrip = globalNS.watchdrip;
                    watchdrip.prepare();
                    watchdrip.setUpdateValueWidgetCallback(this.updateValuesWidget);
                    watchdrip.setUpdateTimesWidgetCallback(this.updateTimesWidget);
                    watchdrip.setOnUpdateStartCallback(this.updateStart);
                    watchdrip.setOnUpdateFinishCallback(this.updateFinish);
                    if (screenType === hmSetting.screen_type.AOD) {
                        // WatchDrip updates remain active in AOD, but the graph is never created.
                        watchdrip.start();
                    } else {
                        // Delayed graph load:
                        // Keep WatchDrip data path active immediately, but skip graph rendering
                        // during the first screen wake.
                        const originalDrawGraph = watchdrip.drawGraph.bind(watchdrip);
                        watchdrip.drawGraph = () => {};

                        watchdrip.start();

                        let graphLoadTicks = 0;
                        graphLoadTimer = globalNS.setInterval(() => {
                            graphLoadTicks++;

                            // About 2.5 s with 500 ms interval.
                            if (graphLoadTicks < 5) {
                                return;
                            }

                            globalNS.clearInterval(graphLoadTimer);
                            graphLoadTimer = null;

                            // graph configuration
                            let largeGroupType = editGroupLarge.getProperty(hmUI.prop.CURRENT_TYPE);

                            let lineStyles = {};
                            const POINT_SIZE = GRAPH_SETTINGS.point_size;
                            const TREATMENT_POINT_SIZE = GRAPH_SETTINGS.treatment_point_size;
                            const LINE_SIZE = GRAPH_SETTINGS.line_size;

                            lineStyles['predict'] = new PointStyle(POINT_SIZE, POINT_SIZE, POINT_SIZE);
                            lineStyles['high'] = new PointStyle(POINT_SIZE, POINT_SIZE, POINT_SIZE);
                            lineStyles['low'] = new PointStyle(POINT_SIZE, POINT_SIZE, POINT_SIZE);
                            lineStyles['inRange'] = new PointStyle(POINT_SIZE, POINT_SIZE, POINT_SIZE);

                            if (largeGroupType === CUSTOM_WIDGETS.GRAPH_LOW_HIGH_LINES) {
                                lineStyles['lineLow'] = new PointStyle("", LINE_SIZE);
                                lineStyles['lineHigh'] = new PointStyle("", LINE_SIZE);
                            }

                            lineStyles['treatment'] = new PointStyle(TREATMENT_POINT_SIZE, TREATMENT_POINT_SIZE);

                            watchdrip.createGraph(
                                GRAPH_SETTINGS.x,
                                GRAPH_SETTINGS.y,
                                GRAPH_SETTINGS.w,
                                GRAPH_SETTINGS.h,
                                lineStyles
                            );
                            watchdrip.graph.setVisibility(!settingsMenuOpen);

                            // Re-enable and draw graph after the face is already visible.
                            watchdrip.drawGraph = originalDrawGraph;
                            watchdrip.drawGraph();
                        }, 500);
                    }
                }
                catch (e) {
                    /*debug.log('LifeCycle Error: ', e)
                    e && e.stack && e.stack.split(/\n/).forEach((i) => debug.log('error stack', i))*/
                }
    },
       onDestroy() {
           logger.log("wf on destroy invoke");
           settingsMenuWidgets = [];
           settingsMenuOpen = false;
           if (graphLoadTimer) {
               globalNS.clearInterval(graphLoadTimer);
               graphLoadTimer = null;
           }

           watchdrip.destroy();
           stopLoader();
       },

       onShow() {
           //debug.log("onShow");
       },

       onHide() {
           //debug.log("onHide");
       },
});

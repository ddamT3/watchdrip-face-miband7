import {img, range} from "../../utils/helper";
import {Colors} from "../../utils/config/constants";

const timeNumsRedesign = range(10).map((v) => img(`time_numbers_redesign/${v}.png`));
const bgNumGcmRedesign = range(10).map((v) => img(`bgNumGcmRedesign/${v}.png`));
const bgNumLowGcmRedesign = range(10).map((v) => img(`bgNumLowGcmRedesign/${v}.png`));
const bgNumHighGcmRedesign = range(10).map((v) => img(`bgNumHighGcmRedesign/${v}.png`));
const batteryNums = range(10).map((v) => img(`battery/numbers/b${v}.png`));

export const DIGITAL_TIME_H = {
    hour_startX: px(10), hour_startY: px(90), hour_zero: true, hour_space: 1,
    hour_align: hmUI.align.CENTER_H, hour_array: timeNumsRedesign,
    hour_unit_sc: img('time_numbers_redesign/colon.png'),
    hour_unit_tc: img('time_numbers_redesign/colon.png'),
    hour_unit_en: img('time_numbers_redesign/colon.png'),
    minute_zero: true, minute_space: 1, minute_align: hmUI.align.CENTER_H,
    minute_array: timeNumsRedesign, minute_follow: 1,
    am_x: px(132), am_y: px(50),
    am_sc_path: img('bigNum/am.png'), am_en_path: img('bigNum/am.png'),
    pm_x: px(132), pm_y: px(50),
    pm_sc_path: img('bigNum/pm.png'), pm_en_path: img('bigNum/pm.png'),
    second_array: null, show_level: hmUI.show_level.ONLY_NORMAL
};

export const BG_VALUE_NO_DATA_TEXT = {
    x: px(0), y: px(313), w: px(132), h: px(81), color: Colors.white,
    text_size: px(34), align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
    text_style: hmUI.text_style.NONE, text: 'No data',
    show_level: hmUI.show_level.ONLY_NORMAL
};

export const BG_VALUE_TEXT_IMG = {
    x: px(0), y: px(315), w: px(132), align_h: hmUI.align.CENTER_H,
    dot_image: img('bgNumGcmRedesign/d.png'), font_array: bgNumGcmRedesign,
    visible: false, h_space: 1, show_level: hmUI.show_level.ONLY_NORMAL
};

export const BG_VALUE_TEXT_IMG_LOW = {
    x: px(0), y: px(315), w: px(132), align_h: hmUI.align.CENTER_H,
    dot_image: img('bgNumLowGcmRedesign/d.png'), font_array: bgNumLowGcmRedesign,
    visible: false, h_space: 1, show_level: hmUI.show_level.ONLY_NORMAL
};

export const BG_VALUE_TEXT_IMG_HIGH = {
    x: px(0), y: px(315), w: px(132), align_h: hmUI.align.CENTER_H,
    dot_image: img('bgNumHighGcmRedesign/d.png'), font_array: bgNumHighGcmRedesign,
    visible: false, h_space: 1, show_level: hmUI.show_level.ONLY_NORMAL
};

export const TOP_DATE_TEXT = {
    x: px(0), y: px(52), w: px(192), h: px(34), color: Colors.white,
    text_size: px(27), align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
    text_style: hmUI.text_style.NONE, text: "mar 22/06/26",
    show_level: hmUI.show_level.ONLY_NORMAL
};

export const TOP_DATE_TEXT_BOLD = {
    x: px(1), y: px(52), w: px(192), h: px(34), color: Colors.white,
    text_size: px(27), align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
    text_style: hmUI.text_style.NONE, text: "mar 22/06/26",
    show_level: hmUI.show_level.ONLY_NORMAL
};

export const BATTERY_IMAGES = {
    low: img('battery/battery-red.png'),
    medium: img('battery/battery-yellow.png'),
    high: img('battery/battery-green.png')
};

export const BATTERY_IMAGE = {
    x: px(62), y: px(452), w: px(69), h: px(38), src: BATTERY_IMAGES.high,
    show_level: hmUI.show_level.ONLY_NORMAL
};

export const BATTERY_TEXT_IMG = {
    x: px(62), y: px(462), w: px(61), font_array: batteryNums,
    h_space: 0, align_h: hmUI.align.CENTER_H, type: hmUI.data_type.BATTERY,
    unit_sc: img('battery/percent-bold.png'), unit_tc: img('battery/percent-bold.png'),
    unit_en: img('battery/percent-bold.png'),
    imperial_unit_sc: img('battery/percent-bold.png'),
    imperial_unit_tc: img('battery/percent-bold.png'),
    imperial_unit_en: img('battery/percent-bold.png'),
    show_level: hmUI.show_level.ONLY_NORMAL
};

export const BG_TIME_TEXT = {
    x: px(0), y: px(398), w: px(132), h: px(54), color: Colors.white,
    text_size: px(28), align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
    text_style: hmUI.text_style.NONE, show_level: hmUI.show_level.ONLY_NORMAL
};

export const BG_DELTA_TEXT = {
    x: px(122), y: px(389), w: px(60), h: px(60), color: Colors.white,
    text_size: px(34), align_h: hmUI.align.CENTER_H, align_v: hmUI.align.CENTER_V,
    text_style: hmUI.text_style.NONE, show_level: hmUI.show_level.ONLY_NORMAL
};

export const BG_TREND_IMAGE = {
    src: 'watchdrip/arrows_redesign/None.png', x: px(132), y: px(327),
    w: px(60), h: px(65), show_level: hmUI.show_level.ONLY_NORMAL
};

export const BG_STALE_IMG = {
    x: px(22), y: px(351), src: 'watchdrip/stale.png', visible: false,
    show_level: hmUI.show_level.ONLY_NORMAL
};

export const IMG_LOADING_PROGRESS = {
    x: px(46), y: px(336), src: 'watchdrip/progress.png', angle: 0,
    center_x: 20, center_y: 20, visible: false,
    show_level: hmUI.show_level.ONLY_NORMAL
};

export const IMG_STATUS_BT_DISCONNECTED = {
    x: px(16), y: px(200), src: img('status/bt_disconnect.png'),
    type: hmUI.system_status.DISCONNECT, show_level: hmUI.show_level.ONLY_NORMAL
};

export const CUSTOM_WIDGETS = {
    NONE: 100001,
    GRAPH: 100011,
    GRAPH_LOW_HIGH_LINES: 100012
};

const editGroupTypes = [{
    type: CUSTOM_WIDGETS.NONE,
    title_sc: 'None', title_tc: 'None', title_en: 'None',
    preview: img('widgets/empty.png')
}];

const editGroupTypesLarge = editGroupTypes.concat([
    {
        type: CUSTOM_WIDGETS.GRAPH_LOW_HIGH_LINES,
        title_sc: 'xDrip graph low/high lines',
        title_tc: 'xDrip graph low/high lines',
        title_en: 'xDrip graph low/high lines',
        preview: img('widgets/GRAPH_LOW_HIGH_LINES.png')
    },
    {
        type: CUSTOM_WIDGETS.GRAPH,
        title_sc: 'xDrip graph', title_tc: 'xDrip graph', title_en: 'xDrip graph',
        preview: img('widgets/GRAPH.png')
    }
]);

export const EDIT_GROUP_W_DEFAULTS = {
    x: px(5), w: px(184), h: px(36),
    select_image: img('mask/select-wide.png'),
    un_select_image: img('mask/un_select-wide.png'),
    optional_types: editGroupTypes, count: editGroupTypes.length,
    tips_BG: img('mask/text_tag-wide.png'), tips_width: 148, tips_margin: 2,
    show_level: hmUI.show_level.ONLY_NORMAL | hmUI.show_level.ONLY_EDIT,
    tips_x: 0, tips_y: -45
};

export const EDIT_LARGE_GROUP = {
    edit_id: 112,
    select_image: img('mask/select-graph.png'),
    un_select_image: img('mask/un_select-graph.png'),
    x: px(0), y: px(155), w: px(192), h: px(158),
    optional_types: editGroupTypesLarge, count: editGroupTypesLarge.length,
    default_type: CUSTOM_WIDGETS.GRAPH_LOW_HIGH_LINES
};

export const GRAPH_SETTINGS = {
    x: 0, y: 155, w: 192, h: 158,
    point_size: 5, treatment_point_size: 9, line_size: 1
};

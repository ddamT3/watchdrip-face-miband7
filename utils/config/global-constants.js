import {ALARM_UPDATE_INTERVAL} from "./constants";

export const WATCHDRIP_APP_ID = "48972";

export const WF_INFO = "watchdrip_info";
export const WF_INFO_LAST_UPDATE = "watchdrip_info_last";
export const WF_INFO_LAST_UPDATE_ATTEMPT = "watchdrip_last_attempt";
export const WF_INFO_LAST_UPDATE_SUCCESS = "watchdrip_last_success";

export const WATCHDRIP_CONFIG = "watchdrip_config";
export const WATCHDRIP_CONFIG_LAST_UPDATE = "watchdrip_config_time";

export const WF_INFO_DIR = "/storage/watchdrip";
export const WF_INFO_FILE = WF_INFO_DIR + "/info.json";

export const WATCHDRIP_CONFIG_DEFAULTS = {
    disableUpdates: false,
    showLog: false,
    useAppFetch: false,
};

export const WATCHDRIP_ALARM_CONFIG_DEFAULTS = {
    fetchInterval: ALARM_UPDATE_INTERVAL,
    fetchParams: "graph=1"
};

export const WATCHDRIP_USE_MOCK = true;
export const WATCHDRIP_MOCK_GRAPH_VALUES = [
  350, 340, 330, 310, 290, 260, 230, 210, 195, 182,
  170, 150, 120, 90, 50, 80, 120, 160, 182
];

export function buildWatchdripMockPayload() {
  const now = Date.now();
  const bgTime = now - (2 * 60 * 60 * 1000); // 2 hours ago

  const graphValues = [
    350, 340, 330, 310, 290, 260, 230, 210, 195, 182,
    170, 150, 120, 90, 50, 80, 120, 160, 182
  ];

  const history = graphValues.map((v, idx) => {
    const minutesStep = 5;
    const totalPoints = graphValues.length;
    const pointTime = bgTime - ((totalPoints - 1 - idx) * minutesStep * 60 * 1000);

    return {
      value: v,
      sgv: v,
      bg: v,
      val: String(v),
      time: pointTime,
      date: pointTime
    };
  });

  return {
    bg: {
      val: "182",
      delta: "-20",
      trend: "FortyFiveDown",
      time: bgTime,
      isHigh: false,
      isLow: false,
      isStale: false
    },
    status: {
      now: now,
      isMgdl: true,
      bat: 84
    },
    external: {
      time: 0
    },
    pump: {
      bat: -1.0,
      iob: -1.0,
      reservoir: -1.0
    },
    treatment: {
      carbs: 0,
      time: 0
    },

    // campi utili per il grafico
    history: history,
    graphData: history,
    entries: history
  };
}
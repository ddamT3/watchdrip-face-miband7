const WATCHFACE_TEST_MODE = "watchdrip_face_test_mode";
const WATCHFACE_TEST_STARTED_AT = "watchdrip_face_test_started_at";

export const WATCHFACE_TEST_STEP_MS = 5 * 1000;
export const WATCHFACE_TEST_SCENARIO_COUNT = 9;

export function isWatchfaceTestMode() {
    return hmFS.SysProGetBool(WATCHFACE_TEST_MODE) === true;
}

export function setWatchfaceTestMode(enabled) {
    hmFS.SysProSetBool(WATCHFACE_TEST_MODE, enabled === true);
    if (enabled) {
        hmFS.SysProSetInt64(WATCHFACE_TEST_STARTED_AT, Date.now());
    }
}

export function toggleWatchfaceTestMode() {
    const enabled = !isWatchfaceTestMode();
    setWatchfaceTestMode(enabled);
    return enabled;
}

export function getWatchfaceTestScenario(now) {
    let startedAt = hmFS.SysProGetInt64(WATCHFACE_TEST_STARTED_AT);
    if (!startedAt) {
        startedAt = now;
        hmFS.SysProSetInt64(WATCHFACE_TEST_STARTED_AT, startedAt);
    }
    const elapsed = Math.max(0, now - startedAt);
    return Math.floor(elapsed / WATCHFACE_TEST_STEP_MS) % WATCHFACE_TEST_SCENARIO_COUNT;
}

export function isWatchfaceTestLoaderScenario(now) {
    return getWatchfaceTestScenario(now) === WATCHFACE_TEST_SCENARIO_COUNT - 1;
}

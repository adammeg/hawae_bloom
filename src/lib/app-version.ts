import appConfig from "../../app.json";

/** Version shown to the patient, read from app.json so it never drifts from the store version. */
export const APP_VERSION: string = appConfig.expo.version;

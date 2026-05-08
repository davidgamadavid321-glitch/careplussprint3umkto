import { Capacitor, registerPlugin } from "@capacitor/core";

const CarePlusNativePlugin = registerPlugin("CarePlusNative");

export function isNativeAndroid() {
  return Capacitor.getPlatform() === "android";
}

export async function getStepCounterStatus() {
  if (!isNativeAndroid()) {
    return { available: false, permissionGranted: false, webFallback: true };
  }

  return CarePlusNativePlugin.isStepCounterAvailable();
}

export async function requestStepCounterPermission() {
  if (!isNativeAndroid()) {
    return { granted: false, webFallback: true };
  }

  return CarePlusNativePlugin.requestActivityRecognitionPermission();
}

export async function getStepSnapshot() {
  if (!isNativeAndroid()) {
    return { rawSteps: null, available: false, permissionGranted: false, webFallback: true };
  }

  return CarePlusNativePlugin.getStepSnapshot();
}

export async function startNativeStepCounter() {
  if (!isNativeAndroid()) {
    return { started: false, rawSteps: null, webFallback: true };
  }

  return CarePlusNativePlugin.startStepCounter();
}

export async function startStepCounterMission(payload) {
  if (!isNativeAndroid()) {
    return { started: false, rawSteps: null, missionSteps: 0, webFallback: true };
  }

  return CarePlusNativePlugin.startStepCounterMission(payload);
}

export async function stopNativeStepCounter() {
  if (!isNativeAndroid()) {
    return { stopped: false, webFallback: true };
  }

  return CarePlusNativePlugin.stopStepCounter();
}

export async function stopStepCounterMission() {
  if (!isNativeAndroid()) {
    return { stopped: false, webFallback: true };
  }

  return CarePlusNativePlugin.stopStepCounterMission();
}

export async function getStepMissionSnapshot() {
  if (!isNativeAndroid()) {
    return { active: false, rawSteps: null, missionSteps: 0, webFallback: true };
  }

  return CarePlusNativePlugin.getStepMissionSnapshot();
}

export async function startNativeNfcScan() {
  if (!isNativeAndroid()) {
    return { started: false, webFallback: true };
  }

  return CarePlusNativePlugin.startNfcScan();
}

export async function stopNativeNfcScan() {
  if (!isNativeAndroid()) {
    return { stopped: false, webFallback: true };
  }

  return CarePlusNativePlugin.stopNfcScan();
}

export async function getLastNfcTag() {
  if (!isNativeAndroid()) {
    return { tag: null, webFallback: true };
  }

  return CarePlusNativePlugin.getLastNfcTag();
}

export async function consumeLastNfcTag() {
  if (!isNativeAndroid()) {
    return { tag: null, webFallback: true };
  }

  return CarePlusNativePlugin.consumeLastNfcTag();
}

export function addStepCounterListener(callback) {
  if (!isNativeAndroid()) {
    return Promise.resolve({ remove: () => {} });
  }

  return CarePlusNativePlugin.addListener("stepCounterChanged", callback);
}

export function addNfcTagListener(callback) {
  if (!isNativeAndroid()) {
    return Promise.resolve({ remove: () => {} });
  }

  return CarePlusNativePlugin.addListener("nfcTagScanned", callback);
}

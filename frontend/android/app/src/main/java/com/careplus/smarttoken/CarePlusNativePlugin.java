package com.careplus.smarttoken;

import android.Manifest;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.nfc.NdefMessage;
import android.nfc.NdefRecord;
import android.nfc.NfcAdapter;
import android.nfc.Tag;
import android.nfc.tech.Ndef;
import android.os.Build;
import android.os.Parcelable;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import java.nio.charset.Charset;
import java.nio.charset.StandardCharsets;
import java.net.URLDecoder;
import java.util.Arrays;

@CapacitorPlugin(
    name = "CarePlusNative",
    permissions = {
        @Permission(alias = "activityRecognition", strings = { Manifest.permission.ACTIVITY_RECOGNITION }),
        @Permission(alias = "notifications", strings = { Manifest.permission.POST_NOTIFICATIONS })
    }
)
public class CarePlusNativePlugin extends Plugin implements SensorEventListener {
    private SensorManager sensorManager;
    private Sensor stepCounterSensor;
    private NfcAdapter nfcAdapter;
    private PendingIntent nfcPendingIntent;
    private float lastRawSteps = -1;
    private boolean isStepCounterActive = false;
    private boolean isNfcScanActive = false;
    private JSObject lastNfcTag;
    private BroadcastReceiver stepCounterReceiver;

    @Override
    public void load() {
        Context context = getContext();
        sensorManager = (SensorManager) context.getSystemService(Context.SENSOR_SERVICE);
        if (sensorManager != null) {
            stepCounterSensor = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        }

        nfcAdapter = NfcAdapter.getDefaultAdapter(context);
        Intent intent = new Intent(context, getActivity().getClass()).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_MUTABLE;
        }
        nfcPendingIntent = PendingIntent.getActivity(context, 0, intent, flags);
        registerStepCounterReceiver(context);
        handleNfcIntent(getActivity().getIntent());
    }

    @PluginMethod
    public void isStepCounterAvailable(PluginCall call) {
        JSObject result = new JSObject();
        result.put("available", stepCounterSensor != null);
        result.put("permissionGranted", hasActivityRecognitionPermission());
        result.put("notificationPermissionGranted", hasNotificationPermission());
        call.resolve(result);
    }

    @PluginMethod
    public void requestActivityRecognitionPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q && !hasActivityRecognitionPermission()) {
            requestPermissionForAlias("activityRecognition", call, "activityRecognitionPermissionCallback");
            return;
        }

        requestNotificationPermissionIfNeeded(call);
    }

    @PermissionCallback
    private void activityRecognitionPermissionCallback(PluginCall call) {
        if (!hasActivityRecognitionPermission()) {
            resolveStepPermissions(call);
            return;
        }

        requestNotificationPermissionIfNeeded(call);
    }

    @PermissionCallback
    private void notificationPermissionCallback(PluginCall call) {
        resolveStepPermissions(call);
    }

    @PluginMethod
    public void getStepSnapshot(PluginCall call) {
        if (stepCounterSensor == null) {
            call.reject("Este celular nao possui sensor nativo de passos.");
            return;
        }

        if (!hasActivityRecognitionPermission()) {
            call.reject("Permissao de reconhecimento de atividade nao concedida.");
            return;
        }

        JSObject result = new JSObject();
        result.put("rawSteps", lastRawSteps >= 0 ? Math.round(lastRawSteps) : null);
        result.put("available", true);
        result.put("permissionGranted", true);
        result.put("notificationPermissionGranted", hasNotificationPermission());
        call.resolve(result);
    }

    @PluginMethod
    public void startStepCounter(PluginCall call) {
        if (stepCounterSensor == null) {
            call.reject("Este celular nao possui sensor nativo de passos.");
            return;
        }

        if (!hasActivityRecognitionPermission()) {
            call.reject("Permissao de reconhecimento de atividade nao concedida.");
            return;
        }

        sensorManager.registerListener(this, stepCounterSensor, SensorManager.SENSOR_DELAY_UI);
        isStepCounterActive = true;

        JSObject result = new JSObject();
        result.put("started", true);
        result.put("rawSteps", lastRawSteps >= 0 ? Math.round(lastRawSteps) : null);
        call.resolve(result);
    }

    @PluginMethod
    public void startStepCounterMission(PluginCall call) {
        if (stepCounterSensor == null) {
            call.reject("Este celular nao possui sensor nativo de passos.");
            return;
        }

        if (!hasActivityRecognitionPermission()) {
            call.reject("Permissao de reconhecimento de atividade nao concedida.");
            return;
        }

        if (!hasNotificationPermission()) {
            call.reject("Permissao de notificacao nao concedida para manter a contagem em segundo plano.");
            return;
        }

        Intent intent = new Intent(getContext(), StepCounterService.class);
        intent.setAction(StepCounterService.ACTION_START);
        intent.putExtra(StepCounterService.KEY_USER_ID, call.getString("userId"));
        intent.putExtra(StepCounterService.KEY_MISSION_ID, call.getString("missionId"));
        intent.putExtra(StepCounterService.KEY_INITIAL_STEPS, Math.max(call.getInt("initialSteps", 0), 0));
        intent.putExtra(StepCounterService.KEY_STEP_GOAL, Math.max(call.getInt("stepGoal", 0), 0));

        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                getContext().startForegroundService(intent);
            } else {
                getContext().startService(intent);
            }

            JSObject result = buildStepMissionSnapshot();
            result.put("started", true);
            call.resolve(result);
        } catch (SecurityException exception) {
            call.reject("Android bloqueou o servico de passos em segundo plano.", exception);
        }
    }

    @PluginMethod
    public void stopStepCounterMission(PluginCall call) {
        Intent intent = new Intent(getContext(), StepCounterService.class);
        intent.setAction(StepCounterService.ACTION_STOP);
        getContext().startService(intent);

        JSObject result = buildStepMissionSnapshot();
        result.put("stopped", true);
        call.resolve(result);
    }

    @PluginMethod
    public void getStepMissionSnapshot(PluginCall call) {
        JSObject result = buildStepMissionSnapshot();
        result.put("available", stepCounterSensor != null);
        result.put("permissionGranted", hasActivityRecognitionPermission());
        result.put("notificationPermissionGranted", hasNotificationPermission());
        call.resolve(result);
    }

    @PluginMethod
    public void stopStepCounter(PluginCall call) {
        if (sensorManager != null) {
            sensorManager.unregisterListener(this);
        }
        isStepCounterActive = false;

        JSObject result = new JSObject();
        result.put("stopped", true);
        call.resolve(result);
    }

    @PluginMethod
    public void isNfcAvailable(PluginCall call) {
        JSObject result = new JSObject();
        result.put("available", nfcAdapter != null);
        result.put("enabled", nfcAdapter != null && nfcAdapter.isEnabled());
        call.resolve(result);
    }

    @PluginMethod
    public void startNfcScan(PluginCall call) {
        if (nfcAdapter == null) {
            call.reject("Este celular nao possui NFC.");
            return;
        }

        if (!nfcAdapter.isEnabled()) {
            call.reject("NFC esta desativado no Android.");
            return;
        }

        enableNfcForegroundDispatch();
        isNfcScanActive = true;

        JSObject result = new JSObject();
        result.put("started", true);
        call.resolve(result);
    }

    @PluginMethod
    public void stopNfcScan(PluginCall call) {
        disableNfcForegroundDispatch();
        isNfcScanActive = false;

        JSObject result = new JSObject();
        result.put("stopped", true);
        call.resolve(result);
    }

    @PluginMethod
    public void getLastNfcTag(PluginCall call) {
        JSObject result = new JSObject();
        result.put("tag", lastNfcTag);
        call.resolve(result);
    }

    @PluginMethod
    public void consumeLastNfcTag(PluginCall call) {
        JSObject result = new JSObject();
        result.put("tag", lastNfcTag);
        lastNfcTag = null;
        call.resolve(result);
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        handleNfcIntent(intent);
    }

    private void handleNfcIntent(Intent intent) {
        JSObject tag = parseNfcIntent(intent);
        if (tag != null) {
            lastNfcTag = tag;
            notifyListeners("nfcTagScanned", tag);
        }
    }

    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        if (isNfcScanActive) {
            enableNfcForegroundDispatch();
        }
    }

    @Override
    protected void handleOnPause() {
        super.handleOnPause();
        disableNfcForegroundDispatch();
    }

    @Override
    protected void handleOnDestroy() {
        super.handleOnDestroy();
        if (sensorManager != null && isStepCounterActive) {
            sensorManager.unregisterListener(this);
        }
        if (stepCounterReceiver != null) {
            try {
                getContext().unregisterReceiver(stepCounterReceiver);
            } catch (IllegalArgumentException ignored) {
            }
            stepCounterReceiver = null;
        }
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (event.sensor.getType() != Sensor.TYPE_STEP_COUNTER) {
            return;
        }

        lastRawSteps = event.values[0];
        JSObject result = new JSObject();
        result.put("rawSteps", Math.round(lastRawSteps));
        notifyListeners("stepCounterChanged", result);
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
    }

    private boolean hasActivityRecognitionPermission() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            return true;
        }

        return getContext().checkSelfPermission(Manifest.permission.ACTIVITY_RECOGNITION)
            == PackageManager.PERMISSION_GRANTED;
    }

    private boolean hasNotificationPermission() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
            return true;
        }

        return getContext().checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)
            == PackageManager.PERMISSION_GRANTED;
    }

    private void requestNotificationPermissionIfNeeded(PluginCall call) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && !hasNotificationPermission()) {
            requestPermissionForAlias("notifications", call, "notificationPermissionCallback");
            return;
        }

        resolveStepPermissions(call);
    }

    private void resolveStepPermissions(PluginCall call) {
        boolean activityGranted = hasActivityRecognitionPermission();
        boolean notificationGranted = hasNotificationPermission();
        JSObject result = new JSObject();
        result.put("granted", activityGranted && notificationGranted);
        result.put("activityRecognitionGranted", activityGranted);
        result.put("notificationPermissionGranted", notificationGranted);
        call.resolve(result);
    }

    private void registerStepCounterReceiver(Context context) {
        if (stepCounterReceiver != null) {
            return;
        }

        stepCounterReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                notifyListeners("stepCounterChanged", buildStepMissionSnapshot());
            }
        };

        IntentFilter filter = new IntentFilter(StepCounterService.ACTION_STEPS_CHANGED);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            context.registerReceiver(stepCounterReceiver, filter, Context.RECEIVER_NOT_EXPORTED);
        } else {
            context.registerReceiver(stepCounterReceiver, filter);
        }
    }

    private JSObject buildStepMissionSnapshot() {
        SharedPreferences preferences = getContext().getSharedPreferences(StepCounterService.PREFS_NAME, Context.MODE_PRIVATE);
        JSObject result = new JSObject();
        boolean active = preferences.getBoolean(StepCounterService.KEY_ACTIVE, false);
        int initialSteps = preferences.getInt(StepCounterService.KEY_INITIAL_STEPS, 0);
        int lastServiceRawSteps = preferences.getInt(StepCounterService.KEY_LAST_RAW_STEPS, -1);
        int rawSteps = lastServiceRawSteps >= 0 ? lastServiceRawSteps : (lastRawSteps >= 0 ? Math.round(lastRawSteps) : -1);
        int missionSteps = preferences.getInt(StepCounterService.KEY_MISSION_STEPS, 0);

        result.put("active", active);
        result.put("userId", preferences.getString(StepCounterService.KEY_USER_ID, null));
        result.put("missionId", preferences.getString(StepCounterService.KEY_MISSION_ID, null));
        result.put("initialSteps", initialSteps);
        result.put("rawSteps", rawSteps >= 0 ? rawSteps : null);
        result.put("lastRawSteps", rawSteps >= 0 ? rawSteps : null);
        result.put("missionSteps", Math.max(missionSteps, 0));
        result.put("steps", Math.max(missionSteps, 0));
        result.put("stepGoal", preferences.getInt(StepCounterService.KEY_STEP_GOAL, 0));
        result.put("startedAt", preferences.getLong(StepCounterService.KEY_STARTED_AT, 0));
        result.put("updatedAt", preferences.getLong(StepCounterService.KEY_UPDATED_AT, 0));
        return result;
    }

    private void enableNfcForegroundDispatch() {
        if (nfcAdapter != null && nfcPendingIntent != null && getActivity() != null) {
            nfcAdapter.enableForegroundDispatch(getActivity(), nfcPendingIntent, null, null);
        }
    }

    private void disableNfcForegroundDispatch() {
        if (nfcAdapter != null && getActivity() != null) {
            nfcAdapter.disableForegroundDispatch(getActivity());
        }
    }

    private JSObject parseNfcIntent(Intent intent) {
        if (intent == null) {
            return null;
        }

        String action = intent.getAction();
        String dataPayload = intent.getDataString();
        boolean isCarePlusDeepLink = dataPayload != null && dataPayload.startsWith("careplus://");

        if (!NfcAdapter.ACTION_NDEF_DISCOVERED.equals(action)
            && !NfcAdapter.ACTION_TECH_DISCOVERED.equals(action)
            && !NfcAdapter.ACTION_TAG_DISCOVERED.equals(action)
            && !Intent.ACTION_VIEW.equals(action)
            && !isCarePlusDeepLink) {
            return null;
        }

        Tag androidTag = intent.getParcelableExtra(NfcAdapter.EXTRA_TAG);
        String tagId = androidTag != null ? bytesToHex(androidTag.getId()) : "";
        String payload = readNdefPayload(intent, androidTag);
        if (payload.isEmpty() && dataPayload != null) {
            payload = dataPayload;
        }

        if (!payload.startsWith("careplus://") && !payload.startsWith("CP-TOTEM-")) {
            return null;
        }

        JSObject result = parseCarePlusPayload(payload);
        result.put("tagId", tagId);
        result.put("payload", payload);
        result.put("timestamp", System.currentTimeMillis());
        return result;
    }

    private String readNdefPayload(Intent intent, Tag androidTag) {
        Parcelable[] messages = intent.getParcelableArrayExtra(NfcAdapter.EXTRA_NDEF_MESSAGES);
        if (messages != null && messages.length > 0) {
            String value = readFirstRecord((NdefMessage) messages[0]);
            if (!value.isEmpty()) {
                return value;
            }
        }

        if (androidTag == null) {
            return "";
        }

        try {
            Ndef ndef = Ndef.get(androidTag);
            if (ndef == null) {
                return "";
            }
            ndef.connect();
            NdefMessage message = ndef.getNdefMessage();
            ndef.close();
            return message != null ? readFirstRecord(message) : "";
        } catch (Exception ignored) {
            return "";
        }
    }

    private String readFirstRecord(NdefMessage message) {
        for (NdefRecord record : message.getRecords()) {
            String parsed = parseRecord(record);
            if (!parsed.isEmpty()) {
                return parsed;
            }
        }

        return "";
    }

    private String parseRecord(NdefRecord record) {
        short tnf = record.getTnf();
        byte[] type = record.getType();
        byte[] payload = record.getPayload();

        if (tnf == NdefRecord.TNF_WELL_KNOWN && Arrays.equals(type, NdefRecord.RTD_TEXT)) {
            int languageLength = payload[0] & 0x3F;
            Charset encoding = (payload[0] & 0x80) == 0 ? StandardCharsets.UTF_8 : Charset.forName("UTF-16");
            return new String(payload, languageLength + 1, payload.length - languageLength - 1, encoding);
        }

        if (tnf == NdefRecord.TNF_WELL_KNOWN && Arrays.equals(type, NdefRecord.RTD_URI)) {
            return decodeUriRecord(payload);
        }

        return new String(payload, StandardCharsets.UTF_8).trim();
    }

    private String decodeUriRecord(byte[] payload) {
        String[] prefixes = new String[] {
            "", "http://www.", "https://www.", "http://", "https://",
            "tel:", "mailto:", "ftp://anonymous:anonymous@", "ftp://ftp.",
            "ftps://", "sftp://", "smb://", "nfs://", "ftp://",
            "dav://", "news:", "telnet://", "imap:", "rtsp://",
            "urn:", "pop:", "sip:", "sips:", "tftp:", "btspp://",
            "btl2cap://", "btgoep://", "tcpobex://", "irdaobex://",
            "file://", "urn:epc:id:", "urn:epc:tag:", "urn:epc:pat:",
            "urn:epc:raw:", "urn:epc:", "urn:nfc:"
        };
        int prefixIndex = payload[0] & 0xFF;
        String prefix = prefixIndex < prefixes.length ? prefixes[prefixIndex] : "";
        return prefix + new String(payload, 1, payload.length - 1, StandardCharsets.UTF_8);
    }

    private JSObject parseCarePlusPayload(String payload) {
        JSObject result = new JSObject();
        String normalizedPayload = payload == null ? "" : payload.trim();
        String totemId = normalizedPayload;
        String token = null;

        if (normalizedPayload.startsWith("careplus://")) {
            int queryIndex = normalizedPayload.indexOf('?');
            if (queryIndex >= 0 && queryIndex < normalizedPayload.length() - 1) {
                String[] params = normalizedPayload.substring(queryIndex + 1).split("&");
                for (String param : params) {
                    String[] pair = param.split("=", 2);
                    if (pair.length == 2 && pair[0].equals("totemId")) {
                        totemId = decodeQueryValue(pair[1]);
                    }
                    if (pair.length == 2 && pair[0].equals("token")) {
                        token = decodeQueryValue(pair[1]);
                    }
                }
            }
        }

        if (normalizedPayload.startsWith("CP-TOTEM-")) {
            token = normalizedPayload;
        }

        result.put("totemId", totemId);
        result.put("token", token);
        return result;
    }

    private String decodeQueryValue(String value) {
        try {
            return URLDecoder.decode(value, StandardCharsets.UTF_8.name());
        } catch (Exception ignored) {
            return value;
        }
    }

    private String bytesToHex(byte[] bytes) {
        StringBuilder builder = new StringBuilder();
        for (byte value : bytes) {
            builder.append(String.format("%02X", value));
        }
        return builder.toString();
    }
}

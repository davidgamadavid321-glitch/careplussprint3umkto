package com.careplus.smarttoken;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.IBinder;

import androidx.core.app.NotificationCompat;

public class StepCounterService extends Service implements SensorEventListener {
    public static final String ACTION_START = "com.careplus.smarttoken.steps.START";
    public static final String ACTION_STOP = "com.careplus.smarttoken.steps.STOP";
    public static final String ACTION_STEPS_CHANGED = "com.careplus.smarttoken.steps.CHANGED";
    public static final String PREFS_NAME = "careplus_step_counter";
    public static final String KEY_ACTIVE = "active";
    public static final String KEY_USER_ID = "userId";
    public static final String KEY_MISSION_ID = "missionId";
    public static final String KEY_INITIAL_STEPS = "initialSteps";
    public static final String KEY_LAST_RAW_STEPS = "lastRawSteps";
    public static final String KEY_MISSION_STEPS = "missionSteps";
    public static final String KEY_STEP_GOAL = "stepGoal";
    public static final String KEY_STARTED_AT = "startedAt";
    public static final String KEY_UPDATED_AT = "updatedAt";

    private static final String CHANNEL_ID = "careplus_step_counter";
    private static final int NOTIFICATION_ID = 4102;

    private SensorManager sensorManager;
    private Sensor stepCounterSensor;
    private SharedPreferences preferences;

    @Override
    public void onCreate() {
        super.onCreate();
        preferences = getSharedPreferences(PREFS_NAME, MODE_PRIVATE);
        sensorManager = (SensorManager) getSystemService(Context.SENSOR_SERVICE);
        if (sensorManager != null) {
            stepCounterSensor = sensorManager.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        }
        createNotificationChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : null;

        if (ACTION_STOP.equals(action)) {
            stopTracking();
            return START_NOT_STICKY;
        }

        if (ACTION_START.equals(action) && intent != null) {
            startMissionFromIntent(intent);
        }

        if (!preferences.getBoolean(KEY_ACTIVE, false)) {
            stopSelf();
            return START_NOT_STICKY;
        }

        startForeground(NOTIFICATION_ID, buildNotification());
        registerStepListener();
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        unregisterStepListener();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onSensorChanged(SensorEvent event) {
        if (event.sensor.getType() != Sensor.TYPE_STEP_COUNTER) {
            return;
        }

        int rawSteps = Math.round(event.values[0]);
        int initialSteps = preferences.getInt(KEY_INITIAL_STEPS, 0);

        if (initialSteps <= 0) {
            initialSteps = rawSteps;
        }

        int missionSteps = Math.max(rawSteps - initialSteps, 0);
        long now = System.currentTimeMillis();

        preferences.edit()
            .putInt(KEY_INITIAL_STEPS, initialSteps)
            .putInt(KEY_LAST_RAW_STEPS, rawSteps)
            .putInt(KEY_MISSION_STEPS, missionSteps)
            .putLong(KEY_UPDATED_AT, now)
            .apply();

        sendBroadcast(new Intent(ACTION_STEPS_CHANGED).setPackage(getPackageName()));
    }

    @Override
    public void onAccuracyChanged(Sensor sensor, int accuracy) {
    }

    private void startMissionFromIntent(Intent intent) {
        String userId = intent.getStringExtra(KEY_USER_ID);
        String missionId = intent.getStringExtra(KEY_MISSION_ID);
        int initialSteps = Math.max(intent.getIntExtra(KEY_INITIAL_STEPS, 0), 0);
        int stepGoal = Math.max(intent.getIntExtra(KEY_STEP_GOAL, 0), 0);
        long now = System.currentTimeMillis();

        preferences.edit()
            .putBoolean(KEY_ACTIVE, true)
            .putString(KEY_USER_ID, userId)
            .putString(KEY_MISSION_ID, missionId)
            .putInt(KEY_INITIAL_STEPS, initialSteps)
            .putInt(KEY_LAST_RAW_STEPS, initialSteps)
            .putInt(KEY_MISSION_STEPS, 0)
            .putInt(KEY_STEP_GOAL, stepGoal)
            .putLong(KEY_STARTED_AT, now)
            .putLong(KEY_UPDATED_AT, now)
            .apply();
    }

    private void stopTracking() {
        unregisterStepListener();
        preferences.edit().putBoolean(KEY_ACTIVE, false).apply();
        stopForeground(true);
        stopSelf();
        sendBroadcast(new Intent(ACTION_STEPS_CHANGED).setPackage(getPackageName()));
    }

    private void registerStepListener() {
        if (sensorManager == null || stepCounterSensor == null || !hasActivityRecognitionPermission()) {
            return;
        }

        sensorManager.unregisterListener(this);
        sensorManager.registerListener(this, stepCounterSensor, SensorManager.SENSOR_DELAY_UI);
    }

    private void unregisterStepListener() {
        if (sensorManager != null) {
            sensorManager.unregisterListener(this);
        }
    }

    private boolean hasActivityRecognitionPermission() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            return true;
        }

        return checkSelfPermission(android.Manifest.permission.ACTIVITY_RECOGNITION)
            == PackageManager.PERMISSION_GRANTED;
    }

    private Notification buildNotification() {
        Intent intent = new Intent(this, MainActivity.class);
        intent.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);

        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            flags |= PendingIntent.FLAG_IMMUTABLE;
        }

        PendingIntent pendingIntent = PendingIntent.getActivity(this, 0, intent, flags);

        return new NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(getApplicationInfo().icon)
            .setContentTitle("Missao em andamento")
            .setContentText("CarePlus esta contando seus passos da missao")
            .setOngoing(true)
            .setOnlyAlertOnce(true)
            .setContentIntent(pendingIntent)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .build();
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            return;
        }

        NotificationChannel channel = new NotificationChannel(
            CHANNEL_ID,
            "Missao de passos",
            NotificationManager.IMPORTANCE_LOW
        );
        channel.setDescription("Contagem de passos da missao CarePlus");

        NotificationManager manager = getSystemService(NotificationManager.class);
        if (manager != null) {
            manager.createNotificationChannel(channel);
        }
    }
}

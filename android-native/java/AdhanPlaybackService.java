package id.web.gobelajarcoding.lenteraibrahim;

import android.app.*;
import android.content.Context;
import android.content.Intent;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import java.io.File;

public final class AdhanPlaybackService extends Service {
    private static final String PLAYBACK_CHANNEL="adhan_playback_v1", ALERT_CHANNEL="adhan_alert_v1";
    private static final int ID=7420;
    static volatile boolean playing=false;
    private MediaPlayer player;
    private AudioManager audio;
    private AudioFocusRequest focus;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private final AudioManager.OnAudioFocusChangeListener focusListener=change -> { if(change==AudioManager.AUDIOFOCUS_LOSS || change==AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) stopSelf(); };
    static void channels(Context c) {
        if(Build.VERSION.SDK_INT<26)return;
        NotificationManager manager=c.getSystemService(NotificationManager.class);
        NotificationChannel playback=new NotificationChannel(PLAYBACK_CHANNEL,"Pemutaran azan",NotificationManager.IMPORTANCE_LOW);
        playback.setSound(null,null);manager.createNotificationChannel(playback);
        NotificationChannel reminder=new NotificationChannel(ALERT_CHANNEL,"Pengingat sholat",NotificationManager.IMPORTANCE_DEFAULT);
        manager.createNotificationChannel(reminder);
    }
    private static PendingIntent open(Context c) {
        return PendingIntent.getActivity(c,7421,new Intent(c,MainActivity.class),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
    }
    static void notifyPrayer(Context c,String prayer) {
        if(!AdhanStore.notifications(c))return;
        channels(c);
        Notification notification=new NotificationCompat.Builder(c,ALERT_CHANNEL).setSmallIcon(R.drawable.ic_adhan_notification)
            .setContentTitle("Waktu sholat " + prayer).setContentText("Lentera Ibrahim").setContentIntent(open(c))
            .setAutoCancel(true).setCategory(NotificationCompat.CATEGORY_REMINDER).setVisibility(NotificationCompat.VISIBILITY_PUBLIC).build();
        try { ((NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(7422,notification); } catch(SecurityException ignored){}
    }
    static void start(Context c,String prayer,boolean preview,String mode) {
        Intent i=new Intent(c,AdhanPlaybackService.class).putExtra("prayer",prayer).putExtra("preview",preview).putExtra("mode",mode);
        ContextCompat.startForegroundService(c,i);
    }
    private Notification serviceNotification(String title) {
        Intent stop=new Intent(this,AdhanPlaybackService.class).setAction(AdhanStore.ACTION_STOP);
        PendingIntent stopIntent=PendingIntent.getService(this,7423,stop,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
        return new NotificationCompat.Builder(this,PLAYBACK_CHANNEL).setSmallIcon(R.drawable.ic_adhan_notification)
            .setContentTitle(title).setContentText("Lentera Ibrahim").setContentIntent(open(this)).setOngoing(true)
            .setCategory(NotificationCompat.CATEGORY_ALARM).setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .addAction(0,"Hentikan",stopIntent).build();
    }
    @Override public int onStartCommand(Intent intent,int flags,int startId) {
        if(intent==null || AdhanStore.ACTION_STOP.equals(intent.getAction())) { stopSelf(); return START_NOT_STICKY; }
        String prayer=intent.getStringExtra("prayer"),mode=intent.getStringExtra("mode");
        boolean preview=intent.getBooleanExtra("preview",false);
        if(prayer==null)prayer="Sholat";
        channels(this);
        startForeground(ID,serviceNotification(preview?"Uji suara azan":"Waktu sholat "+prayer));
        release();
        File file=AdhanStore.audio(this);
        if(!file.isFile()) { if(!preview)notifyPrayer(this,prayer);stopSelf();return START_NOT_STICKY; }
        try {
            AudioAttributes attrs=new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
            audio=(AudioManager)getSystemService(AUDIO_SERVICE);
            int granted;
            if(Build.VERSION.SDK_INT>=26){focus=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(attrs).setOnAudioFocusChangeListener(focusListener).build();granted=audio.requestAudioFocus(focus);}
            else granted=audio.requestAudioFocus(focusListener,AudioManager.STREAM_ALARM,AudioManager.AUDIOFOCUS_GAIN_TRANSIENT);
            if(granted!=AudioManager.AUDIOFOCUS_REQUEST_GRANTED) { if(!preview)notifyPrayer(this,prayer); stopSelf();return START_NOT_STICKY; }
            player=new MediaPlayer();player.setAudioAttributes(attrs);player.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);
            player.setDataSource(file.getAbsolutePath());
            player.setOnCompletionListener(p -> stopSelf());
            player.setOnErrorListener((p,w,e)->{stopSelf();return true;});
            player.setOnPreparedListener(p -> { playing=true; p.start(); if("short".equals(mode))handler.postDelayed(this::stopSelf,25000); });
            player.prepareAsync();
        }catch(Exception e){if(!preview)notifyPrayer(this,prayer);stopSelf();}
        return START_NOT_STICKY;
    }
    private void release(){
        handler.removeCallbacksAndMessages(null);
        playing=false;
        if(player!=null){try{player.release();}catch(Exception ignored){}player=null;}
        if(audio!=null){if(Build.VERSION.SDK_INT>=26&&focus!=null)audio.abandonAudioFocusRequest(focus);else audio.abandonAudioFocus(focusListener);}
        audio=null;focus=null;
    }
    @Override public void onDestroy(){release();stopForeground(STOP_FOREGROUND_REMOVE);super.onDestroy();}
    @Override public IBinder onBind(Intent intent){return null;}
}

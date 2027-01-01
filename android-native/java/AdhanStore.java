package id.web.gobelajarcoding.lenteraibrahim;

import android.Manifest;
import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import androidx.core.app.NotificationManagerCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.File;
import java.util.TimeZone;

final class AdhanStore {
    static final String ACTION_FIRE = "id.web.gobelajarcoding.lenteraibrahim.ADHAN";
    static final String ACTION_TEST = "id.web.gobelajarcoding.lenteraibrahim.TEST_ADHAN";
    static final String ACTION_STOP = "id.web.gobelajarcoding.lenteraibrahim.STOP_ADHAN";
    static final String[] PRAYERS = {"Subuh","Dzuhur","Ashar","Maghrib","Isya"};
    static final long MAX_HORIZON = 100L * 24 * 60 * 60 * 1000;
    private static final int ALARM_REQUEST = 7410;

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("native_adhan_v1", Context.MODE_PRIVATE); }
    static File audio(Context c) { return new File(c.getFilesDir(), "adhan.mp3"); }
    static JSONArray readArray(String raw) { try { return new JSONArray(raw); } catch (Exception e) { return new JSONArray(); } }
    static JSONArray events(Context c) { return readArray(prefs(c).getString("events","[]")); }
    static JSONArray prayers(Context c) { return readArray(prefs(c).getString("prayers","[\"Subuh\",\"Dzuhur\",\"Ashar\",\"Maghrib\",\"Isya\"]")); }
    static boolean validPrayer(String p) { for (String value : PRAYERS) if (value.equals(p)) return true; return false; }
    static boolean selected(Context c,String p) { JSONArray list=prayers(c); for(int i=0;i<list.length();i++) if(p.equals(list.optString(i))) return true; return false; }
    static boolean exact(Context c) { AlarmManager a=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE); return Build.VERSION.SDK_INT < 31 || a.canScheduleExactAlarms(); }
    static boolean notifications(Context c) {
        if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false;
        return NotificationManagerCompat.from(c).areNotificationsEnabled();
    }
    static boolean timezoneChanged(Context c) {
        SharedPreferences p=prefs(c);
        return p.getBoolean("autoLocation",true) && !p.getString("deviceZone",TimeZone.getDefault().getID()).equals(TimeZone.getDefault().getID());
    }
    static boolean ready(Context c) {
        SharedPreferences p=prefs(c);
        return p.getBoolean("enabled", false) && exact(c) && notifications(c) && !timezoneChanged(c)
            && ("notification".equals(p.getString("mode","full")) || audio(c).isFile());
    }
    private static PendingIntent alarmIntent(Context c, long at, String prayer) {
        Intent intent = new Intent(c, AdhanReceiver.class).setAction(ACTION_FIRE)
            .putExtra("at", at).putExtra("prayer", prayer);
        return PendingIntent.getBroadcast(c, ALARM_REQUEST, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    static synchronized void cancel(Context c) {
        AlarmManager a=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi=PendingIntent.getBroadcast(c, ALARM_REQUEST, new Intent(c, AdhanReceiver.class).setAction(ACTION_FIRE), PendingIntent.FLAG_NO_CREATE | PendingIntent.FLAG_IMMUTABLE);
        if (pi != null) { a.cancel(pi); pi.cancel(); }
        prefs(c).edit().putLong("nextAt",0).putString("nextPrayer","").commit();
    }
    /** Only one alarm is registered; when it fires, the receiver registers its successor. */
    static synchronized void scheduleNext(Context c) {
        SharedPreferences p=prefs(c);
        if (!ready(c)) { cancel(c); return; }
        long now=System.currentTimeMillis(), last=p.getLong("lastFired",0);
        JSONArray es=events(c);
        long next=Long.MAX_VALUE; String prayer="";
        for (int i=0;i<es.length();i++) {
            JSONObject e=es.optJSONObject(i);
            if(e==null) continue;
            long at=e.optLong("at",0); String name=e.optString("prayer");
            if(at>now && at>last && at<next && selected(c,name)) { next=at; prayer=name; }
        }
        if (next==Long.MAX_VALUE) { cancel(c); return; }
        try {
            AlarmManager alarm=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
            PendingIntent open=PendingIntent.getActivity(c,7411,new Intent(c,MainActivity.class),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
            p.edit().putLong("nextAt",next).putString("nextPrayer",prayer).commit();
            alarm.setAlarmClock(new AlarmManager.AlarmClockInfo(next,open),alarmIntent(c,next,prayer));
        } catch (SecurityException | IllegalArgumentException e) { cancel(c); }
    }
    static synchronized boolean consume(Context c,long at,String prayer) {
        SharedPreferences p=prefs(c);
        long now=System.currentTimeMillis();
        if (!ready(c) || !selected(c,prayer) || at!=p.getLong("nextAt",0) ||
            !prayer.equals(p.getString("nextPrayer","")) || at<=p.getLong("lastFired",0) ||
            now<at-1000 || now>at+120000) { scheduleNext(c); return false; }
        p.edit().putLong("lastFired",at).putLong("nextAt",0).putString("nextPrayer","").commit();
        scheduleNext(c);
        return true;
    }
    static synchronized void setScope(Context c,String scope,boolean auto,long gpsVerifiedAt) {
        SharedPreferences p=prefs(c);
        if (!scope.equals(p.getString("scope",""))) {
            cancel(c);
            p.edit().putString("scope",scope).putString("events","[]").putLong("lastFired",0)
                .putBoolean("autoLocation",auto).putString("deviceZone",TimeZone.getDefault().getID()).commit();
        }
        if (timezoneChanged(c)) {
            cancel(c);
            long now=System.currentTimeMillis();
            // A fresh, successful GPS fix may re-confirm the same coordinates after a zone change.
            if (gpsVerifiedAt > p.getLong("lastGpsVerifiedAt",0) && gpsVerifiedAt <= now && now-gpsVerifiedAt < 120000) {
                p.edit().putString("deviceZone",TimeZone.getDefault().getID()).putString("events","[]").putLong("lastFired",0).commit();
            }
        }
        if (gpsVerifiedAt > p.getLong("lastGpsVerifiedAt",0)) p.edit().putLong("lastGpsVerifiedAt",gpsVerifiedAt).commit();
    }
    static synchronized boolean saveSchedule(Context c,String scope,JSONArray input) {
        SharedPreferences p=prefs(c);
        if(scope.isEmpty() || !scope.equals(p.getString("scope","")) || timezoneChanged(c)) return false;
        long now=System.currentTimeMillis(); JSONArray good=new JSONArray();
        for (int i=0;i<input.length() && i<550;i++) {
            JSONObject e=input.optJSONObject(i); if(e==null) continue;
            long at=e.optLong("at",0); String prayer=e.optString("prayer");
            if(at>now && at<now+MAX_HORIZON && validPrayer(prayer)) good.put(e);
        }
        if(good.length()==0) return false;
        p.edit().putString("events",good.toString()).commit();
        scheduleNext(c); return true;
    }
    static synchronized boolean scheduleTest(Context c) {
        if(!ready(c))return false;
        long now=System.currentTimeMillis(), next=prefs(c).getLong("nextAt",0);
        if(next>now && next<now+180000)return false; // avoid overlapping a real prayer
        long at=now+60000;
        try{
            AlarmManager alarm=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
            Intent i=new Intent(c,AdhanReceiver.class).setAction(ACTION_TEST);
            PendingIntent pi=PendingIntent.getBroadcast(c,7412,i,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
            PendingIntent open=PendingIntent.getActivity(c,7411,new Intent(c,MainActivity.class),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
            prefs(c).edit().putLong("testAt",at).commit();
            alarm.setAlarmClock(new AlarmManager.AlarmClockInfo(at,open),pi);return true;
        }catch(SecurityException|IllegalArgumentException e){cancelTest(c);return false;}
    }
    static synchronized void cancelTest(Context c) {
        PendingIntent pi=PendingIntent.getBroadcast(c,7412,new Intent(c,AdhanReceiver.class).setAction(ACTION_TEST),PendingIntent.FLAG_NO_CREATE|PendingIntent.FLAG_IMMUTABLE);
        if(pi!=null){((AlarmManager)c.getSystemService(Context.ALARM_SERVICE)).cancel(pi);pi.cancel();}
        prefs(c).edit().remove("testAt").commit();
    }
    static synchronized boolean consumeTest(Context c) {
        long at=prefs(c).getLong("testAt",0),now=System.currentTimeMillis();
        cancelTest(c);
        return ready(c)&&at>0&&now>=at-1000&&now<=at+120000;
    }
    static JSObject state(Context c) {
        SharedPreferences p=prefs(c); long now=System.currentTimeMillis(), until=0; int count=0;
        JSONArray es=events(c);
        for(int i=0;i<es.length();i++){ JSONObject e=es.optJSONObject(i); if(e==null)continue;long at=e.optLong("at");if(at>now){count++;until=Math.max(until,at);}}
        JSObject out=new JSObject();
        out.put("enabled",p.getBoolean("enabled",false)); out.put("prayers",prayers(c));
        out.put("mode",p.getString("mode","full")); out.put("audioName",audio(c).isFile()?p.getString("audioName","Azan.mp3"):"");
        out.put("exactAllowed",exact(c)); out.put("notificationsAllowed",notifications(c));
        out.put("scope",p.getString("scope",""));out.put("nextAt",p.getLong("nextAt",0));out.put("nextPrayer",p.getString("nextPrayer",""));
        out.put("availableUntil",until);out.put("count",count);out.put("timezoneChanged",timezoneChanged(c));
        out.put("playing",AdhanPlaybackService.playing);out.put("testAt",p.getLong("testAt",0)>now?p.getLong("testAt",0):0);return out;
    }
}

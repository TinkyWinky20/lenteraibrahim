package id.web.gobelajarcoding.lenteraibrahim;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.database.Cursor;
import android.media.MediaMetadataRetriever;
import android.net.Uri;
import android.os.Build;
import android.provider.OpenableColumns;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.JSArray;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import org.json.JSONArray;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;

@CapacitorPlugin(name="NativeAdhan",permissions={@Permission(alias="notifications",strings={Manifest.permission.POST_NOTIFICATIONS})})
public class NativeAdhanPlugin extends Plugin {
    @PluginMethod public void getState(PluginCall call) {
        AdhanPlaybackService.channels(getContext());
        AdhanStore.scheduleNext(getContext());call.resolve(AdhanStore.state(getContext()));
    }
    @PluginMethod public void configure(PluginCall call) {
        Boolean enabled=call.getBoolean("enabled",false);
        String mode=call.getString("mode","full");
        if(!"full".equals(mode)&&!"short".equals(mode)&&!"notification".equals(mode)){call.reject("Jenis pengingat tidak dikenal.");return;}
        JSArray raw=call.getArray("prayers",new JSArray()); JSONArray list=new JSONArray();
        for(String prayer:AdhanStore.PRAYERS)for(int i=0;i<raw.length();i++)if(prayer.equals(raw.optString(i))){list.put(prayer);break;}
        AdhanStore.prefs(getContext()).edit().putBoolean("enabled",enabled).putString("mode",mode).putString("prayers",list.toString()).commit();
        if(!enabled) { AdhanStore.cancelTest(getContext()); getContext().stopService(new Intent(getContext(),AdhanPlaybackService.class)); }
        AdhanStore.scheduleNext(getContext());call.resolve(AdhanStore.state(getContext()));
    }
    @PluginMethod public void setScope(PluginCall call) {
        AdhanStore.setScope(getContext(),call.getString("scope",""),call.getBoolean("autoLocation",true),call.getLong("gpsVerifiedAt",0L));
        call.resolve(AdhanStore.state(getContext()));
    }
    @PluginMethod public void setSchedule(PluginCall call) {
        if(!AdhanStore.saveSchedule(getContext(),call.getString("scope",""),call.getArray("events",new JSArray()))){call.reject("Jadwal belum dapat disimpan. Perbarui lokasi dan coba lagi.");return;}
        call.resolve(AdhanStore.state(getContext()));
    }
    @PluginMethod public void requestNotifications(PluginCall call) {
        if(Build.VERSION.SDK_INT>=33 && getContext().checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED) {
            boolean asked=AdhanStore.prefs(getContext()).getBoolean("notificationAsked",false);
            if(asked && !getActivity().shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS)) {
                getActivity().startActivity(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,getContext().getPackageName()));
                call.resolve(AdhanStore.state(getContext()));
            } else {
                AdhanStore.prefs(getContext()).edit().putBoolean("notificationAsked",true).apply();
                requestPermissionForAlias("notifications",call,"notificationResult");
            }
        } else if(!AdhanStore.notifications(getContext())) {
            Intent i=new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,getContext().getPackageName());
            getActivity().startActivity(i);call.resolve(AdhanStore.state(getContext()));
        } else call.resolve(AdhanStore.state(getContext()));
    }
    @PermissionCallback private void notificationResult(PluginCall call) {
        AdhanStore.scheduleNext(getContext());call.resolve(AdhanStore.state(getContext()));
    }
    @PluginMethod public void requestExactAlarm(PluginCall call) {
        if(Build.VERSION.SDK_INT>=31 && !AdhanStore.exact(getContext())){
            try { getActivity().startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,Uri.parse("package:"+getContext().getPackageName()))); }
            catch(Exception e){call.reject("Buka Pengaturan Android > Akses aplikasi khusus > Alarm & pengingat.");return;}
        }
        call.resolve();
    }
    @PluginMethod public void chooseAudio(PluginCall call) {
        Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("audio/*");
        startActivityForResult(call,i,"audioChosen");
    }
    @ActivityCallback private void audioChosen(PluginCall call,ActivityResult result) {
        if(call==null)return;
        if(result.getResultCode()!=Activity.RESULT_OK || result.getData()==null || result.getData().getData()==null){call.resolve(AdhanStore.state(getContext()));return;}
        Uri uri=result.getData().getData();
        new Thread(()-> {
            File tmp=new File(getContext().getFilesDir(),"adhan-import.tmp");
            try {
                String name="Azan.mp3";
                try(Cursor cursor=getContext().getContentResolver().query(uri,new String[]{OpenableColumns.DISPLAY_NAME},null,null,null)){
                    if(cursor!=null&&cursor.moveToFirst()){String v=cursor.getString(0);if(v!=null)name=v;}
                }
                if(!name.toLowerCase(java.util.Locale.ROOT).endsWith(".mp3"))throw new Exception("Pilih file berformat MP3.");
                try(InputStream in=getContext().getContentResolver().openInputStream(uri);FileOutputStream out=new FileOutputStream(tmp)){
                    if(in==null)throw new Exception("File tidak dapat dibuka.");
                    byte[] buffer=new byte[32768];int n;long total=0;
                    while((n=in.read(buffer))!=-1){total+=n;if(total>20L*1024*1024)throw new Exception("Ukuran maksimal MP3 adalah 20 MB.");out.write(buffer,0,n);}
                }
                MediaMetadataRetriever retriever=new MediaMetadataRetriever();
                try{
                    retriever.setDataSource(tmp.getAbsolutePath());
                    String duration=retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION);
                    long ms=duration==null?0:Long.parseLong(duration);
                    if(ms<=0 || ms>10L*60*1000)throw new Exception("Audio harus dapat diputar dan berdurasi maksimal 10 menit.");
                }finally{retriever.release();}
                getContext().stopService(new Intent(getContext(),AdhanPlaybackService.class));
                // Rename atomically within app-private storage; preserve old audio on failure.
                if(!tmp.renameTo(AdhanStore.audio(getContext())))throw new Exception("Gagal menyimpan audio.");
                AdhanStore.prefs(getContext()).edit().putString("audioName",name.length()>160?name.substring(0,160):name).commit();
                AdhanStore.scheduleNext(getContext());call.resolve(AdhanStore.state(getContext()));
            }catch(Exception e){tmp.delete();call.reject(e.getMessage()==null?"MP3 tidak dapat dibaca.":e.getMessage());}
        },"adhan-import").start();
    }
    @PluginMethod public void removeAudio(PluginCall call) {
        AdhanStore.cancelTest(getContext());
        getContext().stopService(new Intent(getContext(),AdhanPlaybackService.class));
        File file=AdhanStore.audio(getContext());
        if(file.exists()&&!file.delete()){call.reject("Audio belum berhasil dihapus.");return;}
        AdhanStore.prefs(getContext()).edit().remove("audioName").commit();AdhanStore.scheduleNext(getContext());call.resolve(AdhanStore.state(getContext()));
    }
    @PluginMethod public void preview(PluginCall call) {
        if(!AdhanStore.audio(getContext()).isFile()){call.reject("Pilih MP3 azan terlebih dahulu.");return;}
        try { String mode=AdhanStore.prefs(getContext()).getString("mode","full");AdhanPlaybackService.start(getContext(),"Uji",true,"short".equals(mode)?"short":"full");call.resolve(AdhanStore.state(getContext())); }
        catch(RuntimeException ex){call.reject("Audio belum dapat diputar.");}
    }
    @PluginMethod public void testAlarm(PluginCall call) {
        if(!AdhanStore.scheduleTest(getContext())){call.reject("Aktifkan pengingat, izin dan audio terlebih dahulu. Uji tidak dapat dilakukan dekat waktu sholat.");return;}
        call.resolve(AdhanStore.state(getContext()));
    }
    @PluginMethod public void stop(PluginCall call) {AdhanStore.cancelTest(getContext());getContext().stopService(new Intent(getContext(),AdhanPlaybackService.class));call.resolve(AdhanStore.state(getContext()));}
}

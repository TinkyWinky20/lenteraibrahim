package id.web.gobelajarcoding.lenteraibrahim;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public final class AdhanReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context context, Intent intent) {
        if (AdhanStore.ACTION_TEST.equals(intent.getAction())) {
            if(!AdhanStore.consumeTest(context))return;
            String mode=AdhanStore.prefs(context).getString("mode","full");
            if("notification".equals(mode)){AdhanPlaybackService.notifyPrayer(context,"(uji)");return;}
            try{AdhanPlaybackService.start(context,"Uji",true,"short");}
            catch(RuntimeException e){AdhanPlaybackService.notifyPrayer(context,"(uji)");}
            return;
        }
        if (AdhanStore.ACTION_FIRE.equals(intent.getAction())) {
            String prayer=intent.getStringExtra("prayer");
            if (prayer == null || !AdhanStore.consume(context,intent.getLongExtra("at",0),prayer)) return;
            String mode=AdhanStore.prefs(context).getString("mode","full");
            if ("notification".equals(mode)) { AdhanPlaybackService.notifyPrayer(context,prayer); return; }
            try { AdhanPlaybackService.start(context,prayer,false,mode); }
            catch (RuntimeException e) { AdhanPlaybackService.notifyPrayer(context,prayer); }
            return;
        }
        // Re-register after reboot, package update, time change or exact alarm permission grant.
        AdhanStore.cancelTest(context);
        AdhanStore.scheduleNext(context);
    }
}

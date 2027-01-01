package id.web.gobelajarcoding.lenteraibrahim;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle savedInstanceState) {
        registerPlugin(NativeAdhanPlugin.class);
        super.onCreate(savedInstanceState);
        AdhanPlaybackService.channels(this);
    }
    @Override public void onResume() {
        super.onResume();
        AdhanStore.scheduleNext(this);
    }
}

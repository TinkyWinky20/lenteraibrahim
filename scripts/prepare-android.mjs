import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
const cap = path.join(root, 'node_modules', '.bin', process.platform === 'win32' ? 'cap.cmd' : 'cap');
const run = (...args) => execFileSync(cap, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
if (!fs.existsSync('android/app/src/main/AndroidManifest.xml')) run('add', 'android');
run('sync', 'android');
const main = path.join('android','app','src','main');
const java = path.join(main,'java','id','web','gobelajarcoding','lenteraibrahim');
fs.mkdirSync(java, { recursive: true });
fs.cpSync('android-native/java', java, { recursive: true });

const manifest = path.join(main,'AndroidManifest.xml');
let xml = fs.readFileSync(manifest,'utf8');
if (!xml.includes('NativeAdhan permissions')) {
  xml = xml.replace('<application', '<application\n        android:usesCleartextTraffic="false"');
  xml = xml.replace('android:allowBackup="true"', 'android:allowBackup="false"');
  xml = xml.replace('</application>', `    <receiver android:name=".AdhanReceiver" android:exported="false">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED"/>
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED"/>
                <action android:name="android.intent.action.TIME_SET"/>
                <action android:name="android.intent.action.TIMEZONE_CHANGED"/>
                <action android:name="android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED"/>
            </intent-filter>
        </receiver>
        <service android:name=".AdhanPlaybackService" android:exported="false" android:foregroundServiceType="mediaPlayback"/>
    </application>`);
  xml = xml.replace('</manifest>', `    <!-- NativeAdhan permissions -->
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION"/>
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION"/>
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS"/>
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM"/>
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE"/>
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK"/>
    <uses-permission android:name="android.permission.WAKE_LOCK"/>
</manifest>`);
  fs.writeFileSync(manifest,xml);
}

const res=path.join(main,'res');
fs.copyFileSync('public/pwa-192x192.png', path.join(res,'mipmap-xxxhdpi','ic_launcher.png'));
// Preserve the original Lentera Ibrahim icon at every density, including older devices.
for (const dir of fs.readdirSync(res)) {
  if (!/^mipmap-(?:mdpi|hdpi|xhdpi|xxhdpi|xxxhdpi)$/.test(dir)) continue;
  for (const name of ['ic_launcher.png','ic_launcher_round.png','ic_launcher_foreground.png']) {
    fs.copyFileSync('public/pwa-192x192.png',path.join(res,dir,name));
  }
}
fs.rmSync(path.join(res,'mipmap-anydpi-v26'), { recursive: true, force: true });
const drawable=path.join(res,'drawable');
fs.writeFileSync(path.join(drawable,'ic_adhan_notification.xml'), `<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
  <path android:fillColor="#FFFFFF" android:pathData="M12,2C8.69,2 6,4.69 6,8v5l-2,3v2h16v-2l-2,-3V8c0,-3.31 -2.69,-6 -6,-6zM10,19h4c0,1.1 -0.9,2 -2,2s-2,-0.9 -2,-2z"/>
</vector>`);
const styles=path.join(res,'values','styles.xml');
let theme=fs.readFileSync(styles,'utf8');
theme=theme.replace('<item name="android:background">@drawable/splash</item>', '<item name="windowSplashScreenBackground">#F4EFE6</item>\n        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher</item>\n        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>');
fs.writeFileSync(styles,theme);
const gradle=path.join('android','app','build.gradle');
fs.writeFileSync(gradle,fs.readFileSync(gradle,'utf8').replace('versionName "1.0"', 'versionName "1.0.1-android-beta"'));
// Use Gradle's smaller bin distribution instead of the all distribution.
const wrapper=path.join('android','gradle','wrapper','gradle-wrapper.properties');
fs.writeFileSync(wrapper,fs.readFileSync(wrapper,'utf8').replace('-all.zip','-bin.zip'));
console.log('Native Android preparation complete.');

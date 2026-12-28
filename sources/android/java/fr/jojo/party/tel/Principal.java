package fr.jojo.party.tel;
import android.app.*;import android.content.*;import android.os.*;import android.view.*;import android.webkit.*;import android.widget.*;
/** Version téléphone et tablette Android : le jeu s'affiche dans l'application, en plein écran et à l'horizontale. */
public class Principal extends Activity{
 private static final String ADR="http://localhost:"+Serveur.PORT+"/?app=apk";private WebView vue;private final Handler h=new Handler();
 @Override protected void onCreate(Bundle b){super.onCreate(b);startService(new Intent(this,Serveur.class));getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  vue=new WebView(this);vue.setBackgroundColor(0xff2a1650);WebSettings s=vue.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);s.setTextZoom(100);
  vue.setWebViewClient(new WebViewClient());vue.setWebChromeClient(new WebChromeClient());setContentView(vue);attendre();}
 private void attendre(){h.postDelayed(new Runnable(){int n=0;public void run(){if(Serveur.pret)vue.loadUrl(ADR);else if(n++<60)h.postDelayed(this,150);else Toast.makeText(Principal.this,"Le jeu n'a pas pu démarrer. Ferme l'application puis relance-la.",Toast.LENGTH_LONG).show();}},150);}
 @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f&&vue!=null)vue.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);}
 @Override protected void onPause(){super.onPause();vue.onPause();}@Override protected void onResume(){super.onResume();vue.onResume();}
 @Override public void onBackPressed(){moveTaskToBack(true);}
 @Override protected void onDestroy(){h.removeCallbacksAndMessages(null);vue.destroy();vue=null;startService(new Intent(this,Serveur.class).setAction("stop"));super.onDestroy();}
}

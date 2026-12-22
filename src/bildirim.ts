// Tekrar hatırlatması: yerel bildirim, sunucu yok. En fazla bir bildirim planlıdır;
// sıradaki tekrar zamanına kurulur. Öğrenci saat seçtiyse o saatte; seçmediyse gece saatleri (21:00–09:00) sabaha kaydırılır.
import * as Notifications from 'expo-notifications';

import { bildirimZamani, seciliSaatteZaman } from './bildirim-saat';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

/** İzin daha önce sorulmadıysa sorar (ilk sahne bitince çağrılır). Sonuç: izin var mı */
export async function izinIste(): Promise<boolean> {
  try {
    const durum = await Notifications.getPermissionsAsync();
    if (durum.granted) return true;
    if (!durum.canAskAgain) return false;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

/** Kurulu bütün hatırlatmaları siler (veri silinince) */
export async function bildirimleriSil() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // yok sayılır
  }
}

/** Eski hatırlatmayı siler, sıradaki tekrar için yenisini kurar. İzin yoksa hiçbir şey yapmaz. */
export async function tekrarHatirlat(
  siradaki: number | null, metin: string, simdi: number, saat?: { saat: number; dakika: number },
) {
  try {
    if (!(await Notifications.getPermissionsAsync()).granted) return;
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (siradaki === null) return;
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Sahne', body: metin },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(saat ? seciliSaatteZaman(siradaki, simdi, saat.saat, saat.dakika) : bildirimZamani(siradaki, simdi)) },
    });
  } catch {
    // Bildirim kurulamazsa uygulama çalışmaya devam eder
  }
}

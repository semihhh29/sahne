import { NativeTabs } from 'expo-router/native-tabs';
import { tazelenecekKartlar, tazelenecekKelimeler, useDurum } from '@/durum';
import { useRenk } from '@/tasarim';
import { useYerel } from '@/yerel';

// Sekme adları arayüz dilinde (Ben > "Uygulamanın dili" Türkçe ise Türkçe).
export default function Sekmeler() {
  const r = useRenk();
  const { ilerleme } = useDurum();
  const { a } = useYerel();
  const bekleyen = tazelenecekKartlar(ilerleme).length + tazelenecekKelimeler(ilerleme).length;
  return (
    <NativeTabs tintColor={r.visne}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf={{ default: 'sun.max', selected: 'sun.max.fill' }} md="wb_sunny" />
        <NativeTabs.Trigger.Label>{a('bugun')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="diziler">
        <NativeTabs.Trigger.Icon sf={{ default: 'tv', selected: 'tv.fill' }} md="live_tv" />
        <NativeTabs.Trigger.Label>{a('dizilerim')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="tekrar">
        <NativeTabs.Trigger.Icon sf="arrow.triangle.2.circlepath" md="sync" />
        <NativeTabs.Trigger.Label>{a('tekrar')}</NativeTabs.Trigger.Label>
        {bekleyen > 0 ? <NativeTabs.Trigger.Badge>{String(bekleyen)}</NativeTabs.Trigger.Badge> : null}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="ben">
        <NativeTabs.Trigger.Icon sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }} md="account_circle" />
        <NativeTabs.Trigger.Label>{a('ben')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

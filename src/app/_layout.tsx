import { BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold, useFonts } from '@expo-google-fonts/bricolage-grotesque';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import * as SplashScreen from 'expo-splash-screen';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import Constants from 'expo-constants';
import { ActivityIndicator, Pressable, Text, useColorScheme, View } from 'react-native';
import { tr as trMetin, yerel } from '@/arayuz';
import { DurumSaglayici, useDurum } from '@/durum';
import { genelHataYakalayiciKur, hataKaydet } from '@/hata-gunlugu';
import { ACIK, KOYU } from '@/tasarim';

// Yakalanmamış JS hataları cihazdaki günlüğe yazılır (üçüncü taraf yok)
genelHataYakalayiciKur(Constants.expoConfig?.version);

// Kayıt ve yazı tipleri yüklenene kadar açılış ekranı kalsın
SplashScreen.preventAutoHideAsync();

function Gezinme() {
  const { yuklendi, profil } = useDurum();
  const koyu = useColorScheme() === 'dark';
  const r = koyu ? KOYU : ACIK;
  const [yaziHazir] = useFonts({ BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold });

  const hazir = yuklendi && yaziHazir;
  useEffect(() => {
    if (hazir) SplashScreen.hideAsync();
  }, [hazir]);

  if (!hazir) {
    return (
      <View style={{ flex: 1, backgroundColor: r.gece, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={r.sari} />
      </View>
    );
  }

  const tema = koyu ? DarkTheme : DefaultTheme;
  return (
    <ThemeProvider value={{ ...tema, colors: { ...tema.colors, background: r.zemin, card: r.zemin, primary: r.visne, text: r.metin, border: r.cizgi } }}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: r.zemin } }}>
        <Stack.Protected guard={!!profil}>
          <Stack.Screen name="(sekmeler)" />
          <Stack.Screen
            name="bolum/[id]"
            options={{
              headerShown: true, headerTransparent: true, headerTitle: '', headerBackButtonDisplayMode: 'minimal',
              headerTintColor: r.metin, headerShadowVisible: false,
            }}
          />
          <Stack.Screen name="oturum" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom', contentStyle: { backgroundColor: r.salon } }} />
          <Stack.Screen name="zamanlama" options={{ headerShown: true, title: 'Zamanlama (geliştirici)' }} />
          <Stack.Screen name="kendi-dizi" options={{ headerShown: true, title: 'Kendi dizini ekle (deneme)' }} />
        </Stack.Protected>
        <Stack.Protected guard={!profil}>
          <Stack.Screen name="kurulum" options={{ gestureEnabled: false }} />
        </Stack.Protected>
        <Stack.Screen name="aydinlatma" options={{ presentation: 'formSheet', sheetGrabberVisible: true, sheetAllowedDetents: [0.6, 1] }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function Kok() {
  return (
    <DurumSaglayici>
      <Gezinme />
    </DurumSaglayici>
  );
}

/** Ekran hatası: günlüğe yazılır, öğrenciye sade bir mesaj ve "Tekrar dene" gösterilir (Türkçe + İngilizce; profil yüklenmemiş olabilir) */
export function ErrorBoundary({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  const koyu = useColorScheme() === 'dark';
  const r = koyu ? KOYU : ACIK;
  useEffect(() => {
    hataKaydet(error, 'ekran', Constants.expoConfig?.version);
  }, [error]);
  return (
    <View style={{ flex: 1, backgroundColor: r.zemin, justifyContent: 'center', padding: 24, gap: 12 }} accessibilityRole="alert">
      <Text style={{ color: r.metin, fontSize: 24, fontWeight: '700' }}>{trMetin('hataBaslik')}</Text>
      <Text style={{ color: r.ikincil, fontSize: 16 }}>{yerel('hataBaslik', 'en')}</Text>
      <Text style={{ color: r.metin, fontSize: 16, lineHeight: 22 }}>{trMetin('hataAlt')}</Text>
      <Text style={{ color: r.ikincil, fontSize: 14, lineHeight: 20 }}>{yerel('hataAlt', 'en')}</Text>
      <Pressable onPress={retry} accessibilityRole="button" style={{ marginTop: 12, backgroundColor: r.visne, borderRadius: 16, minHeight: 52, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: '#fff', fontSize: 17, fontWeight: '700' }}>{trMetin('tekrarDene')} · {yerel('tekrarDene', 'en')}</Text>
      </Pressable>
    </View>
  );
}

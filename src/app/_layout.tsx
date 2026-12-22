import { BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold, useFonts } from '@expo-google-fonts/bricolage-grotesque';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import * as SplashScreen from 'expo-splash-screen';
import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, useColorScheme, View } from 'react-native';
import { DurumSaglayici, useDurum } from '@/durum';
import { ACIK, KOYU } from '@/tasarim';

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

import {
  useFonts as useVazirmatnFonts,
  Vazirmatn_400Regular,
  Vazirmatn_500Medium,
  Vazirmatn_700Bold,
} from '@expo-google-fonts/vazirmatn';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { Manrope_400Regular, Manrope_500Medium } from '@expo-google-fonts/manrope';

export function useAppFonts(): boolean {
  const [loaded] = useVazirmatnFonts({
    Vazirmatn_400Regular,
    Vazirmatn_500Medium,
    Vazirmatn_700Bold,
    Fraunces_600SemiBold,
    Manrope_400Regular,
    Manrope_500Medium,
  });
  return loaded;
}

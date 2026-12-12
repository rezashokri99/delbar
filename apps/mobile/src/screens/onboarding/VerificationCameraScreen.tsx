import React, { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Screen } from '../../components/Screen';
import { Heading, Body, Caption } from '../../components/Text';
import { Button } from '../../components/Button';
import { useLocale } from '../../i18n/LocaleContext';
import { onboardingApi } from '../../api/onboarding';
import { colors, radii, spacing } from '../../theme/tokens';

const ANGLE_INSTRUCTIONS = ['lookStraight', 'turnLeft', 'turnRight'] as const;

export function VerificationCameraScreen() {
  const { t } = useLocale();
  const navigation = useNavigation<any>();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [step, setStep] = useState(0); // 0,1,2 -> which angle we're capturing
  const [captures, setCaptures] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!permission) return null;
  if (!permission.granted) {
    return (
      <Screen
        onBack={() => navigation.goBack()}
        footer={<Button label={t.onboarding.verificationCamera.capture} onPress={requestPermission} />}
      >
        <Body>{t.onboarding.verificationIntro.body}</Body>
      </Screen>
    );
  }

  async function handleCapture() {
    const photo = await cameraRef.current?.takePictureAsync({ quality: 0.7 });
    if (!photo) return;
    const next = [...captures, photo.uri];
    setCaptures(next);
    if (next.length < 3) {
      setStep(step + 1);
    } else {
      submit(next);
    }
  }

  async function submit(uris: string[]) {
    setLoading(true);
    setError(null);
    try {
      const files = uris.map((uri, i) => ({ uri, name: `selfie-${i}.jpg`, type: 'image/jpeg' }));
      const { data } = await onboardingApi.submitVerification(files);
      navigation.navigate('Review', { status: data.status });
    } catch {
      setError(t.onboarding.verificationCamera.retry);
      setCaptures([]);
      setStep(0);
    } finally {
      setLoading(false);
    }
  }

  const instructionKey = ANGLE_INSTRUCTIONS[step];

  return (
    <Screen onBack={() => navigation.goBack()} scroll={false}>
      <Heading style={styles.title}>{t.onboarding.verificationCamera.title}</Heading>

      <View style={styles.cameraWrap}>
        <CameraView ref={cameraRef} style={styles.camera} facing="front" />
        <View style={styles.ovalOverlay} pointerEvents="none" />
      </View>

      <Body style={styles.instruction}>{t.onboarding.verificationCamera[instructionKey]}</Body>
      <View style={styles.dots}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.dot, i < captures.length && styles.dotDone, i === step && styles.dotActive]} />
        ))}
      </View>

      {error && <Caption style={{ color: colors.danger }}>{error}</Caption>}

      <View style={styles.footer}>
        <Button label={t.onboarding.verificationCamera.capture} onPress={handleCapture} loading={loading} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.lg, textAlign: 'center' },
  cameraWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  camera: { width: 280, height: 360, borderRadius: 140 },
  ovalOverlay: {
    position: 'absolute',
    width: 280,
    height: 360,
    borderRadius: 140,
    borderWidth: 3,
    borderColor: colors.saffron,
  },
  instruction: { textAlign: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm, marginTop: spacing.sm },
  dot: { width: 10, height: 10, borderRadius: radii.pill, backgroundColor: colors.nightRaised },
  dotDone: { backgroundColor: colors.success },
  dotActive: { borderWidth: 2, borderColor: colors.saffron },
  footer: { padding: spacing.lg },
});

import React from 'react';
import { StyleSheet, TextInput, TextInputProps, View } from 'react-native';
import { useLocale } from '../i18n/LocaleContext';
import { Caption } from './Text';
import { colors, radii, spacing, type } from '../theme/tokens';

interface TextFieldProps extends TextInputProps {
  label?: string;
}

export function TextField({ label, style, ...rest }: TextFieldProps) {
  const { fonts, textAlign } = useLocale();
  return (
    <View style={styles.wrap}>
      {label && <Caption>{label}</Caption>}
      <TextInput
        placeholderTextColor={colors.ivoryFaint}
        style={[
          styles.input,
          { fontFamily: fonts.body, textAlign, writingDirection: textAlign === 'right' ? 'rtl' : 'ltr' },
          style,
        ]}
        {...rest}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  input: {
    backgroundColor: colors.nightRaised,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    height: 56,
    color: colors.ivory,
    fontSize: type.body,
  },
});

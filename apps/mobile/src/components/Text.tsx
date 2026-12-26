import React from 'react';
import { Text, TextProps } from 'react-native';
import { useLocale } from '../i18n/LocaleContext';
import { colors, type } from '../theme/tokens';

export function Heading({ style, children, ...rest }: TextProps) {
  const { fonts, textAlign } = useLocale();
  return (
    <Text
      style={[{ fontFamily: fonts.display, fontSize: type.display, color: colors.textPrimary, textAlign }, style]}
      {...rest}
    >
      {children}
    </Text>
  );
}

export function Title(props: TextProps) {
  const { fonts, textAlign } = useLocale();
  return (
    <Text
      style={[
        { fontFamily: fonts.medium, fontSize: type.title, color: colors.textPrimary, textAlign },
        props.style,
      ]}
      {...props}
    />
  );
}

export function Body(props: TextProps) {
  const { fonts, textAlign } = useLocale();
  return (
    <Text
      style={[
        { fontFamily: fonts.body, fontSize: type.body, color: colors.textSecondary, textAlign, lineHeight: 22 },
        props.style,
      ]}
      {...props}
    />
  );
}

export function Caption(props: TextProps) {
  const { fonts, textAlign } = useLocale();
  return (
    <Text
      style={[
        { fontFamily: fonts.body, fontSize: type.caption, color: colors.textMuted, textAlign },
        props.style,
      ]}
      {...props}
    />
  );
}

import { TextStyle } from 'react-native';

export const Typography: Record<string, TextStyle> = {
  headlineLg: {
    fontFamily: 'Inter_700Bold',
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.56, // -0.02em at 28px
    fontWeight: '700',
  },
  headlineMd: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: -0.2, // -0.01em at 20px
    fontWeight: '600',
  },
  bodyLg: {
    fontFamily: 'Inter_400Regular',
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '400',
  },
  bodyMd: {
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400',
  },
  labelSm: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6, // 0.05em at 12px
    fontWeight: '600',
  },
  citationText: {
    fontFamily: 'SourceSerif4_400Regular',
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
};

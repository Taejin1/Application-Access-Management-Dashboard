import logoMiniSrc from '../../Icons/logo_mini.svg';
import geneSrc from '../../Icons/Gene.svg';
import vectorSrcImp from '../../Icons/Vector.svg';

import { corePalette, chipColours } from '../../../Themes/colours';

export const filterOptions = [
  'Admin',
  'Curator',
  'Clinician',
  'Viewer',
  'MTB Chair',
  'DAC',
  'PDTC',
  'Molecular Oncologist',
  'Clinical Fellow',
  'Cancer Geneticist',
  'Reviewer',
] as const;

export const applicationIcons: Record<string, { src: string; sx: object }> = {
  ZERODASH: {
    src: logoMiniSrc,
    sx: {
      width: 20,
      height: 20,
      aspectRatio: '1 / 1',
      borderRadius: '4.8px',
      border: `0.6px solid ${corePalette.grey10}`,
      background: corePalette.offBlack100,
    },
  },
  INSIGHTS: {
    src: geneSrc,
    sx: {
      width: 20,
      height: 20,
    },
  },
  MTBNOTES: {
    src: logoMiniSrc,
    sx: {
      width: 20,
      height: 20,
      borderRadius: '4.8px',
      border: `0.6px solid ${corePalette.grey10}`,
      background: corePalette.white,
    },
  },
};

export const vectorSrc = vectorSrcImp;
export { corePalette, chipColours };

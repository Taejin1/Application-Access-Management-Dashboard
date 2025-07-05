import logoMiniSrc  from '../../Icons/logo_mini.svg';
import geneSrc       from '../../Icons/Gene.svg';
import vectorSrcImp  from '../../Icons/Vector.svg';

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
  'ZERO DASH': {
    src: logoMiniSrc,
    sx: {
      width: 20,
      height: 20,
      aspectRatio: '1 / 1',
      borderRadius: '4.8px',
      border: '0.6px solid #FAFBFC',
      background: '#000000',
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
      border: '0.6px solid #FAFBFC',
      background: '#FFF',
    },
  },
};

// mock table data

export const mockUsers = [
  {
    id: '1',
    name: 'Marie Wong-Erasmus',
    email: 'mwong-erasmus@ccia.org.au',
    avatar: 'url;https://example.com/avatar1.jpg',
    status: 'ACTIVE',
    groups: ['ADMIN', 'CURATOR', 'MTB CHAIR'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
  {
    id: '2',
    name: 'Kamile Taouk',
    email: 'ktaouk@ccia.org.au',
    avatar: 'colour:#E06AD3;#F9C1F2;#FFFFFF',
    status: 'INACTIVE',
    groups: ['CURATOR', 'MOLECULAR ONCOLOGIST'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
  {
    id: '3',
    name: 'Kamile Taouk',
    email: 'ktaouk@ccia.org.au',
    avatar: 'colour:#E06AD3;#F9C1F2;#FFFFFF',
    status: 'INACTIVE',
    groups: ['MTB CHAIR', 'CANCER GENETICIST'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
  {
    id: '4',
    name: 'Kamile Taouk',
    email: 'ktaouk@ccia.org.au',
    avatar: 'colour:#E06AD3;#F9C1F2;#FFFFFF',
    status: 'INACTIVE',
    groups: ['MTB CHAIR', 'CANCER GENETICIST'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
  {
    id: '5',
    name: 'Kamile Taouk',
    email: 'ktaouk@ccia.org.au',
    avatar: 'colour:#E06AD3;#F9C1F2;#FFFFFF',
    status: 'INACTIVE',
    groups: ['MTB CHAIR', 'CANCER GENETICIST'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
  {
    id: '6',
    name: 'Kamile Taouk',
    email: 'ktaouk@ccia.org.au',
    avatar: 'colour:#E06AD3;#F9C1F2;#FFFFFF',
    status: 'INACTIVE',
    groups: ['MTB CHAIR', 'CANCER GENETICIST'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
  {
    id: '7',
    name: 'Kamile Taouk',
    email: 'ktaouk@ccia.org.au',
    avatar: 'colour:#E06AD3;#F9C1F2;#FFFFFF',
    status: 'INACTIVE',
    groups: ['MTB CHAIR', 'CANCER GENETICIST'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
];

export const vectorSrc  = vectorSrcImp;
export { corePalette, chipColours };

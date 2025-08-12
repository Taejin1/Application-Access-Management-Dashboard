import { Tooltip as MuiTooltip, TooltipProps, Box, Divider } from '@mui/material';
import type { Modifier } from '@popperjs/core';
import CustomTypography from '../../Common/Typography';
import CustomChip from '../../Common/Chip';
import { corePalette } from '../../../Themes/colours';
import type { ReactNode } from 'react';

type Props = Omit<TooltipProps, 'title' | 'children' | 'placement'> & {
  groups: string[];
  titleText?: string;
  getChipProps?: (item: string) => {
    colour?: string;
    backgroundColour?: string;
    icon?: ReactNode;
  };
  children: ReactNode;
  matchAnchorWidth?: boolean;
  tooltipMaxWidth?: number | string;
};

export default function GroupChipsTooltip({
  groups,
  titleText = 'GROUPS',
  getChipProps,
  children,
  matchAnchorWidth = true,
  tooltipMaxWidth = 'none',
}: Props) {
  const content = (
    <Box sx={{ backgroundColor: corePalette.white }}>
      <Box sx={{ px: '16px', pt: '12px', pb: '8px' }}>
        <CustomTypography variant="label" fontWeight="bold" color={corePalette.grey100}>
          {titleText}
        </CustomTypography>
      </Box>

      <Divider sx={{ borderColor: corePalette.grey30, mx: '16px' }} />

      <Box sx={{ p: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {groups.length === 0 ? (
          <CustomTypography
            variant="label"
            fontWeight="bold"
            color={corePalette.grey100}
            sx={{ fontStyle: 'italic' }}
          >
            No {titleText.toLowerCase()}
          </CustomTypography>
        ) : (
          groups.map((item) => {
            const chip = getChipProps?.(item) ?? {};
            // const label = (
            //   <CustomTypography variant="label" fontWeight="bold" sx={{ lineHeight: 1 }}>
            //     {item}
            //   </CustomTypography>
            // );
            return (
              <CustomChip
                key={item}
                label={
                  chip.icon ? (
                    <Box display="flex" alignItems="center" gap="4px">
                      {chip.icon}
                      {item}
                    </Box>
                  ) : (
                    item
                  )
                }
                colour={chip.colour ?? corePalette.offBlack100}
                backgroundColour={chip.backgroundColour ?? corePalette.grey30}
                size="small"
                sx={{ pointerEvents: 'none' }}
              />
            );
          })
        )}
      </Box>
    </Box>
  );

  // strictly typed Popper modifier so TS doesn't get mad
  const sameWidthModifier: Partial<Modifier<'sameWidth', any>> | undefined = matchAnchorWidth
    ? {
        name: 'sameWidth',
        enabled: true,
        phase: 'beforeWrite',
        requires: ['computeStyles'],
        fn: ({ state }) => {
          state.styles.popper.width = `${state.rects.reference.width}px`;
        },
        effect: ({ state }) => {
          const ref = state.elements.reference as HTMLElement;
          const pop = state.elements.popper as HTMLElement;
          pop.style.width = `${ref.offsetWidth}px`;
          return () => {};
        },
      }
    : undefined;

  return (
    <MuiTooltip
      placement="bottom-start"
      title={content}
      slotProps={{
        tooltip: {
          sx: {
            backgroundColor: corePalette.white,
            color: corePalette.offBlack100,
            boxShadow: '0 12px 28px 0 rgba(18, 47, 92, 0.12)',
            border: `1px solid ${corePalette.grey30}`,
            p: 0,
            borderRadius: '6px',
            overflow: 'hidden',
            maxWidth: tooltipMaxWidth,
          },
        },
        ...(sameWidthModifier ? { popper: { modifiers: [sameWidthModifier] } } : {}),
      }}
    >
      {children as any}
    </MuiTooltip>
  );
}

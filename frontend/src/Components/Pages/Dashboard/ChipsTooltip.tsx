import { Tooltip as MuiTooltip, TooltipProps, Box, Divider } from '@mui/material';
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
};

export default function GroupChipsTooltip({
  groups,
  titleText = 'GROUPS',
  getChipProps,
  children,
}: Props) {
  const content = (
    <Box sx={{ backgroundColor: '#FFFFFF' }}>
      <Box sx={{ px: '16px', pt: '12px', pb: '8px' }}>
        <CustomTypography variant="label" color={corePalette.grey100}>
          {titleText}
        </CustomTypography>
      </Box>

      <Divider sx={{ borderColor: corePalette.grey30, mx: '16px' }} />

      <Box sx={{ p: '12px 16px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {groups.length === 0 ? (
          <CustomTypography
            variant="bodySmall"
            color={corePalette.grey100}
            style={{ fontStyle: 'italic' }}
          >
            No {titleText.toLowerCase()}
          </CustomTypography>
        ) : (
          groups.map((item) => {
            const chip = getChipProps?.(item) ?? {};
            return (
              <CustomChip
                key={item}
                label={
                  chip.icon ? (
                    <Box display="flex" alignItems="center" gap="4px">
                      {chip.icon}
                      {item.toUpperCase()}
                    </Box>
                  ) : (
                    item.toUpperCase()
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

  return (
    <MuiTooltip
      placement="bottom-start"
      title={content}
      slotProps={{
        tooltip: { 
          sx: {
            maxWidth: 'none',
            backgroundColor: '#FFFFFF',
            color: corePalette.offBlack100,
            boxShadow: '0px 8px 32px rgba(0,0,0,0.12)',
            border: `1px solid ${corePalette.grey30}`,
            p: 0,
          } },
        popper: {
          modifiers: [
            {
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
            },
          ],
        },
      }}
    >
      {children as any}
    </MuiTooltip>
  );
}

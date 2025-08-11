import { Box, styled } from '@mui/material';
import { useState, useRef, useLayoutEffect } from 'react';
import CustomChip from '../../Common/Chip';
import { corePalette } from '../../../Themes/colours';
import type { ReactNode } from 'react';
import type { JSX } from 'react/jsx-runtime';
import CustomTypography from '../../Common/Typography';

const GAP = 4;

const CellContainer = styled(Box)<{ isHovered?: boolean }>(({ isHovered }) => ({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  minHeight: 40,
  padding: '8px 0',
  backgroundColor: isHovered ? '#FAFBFC' : 'transparent',
  transition: 'background-color 0.2s ease',
  overflow: 'hidden',
}));

// Wrapper for the chips to handle overflow and layout
const ChipsWrapper = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: `${GAP}px`,
  flexWrap: 'nowrap',
  overflow: 'hidden',
  width: '100%',
});

// Off screen measurer rendered inside same component tree
const HiddenMeasureRow = styled('div')({
  position: 'absolute',
  left: 0,
  top: -10000, // off screen unless you have a cinema monitor
  opacity: 0,
  pointerEvents: 'none',
  whiteSpace: 'nowrap',
  display: 'flex',
  alignItems: 'center',
  gap: `${GAP}px`,
});

interface ChipCellProps {
  items: string[];
  getChipProps?: (item: string) => {
    colour?: string;
    backgroundColour?: string;
    icon?: ReactNode;
  };
  reserveRightPx?: number;
}

export default function ChipCell({
  items,
  getChipProps = () => ({}),
  reserveRightPx = 0,
}: ChipCellProps): JSX.Element {
  const [isHovered, setIsHovered] = useState(false);
  const [visibleCount, setVisibleCount] = useState(0);
  const [ready, setReady] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<HTMLDivElement[]>([]);
  const counterRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    let rafId = 0;

    const sumWithGaps = (widths: number[], count: number) =>
      widths.slice(0, count).reduce((acc, w) => acc + w, 0) + Math.max(0, count - 1) * GAP;

    const measure = () => {
      const el = containerRef.current;
      if (!el) return;

      const containerWidth = el.clientWidth;

      // If width is 0  try again next frame
      if (!containerWidth) {
        rafId = requestAnimationFrame(measure);
        return;
      }

      if (items.length === 0) {
        setVisibleCount(0);
        setReady(true);
        return;
      }

      // Measure per chip widths from the hidden measurer
      const widths = items.map((_, i) => {
        const chipEl = chipRefs.current[i];
        return chipEl ? chipEl.getBoundingClientRect().width : 0;
      });

      // First try, fit as many chips as possible without reserving indicator space
      let count = 0;
      while (count < items.length) {
        const nextTotal = sumWithGaps(widths, count + 1);
        if (nextTotal <= containerWidth) {
          count++;
        } else {
          break;
        }
      }

      // If there will be hidden chips, reserve the REAL +hidden width and step back until it fits
      let hidden = items.length - count;
      if (hidden > 0) {
        if (counterRef.current) counterRef.current.textContent = `+${hidden}`;
        const counterW = counterRef.current ? counterRef.current.getBoundingClientRect().width : 28;

        while (count > 0) {
          const chipsWidth = sumWithGaps(widths, count);
          const totalWithIndicator = chipsWidth + GAP + counterW;
          if (totalWithIndicator <= containerWidth) break;

          count--;
          hidden = items.length - count;
          if (counterRef.current) counterRef.current.textContent = `+${hidden}`;
        }

        if (count === 0 && widths[0] <= containerWidth) {
          count = 1;
          hidden = items.length - count;
        }
      }

      setVisibleCount(count);
      setReady(true);
    };

    // Initial synchronous attempt
    measure();
    // Recalculate on container resize and or window resize
    const ro = new ResizeObserver(() => measure());
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', measure);

    // Recalculate when fonts load (affects chip widths)
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => measure()).catch(() => {});
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [items, reserveRightPx]);

  const visibleItems = items.slice(0, visibleCount);
  const hiddenCount = Math.max(0, items.length - visibleCount);

  return (
    <CellContainer
      ref={containerRef}
      isHovered={isHovered}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/*off screen measurer renders all chips and a live indicator span */}
      <HiddenMeasureRow aria-hidden>
        {items.map((item, idx) => {
          const props = getChipProps(item);
          return (
            <div
              key={`m-${item}-${idx}`}
              ref={(el) => {
                if (el) chipRefs.current[idx] = el;
              }}
            >
              <CustomChip
                label={
                  props.icon ? (
                    <Box display="flex" alignItems="center" gap="4px">
                      {props.icon}
                      <CustomTypography variant="label" fontWeight="bold">
                        {item}
                      </CustomTypography>
                    </Box>
                  ) : (
                    <CustomTypography variant="label" fontWeight="bold">
                      {item}
                    </CustomTypography>
                  )
                }
                colour={props.colour || corePalette.grey200}
                backgroundColour={props.backgroundColour || corePalette.grey30}
                fontWeight="medium"
                size="small"
                sx={{ pointerEvents: 'none' }}
              />
            </div>
          );
        })}
        <span ref={counterRef} style={{ fontSize: 14, fontWeight: 500 }}>
          +0
        </span>
      </HiddenMeasureRow>

      {/* Visible row */}
      {ready && (
        <ChipsWrapper>
          {visibleItems.map((item, idx) => {
            const props = getChipProps(item);
            return (
              <div key={`${item}-${idx}`} style={{ flexShrink: 0 }}>
                <CustomChip
                  label={
                    props.icon ? (
                      <Box display="flex" alignItems="center" gap="4px">
                        {props.icon}
                        <CustomTypography variant="label" fontWeight="bold">
                          {item}
                        </CustomTypography>
                      </Box>
                    ) : (
                      <CustomTypography variant="label" fontWeight="bold">
                        {item}
                      </CustomTypography>
                    )
                  }
                  colour={props.colour || corePalette.grey200}
                  backgroundColour={props.backgroundColour || corePalette.grey30}
                  fontWeight="medium"
                  size="small"
                  sx={{ pointerEvents: 'none' }}
                />
              </div>
            );
          })}

          {/* Only show indicator if it actually fits*/}
          {hiddenCount > 0 && (
            <Box
              component="span"
              sx={{
                color: corePalette.grey100,
                fontSize: '14px',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                flexShrink: 0,
                marginLeft: `${GAP}px`,
              }}
            >
              +{hiddenCount}
            </Box>
          )}
        </ChipsWrapper>
      )}
    </CellContainer>
  );
}

import { Box, styled } from '@mui/material'
import { useState, useRef, useEffect } from 'react'
import CustomChip from '../../Common/Chip'
import { corePalette } from '../../../Themes/colours'
import type { ReactNode } from 'react'
import type { JSX } from 'react/jsx-runtime' 

const CellContainer = styled(Box)<{ isHovered?: boolean }>(({ isHovered }) => ({
  display: 'flex',
  alignItems: 'center',
  width: '100%',
  minHeight: '40px',
  padding: '8px 0',
  backgroundColor: isHovered ? '#FAFBFC' : 'transparent',
  transition: 'background-color 0.2s ease',
  overflow: 'hidden',
}))

const ChipsWrapper = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  flexWrap: 'nowrap',
  overflow: 'hidden',
  width: '100%',
})

interface ChipCellProps {
  items: string[]
  getChipProps?: (item: string) => {
    colour?: string
    backgroundColour?: string
    icon?: ReactNode
  }
  maxWidth?: number
}

export default function ChipCell({ items, getChipProps = () => ({}), maxWidth = 300 }: ChipCellProps): JSX.Element {
  const [isHovered, setIsHovered] = useState(false)
  const [visibleCount, setVisibleCount] = useState(items.length)
  const containerRef = useRef<HTMLDivElement>(null)
  const chipsRef = useRef<HTMLDivElement[]>([])

  useEffect(() => {
    const calculateVisibleChips = () => {
      if (!containerRef.current || items.length === 0) return

      const containerWidth = maxWidth - 16 
      let totalWidth = 0
      let count = 0
      const chipGap = 8
      const counterWidth = 30 

      for (let i = 0; i < items.length; i++) {
        const chipElement = chipsRef.current[i]
        if (!chipElement) continue

        const chipWidth = chipElement.offsetWidth
        const newTotalWidth = totalWidth + chipWidth + (count > 0 ? chipGap : 0)

        // Check if space is reverved for the counter
        const needsCounter = i < items.length - 1
        const requiredWidth = newTotalWidth + (needsCounter ? chipGap + counterWidth : 0)

        if (requiredWidth > containerWidth && count > 0) {
          break
        }

        totalWidth = newTotalWidth
        count++
      }

      setVisibleCount(Math.max(1, count))
    }

    const resizeObserver = new ResizeObserver(calculateVisibleChips)
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current)
    }

    const timeoutId = setTimeout(calculateVisibleChips, 100)

    return () => {
      resizeObserver.disconnect()
      clearTimeout(timeoutId)
    }
  }, [items, maxWidth])

  const visibleItems = items.slice(0, visibleCount)
  const hiddenCount = items.length - visibleCount

  return (
    <CellContainer
      ref={containerRef}
      isHovered={isHovered}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <ChipsWrapper>
        {visibleItems.map((item, index) => {
          const chipProps = getChipProps(item)
          return (
            <div
              key={item}
              ref={(el) => {
                if (el) chipsRef.current[index] = el
              }}
              style={{ flexShrink: 0 }}
            >
              <CustomChip
                label={
                  chipProps.icon ? (
                    <Box display='flex' alignItems='center' gap='4px'>
                      {chipProps.icon}
                      {item}
                    </Box>
                  ) : (
                    item
                  )
                }
                colour={chipProps.colour || corePalette.grey200}
                backgroundColour={chipProps.backgroundColour || corePalette.grey30}
                fontWeight='medium'
                size='small'
              />
            </div>
          )
        })}

        {hiddenCount > 0 && (
          <Box
            component='span'
            sx={{
              color: corePalette.grey100,
              fontSize: '14px',
              fontWeight: 500,
              marginLeft: '4px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
          >
            +{hiddenCount}
          </Box>
        )}
      </ChipsWrapper>
    </CellContainer>
  )
}

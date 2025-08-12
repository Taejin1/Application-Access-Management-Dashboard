import { Box, Button, styled } from '@mui/material';
import { corePalette } from '../../../../Themes/colours';
import CustomChip from '../../../Common/Chip';
import CustomTypography from '../../../Common/Typography';

const RowWrapper = styled(Box)({
  display: 'flex',
  padding: '18px 16px',
  alignItems: 'center',
  alignSelf: 'stretch',
  borderBottom: `1px solid ${corePalette.grey30}`,
  background: corePalette.white,
});

const Label = styled(CustomTypography)({
  marginRight: '12px',
  color: corePalette.grey100,
  fontFamily: 'Roboto',
  fontSize: '12px',
  fontWeight: 700,
  lineHeight: '130%',
  letterSpacing: '0.24px',
  textTransform: 'uppercase',
});

const ChipsRow = styled(Box)({
  display: 'flex',
  gap: '4px',
});

const EditButton = styled(Button)({
  marginLeft: '4px',
  height: '32px',
  padding: '12px 16px',
  borderRadius: '90px',
  textTransform: 'uppercase',
  fontFamily: 'Roboto',
  fontSize: '14px',
  fontWeight: 700,
  lineHeight: '140%',
  letterSpacing: '0.14px',
  color: corePalette.green150,
  backgroundColor: 'transparent',
  '&:hover': { backgroundColor: corePalette.grey30 },
});

export interface UserGroupsSectionProps {
  groups: string[];
  onEdit?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

// Row with a list of user groups for user
export default function UserGroupsSection({ groups, onEdit }: UserGroupsSectionProps) {
  return (
    <RowWrapper>
      {/* Left label */}
      <Label>User Groups</Label>

      {/* Group chips */}
      <ChipsRow>
        {groups.map((group) => (
          <CustomChip
            key={group}
            label={group}
            colour={corePalette.grey200}
            backgroundColour={corePalette.grey30}
            fontWeight="bold"
            size="small"
          />
        ))}
      </ChipsRow>

      {/* Edit button for user groups*/}
      <EditButton variant="text" type="button" onClick={(e) => onEdit?.(e)}>
        EDIT
      </EditButton>
    </RowWrapper>
  );
}

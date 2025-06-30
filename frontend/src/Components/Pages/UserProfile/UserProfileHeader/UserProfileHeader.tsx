import { AppBar, Box, Button, styled } from '@mui/material'
import { useNavigate } from 'react-router-dom'
import { useParams } from 'react-router-dom'
import { useUser } from '../../../../Contexts/UserContext'
import { CustomAvatar } from '../../../Common/Avatar'
//import { NAVBAR_HEIGHT } from '../../../Constants/Common/Dimensions.constants'
import { corePalette } from '../../../../Themes/colours'
import BackButton from '../../../Icons/AllUsersBackButton.svg';
import CustomChip from '../../../Common/Chip'
import { chipColours } from '../../../../Themes/colours'
import CustomTypography from '../../../Common/Typography'

const HeaderWrapper = styled(AppBar)({
	display: 'flex',
	//width: '1440px',
  width: '100vw',
	padding: '32px',
	flexDirection: 'column',
	alignItems: 'flex-start',
	gap: '16px',

  position: 'relative',
  backgroundColor: corePalette.grey10,
  boxShadow: 'none',
})

const BackButtonWrapper = styled(Button)({
  display: 'flex',
  height: '48px',
  padding: '12px',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '4px',
  borderRadius: '90px',
})

const UserInfoWrapper = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
})

const NameEmailStatus = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-start',
})

const StatusWrapper = styled(Box)({
  display: 'flex',
  padding: '4px 6px',
  alignItems: 'center',
  gap: '8px',
  borderRadius: '4px',
  background: 'var(--Chips-and-badges-chip-green-bg, #D1FCE6)',
})

const getStatusChip = (status: string) => {
  if (status === 'ACTIVE') {
    return (
      <CustomChip
        label={status}
        colour={chipColours.chipGreenText}
        backgroundColour={chipColours.chipGreenBg}
        fontWeight='bold'
        size='small'
      />
    )
  }
  return (
    <CustomChip
      label={status}
      colour={corePalette.red200}
      backgroundColour={corePalette.red10}
      fontWeight='bold'
      size='small'
    />
  )
}

//todo: user profile data is currently hardcoded (profile pic, name, email, status)
export default function UserProfileHeader(): JSX.Element {
    const navigate = useNavigate();

    return (
      <HeaderWrapper>
        <BackButtonWrapper
          variant="text"
          size="medium"
          onClick={() => navigate('/dashboard')}
        >
          <Box
            component='img'
            src={BackButton}
            alt='Back button'
          />
          <CustomTypography
            sx={{
              color: 'var(--Base-colours-green-green-150, #19A55F)',
              textAlign: 'center',
              fontFamily: 'Roboto',
              fontSize: '16px',
              fontStyle: 'normal',
              fontWeight: 700,
              lineHeight: '150%',
              letterSpacing: '0.32px',
            }}
          >
            All Users
          </CustomTypography>
        </BackButtonWrapper>

        <UserInfoWrapper>
           <Box
            sx={{
              display: 'flex',
              width: '54px',
              height: '54px',
              padding: '10.8px 0px',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '13.5px',
              aspectRatio: '1 / 1',
              borderRadius: '43.2px',
              background: 'var(--Base-colours-magenta-magenta-50, #EF91E5)',
            }}
          >
            <CustomTypography
            sx={{
              color: '#022034',
              textAlign: 'center',
              fontFamily: 'Roboto',
              fontSize: '18.9px',
              fontStyle: 'normal',
              fontWeight: 700,
              lineHeight: '140%',
              letterSpacing: '0.189px',
            }}
            >
              KT
            </CustomTypography>
          </Box>

          <NameEmailStatus>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px' }}>

            <CustomTypography
              sx={{
                  color: 'var(--Base-colours-neutrals-off-black-100, #022034)',
                  fontFamily: 'Roboto',
                  fontSize: '34px',
                  fontStyle: 'normal',
                  fontWeight: 500,
                  lineHeight: '140%',
                }}
              >
              Kamile Taouk
            </CustomTypography>

            <StatusWrapper>
              {getStatusChip('ACTIVE')}
            </StatusWrapper>
            </Box>

            <CustomTypography
              sx={{
                color: 'var(--Base-colours-neutrals-grey-100, #596983)',
                fontFeatureSettings: `'liga' off, 'clig' off`,
                fontFamily: 'Roboto',
                fontSize: '16px',
                fontStyle: 'normal',
                fontWeight: 400,
                lineHeight: '150%',
                letterSpacing: '0.32px',
              }}
            >
              ktaouk@ccia.org.au
            </CustomTypography>
          </NameEmailStatus>
        </UserInfoWrapper>
      </HeaderWrapper>
  )
}
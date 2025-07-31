import { useMsal } from '@azure/msal-react';
import { AppBar, Box, styled } from '@mui/material';
import { useSnackbar } from 'notistack';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { loginRequest } from '../../Auth/Config/authConfig';
import { useUser } from '../../Contexts/UserContext';
import { CustomAvatar } from '../Common/Avatar';
import CustomButton from '../Common/Button';
import { CustomTabs } from '../Common/Tabs';
import { NAVBAR_HEIGHT } from '../../Constants/Common/Dimensions.constants';
import { corePalette } from '../../Themes/colours';
import logoSrc from '../Icons/Logo.svg';

const NavBarWrapper = styled(AppBar)(({ theme }) => ({
  position: 'sticky',
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'flex-start',
  width: '100vw',
  height: NAVBAR_HEIGHT,
  boxShadow: 'none',
  backgroundColor: theme.colours.core.offBlack200,

  //top: 0
  //position: 'fixed',
}));

export default function NavBar(): JSX.Element {
  const location = useLocation();
  const { instance } = useMsal();
  const navigate = useNavigate();
  const { currentUser } = useUser();
  const { enqueueSnackbar } = useSnackbar();

  const [loading, setLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('users');

  const handleLogin = async (): Promise<void> => {
    setLoading(true);
    try {
      await instance.loginRedirect({
        ...loginRequest,
        redirectStartPage: location?.state?.from?.pathname ?? '/dashboard',
      });
    } catch {
      enqueueSnackbar('Could not login, please try again', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = (): void => {
    instance.logoutRedirect({
      onRedirectNavigate: (url) => {
        navigate(url);
      },
    });
  };

  return (
    <NavBarWrapper>
      <Box component="img" src={logoSrc} alt="App logo" sx={{ marginLeft: '32px' }} />

      {location.pathname.includes('dashboard') && (
        <CustomTabs
          value={activeTab}
          onChange={(_, value): void => setActiveTab(value)}
          variant="navigation"
          size="large"
          mode="dark"
          tabs={[
            {
              label: 'Users',
              value: 'users',
            },
            {
              label: 'Applications',
              value: 'applications',
            },
          ]}
        />
      )}

      {currentUser ? (
        <Box
          display="flex"
          flexDirection="row"
          alignItems="center"
          margin="0 32px 0 auto"
          gap="16px"
        >
          <CustomButton variant="warning" label="Logout" size="small" onClick={handleLogout} />
          <CustomAvatar
            user={{
              ...currentUser,
              givenName: 'M',
              familyName: 'W',
            }}
            size="medium"
            defaultBackgroundColour={corePalette.yellow100}
            iconColour={corePalette.offBlack100}
          />
        </Box>
      ) : (
        <CustomButton
          variant="bold"
          label="Login"
          size="small"
          loading={loading}
          onClick={handleLogin}
          sx={{
            margin: '0 32px 0 auto',
          }}
        />
      )}
    </NavBarWrapper>
  );
}

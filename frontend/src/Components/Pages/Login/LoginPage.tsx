import { Box } from '@mui/material';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocation } from 'react-router-dom';
import { useMsal } from '@azure/msal-react';
import { useSnackbar } from 'notistack';
import { loginRequest } from '../../../Auth/Config/authConfig';
import CustomTypography from '../../Common/Typography';
import CustomButton from '../../Common/Button';

// For now, log in without any password
export default function LoginPage(): JSX.Element {
  // const location = useLocation();
  // const { instance } = useMsal();
  // const { enqueueSnackbar } = useSnackbar();

  // const [loading, setLoading] = useState<boolean>(false);

  // const handleLogin = async (): Promise<void> => {
  //   setLoading(true);
  //   try {
  //     await instance.loginRedirect({
  //       ...loginRequest,
  //       // NOTE - Change this string to reroute to a different path after logging in
  //       redirectStartPage: location?.state?.from?.pathname ?? '/dashboard',
  //     });
  //   } catch (err) {
  //     enqueueSnackbar('Could not login, please try again', { variant: 'error' });
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(false);

  const handleLogin = (): void => {
    setLoading(true);
    // Simulate login delay (optional)
    setTimeout(() => {
      navigate('/dashboard');
    }, 500);
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      width="100vw"
      height="100vh"
    >
      <CustomTypography variant="h1" style={{ marginBottom: '100px' }}>
        Application Title
      </CustomTypography>
      <CustomButton
        variant="bold"
        size="medium"
        loading={loading}
        label="Login with CCIA"
        onClick={handleLogin}
      />
    </Box>
  );
}

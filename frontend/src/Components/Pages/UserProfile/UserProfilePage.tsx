import UserProfileHeader from './UserProfileHeader/UserProfileHeader';
import ApplicationsDataGroup from './UserProfileHeader/ApplicationsDataGroup';

// User profile shell
export default function UserProfilePage(): JSX.Element {
  return (
    <>
      <UserProfileHeader />
      <ApplicationsDataGroup />
    </>
  );
}

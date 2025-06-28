import UserProfileHeader from "./UserProfileHeader/UserProfileHeader";
import ApplicationsDataGroup from "./UserProfileHeader/ApplicationsDataGroup";

export default function UserProfilePage(): JSX.Element {
    return (
        <>
            <UserProfileHeader/>
            <ApplicationsDataGroup/>
        </>
    );
}
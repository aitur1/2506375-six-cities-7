import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

import { RootState } from '../../store';
import { AuthorizationStatus } from '../../types/authorization-status';
import Spinner from '../spinner/spinner';

interface PrivateRouteProps {
  children: JSX.Element;
}

const PrivateRoute = ({ children }: PrivateRouteProps) => {
  const authorizationStatus = useSelector(
    (state: RootState) => state.user.authorizationStatus
  );

  if (authorizationStatus === AuthorizationStatus.Unknown) {
    return <Spinner />;
  }

  if (authorizationStatus === AuthorizationStatus.NoAuth) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default PrivateRoute;

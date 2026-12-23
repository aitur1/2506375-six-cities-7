import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { AppDispatch, RootState } from '../../store';
import { changeCity, login } from '../../store/action';
import { AuthorizationStatus } from '../../types/authorization-status';
import Spinner from '../../components/spinner/spinner';
import cities from '../../mocks/cities';

const LoginPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const authorizationStatus = useSelector(
    (state: RootState) => state.user.authorizationStatus
  );

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [randomCity] = useState(
    () => cities[Math.floor(Math.random() * cities.length)]
  );

  if (authorizationStatus === AuthorizationStatus.Unknown) {
    return <Spinner />;
  }

  if (authorizationStatus === AuthorizationStatus.Auth) {
    return <Navigate to="/" replace />;
  }

  const handleLogin = async () => {
    setError('');
    setIsSubmitting(true);

    try {
      await dispatch(login({ email, password })).unwrap();
      navigate('/');
    } catch {
      setError('Something went wrong. Please check your email and password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleLogin();
  };

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    setEmail(event.target.value);
  };

  const handlePasswordChange = (event: ChangeEvent<HTMLInputElement>) => {
    setPassword(event.target.value);
  };

  const handleRandomCityClick = () => {
    dispatch(changeCity(randomCity));
    navigate('/');
  };

  return (
    <div className="page page--gray page--login">
      <header className="header">
        <div className="container">
          <div className="header__wrapper">
            <div className="header__left">
              <Link className="header__logo-link" to="/">
                <img
                  className="header__logo"
                  src="/img/logo.svg"
                  alt="6 cities logo"
                  width="81"
                  height="41"
                />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="page__main page__main--login">
        <div className="page__login-container container">
          <section className="login">
            <h1 className="login__title">Sign in</h1>

            <form
              className="login__form"
              onSubmit={handleFormSubmit}
            >
              <div className="login__input-wrapper">
                <label className="visually-hidden" htmlFor="email">
                  E-mail
                </label>

                <input
                  className="login__input form__input"
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={email}
                  onChange={handleEmailChange}
                  required
                />
              </div>

              <div className="login__input-wrapper">
                <label className="visually-hidden" htmlFor="password">
                  Password
                </label>

                <input
                  className="login__input form__input"
                  id="password"
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={password}
                  onChange={handlePasswordChange}
                  required
                  pattern="(?=.*[A-Za-z])(?=.*[0-9]).+"
                  title="Password must contain at least one letter and one number"
                />
              </div>

              {error && <p role="alert">{error}</p>}

              <button
                className="login__submit form__submit button"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </section>

          <div className="locations locations--login">
            <div className="locations__item">
              <button
                className="locations__item-link button"
                type="button"
                onClick={handleRandomCityClick}
              >
                <span>{randomCity.name}</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;

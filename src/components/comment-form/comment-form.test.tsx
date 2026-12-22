import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';

import CommentForm from './comment-form';
import rootReducer from '../../store/reducer';
import { Review } from '../../types/review';

const api = axios.create();
const mockAdapter = new MockAdapter(api);

const mockReview: Review = {
  id: 'review-1',
  comment: 'Wonderful apartment! Everything was clean and comfortable.',
  date: '2026-12-01T10:00:00.000Z',
  rating: 5,
  user: {
    name: 'John',
    avatarUrl: '/img/avatar.jpg',
    isPro: false
  }
};

const mockComment = 'Wonderful apartment! Everything was clean and comfortable.';

const renderCommentForm = (isReviewSending = false) => {
  const initialState = rootReducer(undefined, { type: 'test/init' });

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      ...initialState,
      data: {
        ...initialState.data,
        isReviewSending
      }
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        thunk: {
          extraArgument: api
        }
      })
  });

  const view = render(
    <Provider store={store}>
      <CommentForm offerId="offer-1" />
    </Provider>
  );

  return { ...view, store };
};

describe('CommentForm', () => {
  beforeEach(() => {
    mockAdapter.reset();
  });

  afterEach(() => {
    mockAdapter.resetHandlers();
  });

  it('should render review form', () => {
    renderCommentForm();

    expect(screen.getByText('Your review')).toBeInTheDocument();
    expect(screen.getByPlaceholderText(
      'Tell how was your stay, what you like and what can be improved'
    )).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeInTheDocument();
  });

  it('should disable submit button when rating is not selected', () => {
    renderCommentForm();

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: mockComment }
    });

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should disable submit button when comment is shorter than 50 characters', () => {
    renderCommentForm();

    fireEvent.click(screen.getByTitle('perfect'));

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: 'Too short comment' }
    });

    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });

  it('should send review and clear form after successful submission', async () => {
    mockAdapter
      .onPost('/comments/offer-1')
      .reply(200, mockReview);

    const { store } = renderCommentForm();

    fireEvent.click(screen.getByTitle('perfect'));

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: mockComment }
    });

    expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    await waitFor(() => {
      expect(mockAdapter.history.post).toHaveLength(1);
    });

    expect(mockAdapter.history.post[0].url).toBe('/comments/offer-1');
    expect(JSON.parse(mockAdapter.history.post[0].data as string)).toEqual({
      comment: mockComment,
      rating: 5
    });

    await waitFor(() => {
      expect(screen.getByRole('textbox')).toHaveValue('');
      expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
      expect(store.getState().data.reviews).toContainEqual(mockReview);
      expect(store.getState().data.isReviewSending).toBe(false);
    });
  });

  it('should disable form fields while review is sending', () => {
    renderCommentForm(true);

    expect(screen.getByRole('textbox')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Sending...' })).toBeDisabled();

    const ratingInputs = screen.getAllByRole('radio');

    ratingInputs.forEach((input) => {
      expect(input).toBeDisabled();
    });
  });

  it('should show error and enable form after failed submission', async () => {
    mockAdapter.onPost('/comments/offer-1').reply(400);

    renderCommentForm();

    fireEvent.click(screen.getByTitle('perfect'));

    fireEvent.change(screen.getByRole('textbox'), {
      target: { value: mockComment }
    });

    fireEvent.click(screen.getByRole('button', { name: 'Submit' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Failed to send review. Please try again.'
    );

    expect(screen.getByRole('button', { name: 'Submit' })).toBeEnabled();
    expect(screen.getByRole('textbox')).toHaveValue(mockComment);
  });
});
